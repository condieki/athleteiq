function parseJson(value, fallback) {
  try {
    return typeof value === "string" ? JSON.parse(value) : value;
  } catch {
    return fallback;
  }
}

function parseJdbcUrl(jdbcUrl) {
  return jdbcUrl
    .replace(/^jdbc:oracle:thin:@\/\//i, "")
    .replace(/^jdbc:oracle:thin:@/i, "");
}

function hasAdbEnv(env) {
  return Boolean(env.ADB_JDBC_URL && env.ADB_USERNAME && env.ADB_PASSWORD);
}

function parsePositiveInteger(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function withTimeout(promise, timeoutMs, label) {
  let timeout;
  const timeoutPromise = new Promise((_, reject) => {
    timeout = setTimeout(() => {
      reject(new Error(`${label} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeout));
}

function buildOraclePoolConfig(env) {
  const config = {
    user: env.ADB_USERNAME,
    password: env.ADB_PASSWORD,
    connectString: parseJdbcUrl(env.ADB_JDBC_URL),
    poolMin: 0,
    poolMax: 4,
    poolIncrement: 1
  };

  const configDir = env.ADB_CONFIG_DIR || env.TNS_ADMIN;
  if (configDir) {
    config.configDir = configDir;
  }

  const walletLocation = env.ADB_WALLET_LOCATION || env.NODE_ORACLEDB_WALLET_LOCATION || env.TNS_ADMIN;
  if (walletLocation) {
    config.walletLocation = walletLocation;
  }

  const walletPassword = env.ADB_WALLET_PASSWORD || env.NODE_ORACLEDB_WALLET_PASSWORD;
  if (walletPassword) {
    config.walletPassword = walletPassword;
  }

  return config;
}

function summarizeEntry(entry) {
  return {
    auditId: entry.id,
    athleteName: entry.request?.athleteName || "Athlete",
    sport: entry.request?.sport || "",
    position: entry.request?.position || "",
    primaryGoal: entry.request?.primaryGoal || entry.request?.goal || "",
    readinessScore: entry.plan?.readinessScore ?? null,
    planLengthMonths: entry.request?.planLengthMonths || entry.plan?.programCalendar?.durationMonths || "",
    programStartDate: entry.request?.programStartDate || entry.plan?.programCalendar?.startDate || "",
    aiMode: entry.aiMode || entry.plan?.aiMode || "",
    createdAt: entry.createdAt
  };
}

class MemoryAuditStore {
  constructor(reason = "ADB env vars missing") {
    this.mode = "in-memory";
    this.reason = reason;
    this.items = [];
  }

  async save(entry) {
    this.items.unshift(entry);
    this.items = this.items.slice(0, 100);
  }

  async list() {
    return this.items;
  }

  async listAthletes() {
    return this.items.map(summarizeEntry);
  }

  async findById(id) {
    return this.items.find((entry) => entry.id === id) || null;
  }
}

class OracleAuditStore {
  constructor(env, oracledb) {
    this.env = env;
    this.oracledb = oracledb;
    this.mode = "Autonomous Database";
    this.pool = null;
  }

  async init() {
    this.oracledb.fetchAsString = [this.oracledb.CLOB];
    this.pool = await this.oracledb.createPool(buildOraclePoolConfig(this.env));
    await this.ensureSchema();
  }

  async ensureSchema() {
    const connection = await this.pool.getConnection();
    try {
      const exists = await connection.execute(
        "SELECT COUNT(*) AS count FROM user_tables WHERE table_name = 'AUDIT_LOG'",
        [],
        { outFormat: this.oracledb.OUT_FORMAT_OBJECT }
      );

      if (Number(exists.rows?.[0]?.COUNT || exists.rows?.[0]?.count || 0) === 0) {
        await connection.execute(`
          CREATE TABLE audit_log (
            id VARCHAR2(64) PRIMARY KEY,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
            request_json CLOB CHECK (request_json IS JSON),
            plan_json CLOB CHECK (plan_json IS JSON),
            ai_mode VARCHAR2(64) NOT NULL
          )
        `);
        await connection.execute("CREATE INDEX audit_log_created_at_idx ON audit_log (created_at DESC)");
        await connection.commit();
      }
    } finally {
      await connection.close();
    }
  }

  async save(entry) {
    const connection = await this.pool.getConnection();
    try {
      await connection.execute(
        `INSERT INTO audit_log (id, created_at, request_json, plan_json, ai_mode)
         VALUES (:id, SYSTIMESTAMP, :request_json, :plan_json, :ai_mode)`,
        {
          id: entry.id,
          request_json: { val: JSON.stringify(entry.request), type: this.oracledb.CLOB },
          plan_json: { val: JSON.stringify(entry.plan), type: this.oracledb.CLOB },
          ai_mode: entry.aiMode
        },
        { autoCommit: true }
      );
    } finally {
      await connection.close();
    }
  }

  async list() {
    const connection = await this.pool.getConnection();
    try {
      const result = await connection.execute(
        `SELECT id, created_at, request_json, plan_json, ai_mode
         FROM audit_log
         ORDER BY created_at DESC
         FETCH FIRST 100 ROWS ONLY`,
        [],
        { outFormat: this.oracledb.OUT_FORMAT_OBJECT }
      );

      return (result.rows || []).map((row) => ({
        id: row.ID,
        createdAt: row.CREATED_AT instanceof Date ? row.CREATED_AT.toISOString() : String(row.CREATED_AT),
        request: parseJson(row.REQUEST_JSON, {}),
        plan: parseJson(row.PLAN_JSON, {}),
        aiMode: row.AI_MODE
      }));
    } finally {
      await connection.close();
    }
  }

  async listAthletes() {
    return (await this.list()).map(summarizeEntry);
  }

  async findById(id) {
    const connection = await this.pool.getConnection();
    try {
      const result = await connection.execute(
        `SELECT id, created_at, request_json, plan_json, ai_mode
         FROM audit_log
         WHERE id = :id`,
        { id },
        { outFormat: this.oracledb.OUT_FORMAT_OBJECT }
      );
      const row = result.rows?.[0];
      if (!row) return null;

      return {
        id: row.ID,
        createdAt: row.CREATED_AT instanceof Date ? row.CREATED_AT.toISOString() : String(row.CREATED_AT),
        request: parseJson(row.REQUEST_JSON, {}),
        plan: parseJson(row.PLAN_JSON, {}),
        aiMode: row.AI_MODE
      };
    } finally {
      await connection.close();
    }
  }
}

export async function createAuditStore(env = process.env) {
  if (!hasAdbEnv(env)) {
    return new MemoryAuditStore();
  }

  try {
    const oracledb = await import("oracledb");
    const store = new OracleAuditStore(env, oracledb.default || oracledb);
    const timeoutMs = parsePositiveInteger(env.ADB_CONNECT_TIMEOUT_MS, 12000);
    await withTimeout(store.init(), timeoutMs, "Autonomous Database connection");
    return store;
  } catch (error) {
    return new MemoryAuditStore(`Autonomous Database unavailable: ${error.message}`);
  }
}
