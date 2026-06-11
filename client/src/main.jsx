import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  CalendarClock,
  Database,
  Dumbbell,
  HeartPulse,
  Moon,
  ShieldAlert,
  Sparkles,
  Trophy,
  Utensils,
  Waves
} from "lucide-react";
import "./styles.css";

const sportsPositions = {
  Football: ["QB", "RB", "WR", "TE", "OL", "DL", "LB", "CB/S", "K/P"],
  Basketball: ["Guard", "Wing", "Forward", "Center"],
  Soccer: ["Goalkeeper", "Defender", "Midfielder", "Forward"],
  "Baseball/Softball": ["Pitcher", "Catcher", "Infielder", "Outfielder"],
  Volleyball: ["Setter", "Libero", "Outside", "Middle", "Opposite"],
  Track: ["Sprinter", "Distance", "Jumper", "Thrower"],
  Wrestling: ["Lightweight", "Middleweight", "Heavyweight"],
  Cheer: ["Base", "Flyer", "Back spot", "Tumbler"]
};

const initialForm = {
  sport: "Football",
  position: "QB",
  age: "16",
  gradeLevel: "10",
  height: "5'10\"",
  weight: "165 lb",
  goal: "Stay energized and sharp for the full game",
  eventType: "Game",
  eventDateTime: "",
  trainingIntensity: "Moderate",
  dietRestriction: "None",
  injuryConcern: "None",
  availableEquipment: "Resistance band, foam roller, water bottle"
};

function defaultEventDateTime() {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  date.setMinutes(0, 0, 0);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function Badge({ children, tone = "neutral", icon }) {
  return (
    <span className={`badge badge-${tone}`}>
      {icon}
      {children}
    </span>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function TextInput({ form, setForm, name, type = "text" }) {
  return (
    <input
      type={type}
      name={name}
      value={form[name]}
      onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
      required
    />
  );
}

function PlanList({ icon, title, items }) {
  const safeItems = Array.isArray(items) ? items : [items].filter(Boolean);
  return (
    <section className="plan-section">
      <div className="section-title">
        {icon}
        <h3>{title}</h3>
      </div>
      <ul>
        {safeItems.map((item, index) => (
          <li key={`${title}-${index}`}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function StatusBadges({ status }) {
  return (
    <div className="status-row">
      <Badge tone={status?.runningOnOci ? "good" : "neutral"} icon={<Activity size={16} />}>
        Running on OCI: {status?.runningOnOci ? "Yes" : "No"}
      </Badge>
      <Badge tone={status?.aiMode === "OCI Generative AI" ? "good" : "warn"} icon={<Sparkles size={16} />}>
        AI mode: {status?.aiMode || "fallback"}
      </Badge>
      <Badge tone={status?.databaseMode === "Autonomous Database" ? "good" : "warn"} icon={<Database size={16} />}>
        Database mode: {status?.databaseMode || "in-memory"}
      </Badge>
    </div>
  );
}

function HomePage({ status, setStatus }) {
  const [form, setForm] = useState({ ...initialForm, eventDateTime: defaultEventDateTime() });
  const [plan, setPlan] = useState(null);
  const [auditId, setAuditId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const positions = useMemo(() => sportsPositions[form.sport] || [], [form.sport]);

  function updateSport(value) {
    const nextPosition = sportsPositions[value]?.[0] || "";
    setForm((current) => ({ ...current, sport: value, position: nextPosition }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to generate plan");
      }
      setPlan(data.plan);
      setAuditId(data.auditId);
      setStatus(data.status);
    } catch (caught) {
      setError(caught.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Hackathon MVP</p>
          <h1>Athlete Game Day AI Coach</h1>
        </div>
        <a className="nav-link" href="/audit">Audit log</a>
      </header>

      <StatusBadges status={status} />

      <div className="workspace">
        <form className="coach-form" onSubmit={submit}>
          <div className="form-header">
            <Trophy size={22} />
            <h2>Athlete profile</h2>
          </div>

          <div className="form-grid two">
            <Field label="Sport">
              <select value={form.sport} onChange={(event) => updateSport(event.target.value)} required>
                {Object.keys(sportsPositions).map((sport) => (
                  <option key={sport} value={sport}>{sport}</option>
                ))}
              </select>
            </Field>
            <Field label="Position">
              <select
                value={form.position}
                onChange={(event) => setForm((current) => ({ ...current, position: event.target.value }))}
                required
              >
                {positions.map((position) => (
                  <option key={position} value={position}>{position}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="form-grid four">
            <Field label="Age"><TextInput form={form} setForm={setForm} name="age" /></Field>
            <Field label="Grade"><TextInput form={form} setForm={setForm} name="gradeLevel" /></Field>
            <Field label="Height"><TextInput form={form} setForm={setForm} name="height" /></Field>
            <Field label="Weight"><TextInput form={form} setForm={setForm} name="weight" /></Field>
          </div>

          <div className="form-grid two">
            <Field label="Event type"><TextInput form={form} setForm={setForm} name="eventType" /></Field>
            <Field label="Event date/time">
              <TextInput form={form} setForm={setForm} name="eventDateTime" type="datetime-local" />
            </Field>
          </div>

          <Field label="Goal">
            <textarea
              value={form.goal}
              onChange={(event) => setForm((current) => ({ ...current, goal: event.target.value }))}
              required
            />
          </Field>

          <div className="form-grid two">
            <Field label="Training intensity">
              <select
                value={form.trainingIntensity}
                onChange={(event) => setForm((current) => ({ ...current, trainingIntensity: event.target.value }))}
                required
              >
                <option>Light</option>
                <option>Moderate</option>
                <option>High</option>
                <option>Tournament/Multiple events</option>
              </select>
            </Field>
            <Field label="Diet restriction"><TextInput form={form} setForm={setForm} name="dietRestriction" /></Field>
          </div>

          <div className="form-grid two">
            <Field label="Injury concern"><TextInput form={form} setForm={setForm} name="injuryConcern" /></Field>
            <Field label="Available equipment"><TextInput form={form} setForm={setForm} name="availableEquipment" /></Field>
          </div>

          <button className="primary-button" type="submit" disabled={loading}>
            <Sparkles size={18} />
            {loading ? "Generating..." : "Generate Game Day Plan"}
          </button>

          {error ? <p className="error">{error}</p> : null}
        </form>

        <section className="result-panel">
          {plan ? (
            <>
              <div className="score-row">
                <div>
                  <p className="eyebrow">Readiness score</p>
                  <div className="score">{plan.readinessScore}<span>/100</span></div>
                </div>
                <Badge tone={plan.aiMode === "OCI Generative AI" ? "good" : "warn"} icon={<Sparkles size={16} />}>
                  {plan.aiMode}
                </Badge>
              </div>
              <div className="score-bar" aria-label={`Readiness score ${plan.readinessScore} of 100`}>
                <span style={{ width: `${plan.readinessScore}%` }} />
              </div>
              <p className="summary">{plan.summary}</p>
              <PlanList icon={<Utensils size={20} />} title="Game day nutrition plan" items={plan.nutritionPlan} />
              <PlanList icon={<Waves size={20} />} title="Hydration plan" items={plan.hydrationPlan} />
              <PlanList icon={<Dumbbell size={20} />} title="Warmup plan" items={plan.warmupPlan} />
              <PlanList icon={<Trophy size={20} />} title="Position-specific training tip" items={plan.positionSpecificTrainingTip} />
              <PlanList icon={<HeartPulse size={20} />} title="Recovery plan" items={plan.recoveryPlan} />
              <PlanList icon={<Moon size={20} />} title="Sleep guidance" items={plan.sleepGuidance} />
              <PlanList icon={<ShieldAlert size={20} />} title="Risk/safety note" items={plan.riskSafetyNote} />
              <p className="audit-footnote">Saved to audit log: {auditId}</p>
            </>
          ) : (
            <div className="empty-state">
              <CalendarClock size={34} />
              <h2>Plan appears here</h2>
              <p>Complete the athlete profile and generate a game day plan.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function AuditPage({ status }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAudit() {
      try {
        const response = await fetch("/api/audit");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load audit log");
        setItems(data.items || []);
      } catch (caught) {
        setError(caught.message);
      }
    }
    loadAudit();
  }, []);

  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Audit</p>
          <h1>Generated plans</h1>
        </div>
        <a className="nav-link" href="/">New plan</a>
      </header>

      <StatusBadges status={status} />

      {error ? <p className="error">{error}</p> : null}

      <section className="audit-list">
        {items.length === 0 ? (
          <div className="empty-state compact">
            <Database size={30} />
            <h2>No audit entries yet</h2>
          </div>
        ) : items.map((item) => (
          <article className="audit-entry" key={item.id}>
            <div className="audit-entry-header">
              <div>
                <p className="eyebrow">{new Date(item.createdAt).toLocaleString()}</p>
                <h2>{item.request?.sport} {item.request?.position}</h2>
              </div>
              <Badge tone={item.aiMode === "OCI Generative AI" ? "good" : "warn"} icon={<Sparkles size={16} />}>
                {item.aiMode}
              </Badge>
            </div>
            <div className="audit-grid">
              <p><strong>Goal</strong><span>{item.request?.goal}</span></p>
              <p><strong>Event</strong><span>{item.request?.eventType} at {item.request?.eventDateTime}</span></p>
              <p><strong>Readiness</strong><span>{item.plan?.readinessScore}/100</span></p>
              <p><strong>Summary</strong><span>{item.plan?.summary}</span></p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

function App() {
  const [status, setStatus] = useState({ runningOnOci: false, aiMode: "fallback", databaseMode: "in-memory" });

  useEffect(() => {
    async function loadStatus() {
      try {
        const response = await fetch("/api/status");
        if (response.ok) setStatus(await response.json());
      } catch {
        setStatus({ runningOnOci: false, aiMode: "fallback", databaseMode: "in-memory" });
      }
    }
    loadStatus();
  }, []);

  return window.location.pathname === "/audit"
    ? <AuditPage status={status} />
    : <HomePage status={status} setStatus={setStatus} />;
}

createRoot(document.getElementById("root")).render(<App />);
