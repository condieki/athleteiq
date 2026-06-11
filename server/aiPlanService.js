import { buildFallbackPlan } from "./planFallback.js";
import { signOciRequest } from "./ociSigner.js";

const REQUIRED_OCI_ENV = [
  "OCI_REGION",
  "OCI_COMPARTMENT_ID",
  "OCI_GENAI_MODEL_ID",
  "OCI_TENANCY_OCID",
  "OCI_USER_OCID",
  "OCI_FINGERPRINT"
];

function hasPrivateKey(env) {
  return Boolean(env.OCI_PRIVATE_KEY || env.OCI_PRIVATE_KEY_PATH);
}

function extractJson(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const first = candidate.indexOf("{");
  const last = candidate.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) return null;
  return JSON.parse(candidate.slice(first, last + 1));
}

function coercePlan(value, fallbackPlan) {
  const plan = {
    ...fallbackPlan,
    ...value,
    aiMode: "OCI Generative AI"
  };
  plan.readinessScore = Math.max(1, Math.min(100, Number(plan.readinessScore) || fallbackPlan.readinessScore));
  return plan;
}

function buildPrompt(input) {
  return [
    "You are Athlete Game Day AI Coach for teen and young adult athletes.",
    "Return only strict JSON. No markdown. No extra prose.",
    "The JSON object must include these keys: readinessScore, summary, programOverview, nutritionPlan, hydrationPlan, warmupPlan, positionSpecificTrainingTip, recoveryPlan, sleepGuidance, riskSafetyNote, programCalendar.",
    "programCalendar must include durationMonths, startDate, macroTargets, sleepSchedule, and months. Each month must include label, theme, review, and days. Each day must include date, dayNumber, dayName, type, focus, calories, protein, carbs, fats, hydrationOz, sleepWindow, bedtime, wakeTime, and habits.",
    "Use arrays of short strings for nutritionPlan, hydrationPlan, warmupPlan, recoveryPlan, and sleepGuidance.",
    "The plan should cover the requested number of months and feel like a daily athlete calendar, including macro targets, sleep timing, recovery, and training focus.",
    "Keep guidance practical, safe, and non-medical. Tell the athlete to involve a coach, athletic trainer, parent, or clinician for pain or concerning symptoms.",
    `Athlete input: ${JSON.stringify(input)}`
  ].join("\n");
}

export class AiPlanService {
  constructor(env = process.env) {
    this.env = env;
  }

  get configuredForOci() {
    return REQUIRED_OCI_ENV.every((key) => Boolean(this.env[key])) && hasPrivateKey(this.env);
  }

  get mode() {
    return this.configuredForOci ? "OCI Generative AI" : "fallback";
  }

  async generate(input) {
    const fallbackPlan = buildFallbackPlan(input);

    if (!this.configuredForOci) {
      return fallbackPlan;
    }

    try {
      const ociPlan = await this.generateWithOci(input);
      return coercePlan(ociPlan, fallbackPlan);
    } catch (error) {
      return {
        ...fallbackPlan,
        aiMode: "fallback",
        riskSafetyNote: `${fallbackPlan.riskSafetyNote} OCI Generative AI was configured but unavailable, so this deterministic fallback plan was used.`
      };
    }
  }

  async generateWithOci(input) {
    const region = this.env.OCI_REGION;
    const host = this.env.OCI_GENAI_HOST || `inference.generativeai.${region}.oci.oraclecloud.com`;
    const path = "/20231130/actions/chat";
    const endpoint = this.env.OCI_GENAI_ENDPOINT || `https://${host}${path}`;
    const body = JSON.stringify({
      compartmentId: this.env.OCI_COMPARTMENT_ID,
      servingMode: {
        servingType: "ON_DEMAND",
        modelId: this.env.OCI_GENAI_MODEL_ID
      },
      chatRequest: {
        apiFormat: "COHERE",
        message: buildPrompt(input),
        maxTokens: 900,
        temperature: 0.25,
        topP: 0.75
      }
    });

    const headers = signOciRequest({
      env: this.env,
      method: "POST",
      path,
      host,
      body
    });

    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`OCI Generative AI request failed: ${response.status} ${text}`);
    }

    const data = await response.json();
    const text = data?.chatResponse?.text
      || data?.chatResponse?.message
      || data?.chatResponse?.choices?.[0]?.message?.content
      || data?.chatResponse?.choices?.[0]?.text
      || data?.output
      || "";
    const plan = typeof text === "string" ? extractJson(text) : text;

    if (!plan) {
      throw new Error("OCI Generative AI response did not include JSON plan output.");
    }

    return plan;
  }
}
