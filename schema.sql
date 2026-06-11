CREATE TABLE audit_log (
  id VARCHAR2(64) PRIMARY KEY,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  request_json CLOB CHECK (request_json IS JSON),
  plan_json CLOB CHECK (plan_json IS JSON),
  ai_mode VARCHAR2(64) NOT NULL
);

CREATE INDEX audit_log_created_at_idx ON audit_log (created_at DESC);
