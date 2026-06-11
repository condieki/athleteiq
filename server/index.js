import crypto from "node:crypto";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AiPlanService } from "./aiPlanService.js";
import { createAuditStore } from "./auditStore.js";
import { SPORTS_POSITIONS } from "./planFallback.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const clientDist = path.join(rootDir, "client", "dist");
const port = Number(process.env.PORT || 8080);

const app = express();
app.use(express.json({ limit: "1mb" }));

const aiPlanService = new AiPlanService(process.env);
const auditStore = await createAuditStore(process.env);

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

app.post("/api/plan", async (req, res, next) => {
  try {
    const validationError = validateRequest(req.body || {});
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const request = {
      sport: req.body.sport,
      position: req.body.position,
      age: req.body.age,
      gradeLevel: req.body.gradeLevel,
      height: req.body.height,
      weight: req.body.weight,
      goal: req.body.goal,
      eventType: req.body.eventType,
      eventDateTime: req.body.eventDateTime,
      trainingIntensity: req.body.trainingIntensity,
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

app.get(["/", "/audit"], (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Unexpected server error" });
});

app.listen(port, () => {
  console.log(`Athlete Game Day AI Coach listening on ${port}`);
});
