import crypto from "node:crypto";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AiPlanService } from "./aiPlanService.js";
import { createAuditStore } from "./auditStore.js";
import { buildFallbackPlan, SPORTS_POSITIONS } from "./planFallback.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const clientDist = path.join(rootDir, "client", "dist");

function loadLocalEnv(filePath = path.join(rootDir, ".env")) {
  if (!fs.existsSync(filePath)) return;

  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const match = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(trimmed);
    if (!match) continue;

    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;

    let value = rawValue.trim();
    const quoted = (value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"));
    if (quoted) value = value.slice(1, -1);
    process.env[key] = value.replace(/\\n/g, "\n");
  }
}

loadLocalEnv();

const port = Number(process.env.PORT || 8080);

const app = express();
app.use(express.json({ limit: "1mb" }));

const aiPlanService = new AiPlanService(process.env);
const auditStore = await createAuditStore(process.env);

function localDate(daysFromNow = 0) {
  const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function localDateTime(daysFromNow = 0, hour = 18) {
  const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  date.setHours(hour, 0, 0, 0);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

async function seedMemoryDemoPlans(store) {
  if (store.mode !== "in-memory") return;

  const existing = await store.list();
  if (existing.length > 0) return;

  const demos = [
    {
      id: "demo-soccer-midfielder",
      athleteName: "Maya Rivera",
      email: "maya@example.com",
      sport: "Soccer",
      position: "Midfielder",
      age: "16",
      gradeLevel: "10",
      height: "5 ft 7 in",
      weight: "138 lb",
      primaryGoal: "Build endurance",
      goal: "Build repeat-effort endurance and stay fueled through tournament play",
      eventType: "Tournament",
      eventDateTime: localDateTime(9, 9),
      trainingIntensity: "High",
      planLengthMonths: "3",
      programStartDate: localDate(0),
      wakeTime: "06:45",
      bedTime: "21:45",
      mealsPerDay: "4",
      trainingDays: "Mon Tue Thu Sat",
      dietRestriction: "None",
      injuryConcern: "None",
      availableEquipment: "Ball, cones, bands, foam roller, water bottle"
    },
    {
      id: "demo-football-wr",
      athleteName: "Tyler Johnson",
      email: "tyler@example.com",
      sport: "Football",
      position: "WR",
      age: "17",
      gradeLevel: "11",
      height: "6 ft 0 in",
      weight: "175 lb",
      primaryGoal: "Get faster",
      goal: "Improve acceleration, top-end speed, and recovery between explosive reps",
      eventType: "Game",
      eventDateTime: localDateTime(6, 19),
      trainingIntensity: "High",
      planLengthMonths: "2",
      programStartDate: localDate(0),
      wakeTime: "07:00",
      bedTime: "22:00",
      mealsPerDay: "4",
      trainingDays: "Mon Wed Fri Sat",
      dietRestriction: "None",
      injuryConcern: "None",
      availableEquipment: "Resistance band, cones, cleats, foam roller"
    },
    {
      id: "demo-basketball-guard",
      athleteName: "Jordan Lee",
      email: "jordan@example.com",
      sport: "Basketball",
      position: "Guard",
      age: "15",
      gradeLevel: "9",
      height: "5 ft 10 in",
      weight: "150 lb",
      primaryGoal: "Game day ready",
      goal: "Stay sharp, energized, and confident for the full game",
      eventType: "Game",
      eventDateTime: localDateTime(3, 18),
      trainingIntensity: "Moderate",
      planLengthMonths: "2",
      programStartDate: localDate(0),
      wakeTime: "06:50",
      bedTime: "21:50",
      mealsPerDay: "4",
      trainingDays: "Mon Wed Fri",
      dietRestriction: "None",
      injuryConcern: "None",
      availableEquipment: "Basketball, bands, water bottle"
    }
  ];

  for (const [index, request] of demos.entries()) {
    const plan = buildFallbackPlan(request);
    await store.save({
      id: request.id,
      createdAt: new Date(Date.now() - index * 60 * 60 * 1000).toISOString(),
      request,
      plan,
      aiMode: plan.aiMode
    });
  }
}

await seedMemoryDemoPlans(auditStore);

function isRunningOnOci(env = process.env) {
  return Boolean(
    env.OCI_RESOURCE_PRINCIPAL_VERSION
    || env.OCI_CONTAINER_INSTANCE_OCID
    || env.OCI_CONTAINER_INSTANCE_ID
    || env.RUNNING_ON_OCI === "true"
  );
}

function getStatus() {
  return {
    runningOnOci: isRunningOnOci(),
    aiMode: aiPlanService.mode,
    databaseMode: auditStore.mode,
    databaseReason: auditStore.reason || null
  };
}

function validateRequest(body) {
  const required = [
    "sport",
    "position",
    "age",
    "gradeLevel",
    "height",
    "weight",
    "goal",
    "eventType",
    "eventDateTime",
    "trainingIntensity",
    "dietRestriction",
    "injuryConcern",
    "availableEquipment"
  ];
  const missing = required.filter((field) => body[field] === undefined || String(body[field]).trim() === "");
  if (missing.length > 0) {
    return `Missing required fields: ${missing.join(", ")}`;
  }

  if (!SPORTS_POSITIONS[body.sport]) {
    return "Unsupported sport.";
  }

  if (!SPORTS_POSITIONS[body.sport].includes(body.position)) {
    return "Unsupported position for selected sport.";
  }

  return null;
}

app.get("/health", (_req, res) => {
  res.type("text/plain").send("OK");
});

app.get("/api/status", (_req, res) => {
  res.json(getStatus());
});

app.get("/api/options", (_req, res) => {
  res.json({ sportsPositions: SPORTS_POSITIONS });
});

app.get("/api/athletes", async (_req, res, next) => {
  try {
    res.json({ items: await auditStore.listAthletes(), status: getStatus() });
  } catch (error) {
    next(error);
  }
});

app.get("/api/plans/:auditId", async (req, res, next) => {
  try {
    const item = await auditStore.findById(req.params.auditId);
    if (!item) {
      return res.status(404).json({ error: "Plan not found" });
    }
    res.json({ item, status: getStatus() });
  } catch (error) {
    next(error);
  }
});

app.post("/api/plan", async (req, res, next) => {
  try {
    const validationError = validateRequest(req.body || {});
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const request = {
      athleteName: req.body.athleteName,
      email: req.body.email,
      sport: req.body.sport,
      position: req.body.position,
      age: req.body.age,
      gradeLevel: req.body.gradeLevel,
      height: req.body.height,
      weight: req.body.weight,
      primaryGoal: req.body.primaryGoal,
      goal: req.body.goal,
      eventType: req.body.eventType,
      eventDateTime: req.body.eventDateTime,
      trainingIntensity: req.body.trainingIntensity,
      planLengthMonths: req.body.planLengthMonths,
      programStartDate: req.body.programStartDate,
      wakeTime: req.body.wakeTime,
      bedTime: req.body.bedTime,
      mealsPerDay: req.body.mealsPerDay,
      trainingDays: req.body.trainingDays,
      dietRestriction: req.body.dietRestriction,
      injuryConcern: req.body.injuryConcern,
      availableEquipment: req.body.availableEquipment
    };

    const plan = await aiPlanService.generate(request);
    const entry = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      request,
      plan,
      aiMode: plan.aiMode || aiPlanService.mode
    };
    await auditStore.save(entry);

    res.json({ plan, auditId: entry.id, status: getStatus() });
  } catch (error) {
    next(error);
  }
});

app.get("/api/audit", async (_req, res, next) => {
  try {
    res.json({ items: await auditStore.list(), status: getStatus() });
  } catch (error) {
    next(error);
  }
});

app.use(express.static(clientDist));

app.get(["/", "/signup", "/athletes", "/plans/:auditId", "/audit"], (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Unexpected server error" });
});

app.listen(port, () => {
  console.log(`Athlete Game Day AI Coach listening on ${port}`);
});
