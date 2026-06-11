import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes, useNavigate, useParams } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Database,
  Dumbbell,
  Flame,
  HeartPulse,
  ListChecks,
  Mail,
  Moon,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
  User,
  Utensils,
  Waves
} from "lucide-react";
import happyAthletes from "./assets/happy-athletes-carousel.png";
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

const journeySteps = [
  "Welcome",
  "Account",
  "Athlete",
  "Goal",
  "Rhythm",
  "Review"
];

const primaryGoals = [
  { value: "Bulk up", label: "Bulk up", detail: "Lean mass, strength, steady calories" },
  { value: "Get faster", label: "Get faster", detail: "Speed, power, sharp recovery" },
  { value: "Build endurance", label: "Endurance", detail: "Stamina, fuel timing, consistency" },
  { value: "Game day ready", label: "Game day", detail: "Readiness, skills, calm logistics" },
  { value: "Return safely", label: "Return safely", detail: "Controlled ramp and symptom checks" }
];

const dayTypeLabels = {
  Game: "Game",
  Compete: "Meet",
  Lift: "Lift",
  Skill: "Skill",
  Prep: "Prep",
  Recovery: "Rest"
};

const habitTypes = [
  { key: "macros", label: "Macros", Icon: Utensils },
  { key: "hydration", label: "Hydration", Icon: Waves },
  { key: "training", label: "Training", Icon: Dumbbell },
  { key: "sleep", label: "Sleep", Icon: Moon }
];

const landingSlides = [
  { name: "Maya", detail: "3 month build", position: "left center" },
  { name: "Chris", detail: "Sleep streak", position: "center center" },
  { name: "Ari", detail: "Game ready", position: "right center" }
];

const initialForm = {
  athleteName: "Jordan",
  email: "jordan@example.com",
  sport: "Football",
  position: "QB",
  age: "16",
  gradeLevel: "10",
  height: "5'10\"",
  weight: "165 lb",
  primaryGoal: "Bulk up",
  goal: "Add lean mass while staying quick and sharp for the full game",
  eventType: "Game",
  eventDateTime: "",
  trainingIntensity: "Moderate",
  planLengthMonths: "3",
  programStartDate: "",
  wakeTime: "07:00",
  bedTime: "22:15",
  mealsPerDay: "4",
  trainingDays: "Mon Wed Fri Sat",
  dietRestriction: "None",
  injuryConcern: "None",
  availableEquipment: "Resistance band, foam roller, water bottle"
};

function defaultEventDateTime() {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  date.setMinutes(0, 0, 0);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function defaultProgramStartDate() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function Badge({ children, tone = "neutral", icon }) {
  return (
    <span className={`badge badge-${tone}`}>
      {icon}
      {children}
    </span>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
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
        OCI: {status?.runningOnOci ? "On" : "Local"}
      </Badge>
      <Badge tone={status?.aiMode === "OCI Generative AI" ? "good" : "warn"} icon={<Sparkles size={16} />}>
        AI: {status?.aiMode || "fallback"}
      </Badge>
      <Badge tone={status?.databaseMode === "Autonomous Database" ? "good" : "warn"} icon={<Database size={16} />}>
        DB: {status?.databaseMode || "in-memory"}
      </Badge>
    </div>
  );
}

function WelcomeScreen({ status, onStart }) {
  return (
    <main className="page-shell welcome-page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Athlete onboarding</p>
          <h1>Athlete Game Day AI Coach</h1>
        </div>
        <div className="nav-actions">
          <Link className="nav-link" to="/athletes">Athletes</Link>
          <Link className="nav-link" to="/audit">Audit log</Link>
        </div>
      </header>

      <StatusBadges status={status} />

      <section className="welcome-hero">
        <div className="welcome-copy">
          <p className="eyebrow">Build the next few months</p>
          <h2>Your season plan starts here.</h2>
          <p>
            Start with a quick athlete profile, pick the goal, then get a daily rhythm for macros,
            hydration, training focus, and sleep timing.
          </p>
          <button className="primary-button welcome-cta" type="button" onClick={onStart}>
            <Sparkles size={18} />
            Start signup
          </button>
        </div>

        <div className="happy-carousel" aria-label="Athlete stories">
          <div className="carousel-track">
            {landingSlides.map((slide) => (
              <article className="person-slide" key={slide.name}>
                <img
                  src={happyAthletes}
                  alt={`${slide.name} smiling after practice`}
                  style={{ objectPosition: slide.position }}
                />
                <div>
                  <strong>{slide.name}</strong>
                  <span>{slide.detail}</span>
                </div>
              </article>
            ))}
          </div>
          <div className="carousel-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
      </section>
    </main>
  );
}

function JourneyProgress({ currentStep }) {
  return (
    <ol className="journey-progress" aria-label="Signup progress">
      {journeySteps.slice(1).map((step, index) => {
        const stepNumber = index + 1;
        return (
          <li className={stepNumber <= currentStep ? "active" : ""} key={step}>
            <span>{stepNumber < currentStep ? <CheckCircle2 size={15} /> : stepNumber}</span>
            {step}
          </li>
        );
      })}
    </ol>
  );
}

function GoalTiles({ form, setForm }) {
  return (
    <div className="goal-grid">
      {primaryGoals.map((goal) => (
        <button
          className={`goal-tile ${form.primaryGoal === goal.value ? "selected" : ""}`}
          type="button"
          key={goal.value}
          onClick={() => setForm((current) => ({ ...current, primaryGoal: goal.value }))}
        >
          <strong>{goal.label}</strong>
          <span>{goal.detail}</span>
        </button>
      ))}
    </div>
  );
}

function SignupPreview({ form }) {
  return (
    <section className="signup-preview">
      <div className="preview-head">
        <Badge tone="good" icon={<User size={16} />}>{form.athleteName || "Athlete"}</Badge>
        <Badge icon={<Target size={16} />}>{form.primaryGoal}</Badge>
      </div>
      <div className="preview-score">
        <CalendarDays size={26} />
        <div>
          <p className="eyebrow">{form.planLengthMonths} month calendar</p>
          <h2>{form.sport} {form.position}</h2>
        </div>
      </div>
      <div className="preview-grid">
        <p><strong>Macros</strong><span>Daily targets by training type</span></p>
        <p><strong>Sleep</strong><span>{form.bedTime} to {form.wakeTime}</span></p>
        <p><strong>Training</strong><span>{form.trainingDays}</span></p>
        <p><strong>Event</strong><span>{form.eventType}</span></p>
      </div>
    </section>
  );
}

function AccountStep({ form, setForm }) {
  return (
    <>
      <div className="form-header">
        <User size={22} />
        <h2>Create your athlete profile</h2>
      </div>
      <div className="form-grid two">
        <Field label="Athlete name">
          <TextInput form={form} setForm={setForm} name="athleteName" />
        </Field>
        <Field label="Email">
          <TextInput form={form} setForm={setForm} name="email" type="email" />
        </Field>
      </div>
      <div className="signup-note">
        <Mail size={18} />
        <span>The MVP keeps this profile in the current session and stores generated plans in the audit log.</span>
      </div>
    </>
  );
}

function AthleteStep({ form, setForm, positions, updateSport }) {
  return (
    <>
      <div className="form-header">
        <Trophy size={22} />
        <h2>Athlete details</h2>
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
    </>
  );
}

function GoalStep({ form, setForm }) {
  return (
    <>
      <div className="form-header">
        <Target size={22} />
        <h2>Choose the main goal</h2>
      </div>
      <GoalTiles form={form} setForm={setForm} />
      <Field label="Goal details">
        <textarea
          value={form.goal}
          onChange={(event) => setForm((current) => ({ ...current, goal: event.target.value }))}
          required
        />
      </Field>
      <div className="form-grid two">
        <Field label="Plan length">
          <select
            value={form.planLengthMonths}
            onChange={(event) => setForm((current) => ({ ...current, planLengthMonths: event.target.value }))}
            required
          >
            <option value="2">2 months</option>
            <option value="3">3 months</option>
            <option value="4">4 months</option>
          </select>
        </Field>
        <Field label="Program start">
          <TextInput form={form} setForm={setForm} name="programStartDate" type="date" />
        </Field>
      </div>
      <div className="form-grid two">
        <Field label="Event type"><TextInput form={form} setForm={setForm} name="eventType" /></Field>
        <Field label="Event date/time">
          <TextInput form={form} setForm={setForm} name="eventDateTime" type="datetime-local" />
        </Field>
      </div>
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
    </>
  );
}

function RhythmStep({ form, setForm }) {
  return (
    <>
      <div className="form-header">
        <Clock size={22} />
        <h2>Daily rhythm</h2>
      </div>
      <div className="form-grid four">
        <Field label="Wake time"><TextInput form={form} setForm={setForm} name="wakeTime" type="time" /></Field>
        <Field label="Bed time"><TextInput form={form} setForm={setForm} name="bedTime" type="time" /></Field>
        <Field label="Meals per day"><TextInput form={form} setForm={setForm} name="mealsPerDay" type="number" /></Field>
        <Field label="Training days"><TextInput form={form} setForm={setForm} name="trainingDays" /></Field>
      </div>
      <div className="form-grid two">
        <Field label="Diet restriction"><TextInput form={form} setForm={setForm} name="dietRestriction" /></Field>
        <Field label="Injury concern"><TextInput form={form} setForm={setForm} name="injuryConcern" /></Field>
      </div>
      <Field label="Available equipment">
        <TextInput form={form} setForm={setForm} name="availableEquipment" />
      </Field>
    </>
  );
}

function ReviewStep({ form }) {
  return (
    <>
      <div className="form-header">
        <ListChecks size={22} />
        <h2>Review setup</h2>
      </div>
      <div className="review-list">
        <p><strong>Athlete</strong><span>{form.athleteName} - {form.age}, grade {form.gradeLevel}</span></p>
        <p><strong>Sport</strong><span>{form.sport} {form.position}</span></p>
        <p><strong>Goal</strong><span>{form.primaryGoal}: {form.goal}</span></p>
        <p><strong>Calendar</strong><span>{form.planLengthMonths} months starting {form.programStartDate}</span></p>
        <p><strong>Sleep</strong><span>{form.bedTime} to {form.wakeTime}</span></p>
        <p><strong>Fuel</strong><span>{form.mealsPerDay} meals/snacks, {form.dietRestriction}</span></p>
      </div>
    </>
  );
}

function HomePage({ status, setStatus }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    ...initialForm,
    eventDateTime: defaultEventDateTime(),
    programStartDate: defaultProgramStartDate()
  });
  const [journeyStep, setJourneyStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const positions = useMemo(() => sportsPositions[form.sport] || [], [form.sport]);

  function updateSport(value) {
    const nextPosition = sportsPositions[value]?.[0] || "";
    setForm((current) => ({ ...current, sport: value, position: nextPosition }));
  }

  function validateStep(step = journeyStep) {
    const requiredByStep = {
      1: ["athleteName", "email"],
      2: ["sport", "position", "age", "gradeLevel", "height", "weight"],
      3: ["primaryGoal", "goal", "planLengthMonths", "programStartDate", "eventType", "eventDateTime", "trainingIntensity"],
      4: ["wakeTime", "bedTime", "mealsPerDay", "trainingDays", "dietRestriction", "injuryConcern", "availableEquipment"]
    };
    const required = requiredByStep[step] || [];
    const missing = required.filter((field) => !String(form[field] || "").trim());
    if (missing.length > 0) {
      setError("Finish the highlighted signup fields before continuing.");
      return false;
    }
    setError("");
    return true;
  }

  function nextStep() {
    if (!validateStep()) return;
    setJourneyStep((current) => Math.min(current + 1, journeySteps.length - 1));
  }

  function previousStep() {
    setError("");
    setJourneyStep((current) => Math.max(current - 1, 1));
  }

  async function generatePlan() {
    if (![1, 2, 3, 4].every((step) => validateStep(step))) return;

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
      setStatus(data.status);
      navigate(`/plans/${data.auditId}`);
    } catch (caught) {
      setError(caught.message);
    } finally {
      setLoading(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    generatePlan();
  }

  function renderStep() {
    if (journeyStep === 1) return <AccountStep form={form} setForm={setForm} />;
    if (journeyStep === 2) return <AthleteStep form={form} setForm={setForm} positions={positions} updateSport={updateSport} />;
    if (journeyStep === 3) return <GoalStep form={form} setForm={setForm} />;
    if (journeyStep === 4) return <RhythmStep form={form} setForm={setForm} />;
    return <ReviewStep form={form} />;
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Signup journey</p>
          <h1>Build your athlete plan</h1>
        </div>
        <div className="nav-actions">
          <Link className="nav-link" to="/">Home</Link>
          <Link className="nav-link" to="/athletes">Athletes</Link>
        </div>
      </header>

      <StatusBadges status={status} />

      <div className="workspace journey-workspace">
        <section className="journey-panel">
          <JourneyProgress currentStep={journeyStep} />
          <form className="coach-form journey-form" onSubmit={submit}>
            {renderStep()}

            {error ? <p className="error">{error}</p> : null}

            <div className="journey-actions">
              {journeyStep > 1 ? (
                <button className="secondary-button" type="button" onClick={previousStep}>
                  <ArrowLeft size={17} />
                  Back
                </button>
              ) : <span />}

              {journeyStep < journeySteps.length - 1 ? (
                <button className="primary-button" type="button" onClick={nextStep}>
                  Next
                  <ArrowRight size={17} />
                </button>
              ) : (
                <button className="primary-button" type="button" onClick={generatePlan} disabled={loading}>
                  <Sparkles size={18} />
                  {loading ? "Generating..." : "Generate calendar"}
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="result-panel">
          <SignupPreview form={form} />
        </section>
      </div>
    </main>
  );
}

function LandingPage({ status }) {
  const navigate = useNavigate();
  return <WelcomeScreen status={status} onStart={() => navigate("/signup")} />;
}

function AthletesPage({ setStatus, status }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAthletes() {
      try {
        const response = await fetch("/api/athletes");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load athletes");
        setItems(data.items || []);
        if (data.status) setStatus(data.status);
      } catch (caught) {
        setError(caught.message);
      } finally {
        setLoading(false);
      }
    }
    loadAthletes();
  }, [setStatus]);

  return (
    <main className="page-shell athletes-page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Saved plans</p>
          <h1>Athletes</h1>
        </div>
        <div className="nav-actions">
          <Link className="nav-link" to="/">Home</Link>
          <Link className="nav-link primary-nav-link" to="/signup">New plan</Link>
        </div>
      </header>

      <StatusBadges status={status} />

      {error ? <p className="error">{error}</p> : null}

      {loading ? (
        <div className="empty-state compact">
          <Sparkles size={30} />
          <h2>Loading athlete plans</h2>
        </div>
      ) : (
        <section className="athlete-grid">
          {items.length === 0 ? (
            <div className="empty-state compact">
              <Database size={30} />
              <h2>No athlete plans yet</h2>
              <Link className="nav-link primary-nav-link" to="/signup">Create one</Link>
            </div>
          ) : items.map((item) => (
            <article className="athlete-card" key={item.auditId}>
              <div className="athlete-card-head">
                <div>
                  <p className="eyebrow">{item.primaryGoal || "Plan"}</p>
                  <h2>{item.athleteName}</h2>
                  <span>{item.sport} - {item.position}</span>
                </div>
                <div className="card-score">
                  <strong>{item.readinessScore ?? "--"}</strong>
                  <span>/100</span>
                </div>
              </div>
              <div className="athlete-meta">
                <p><strong>Length</strong><span>{item.planLengthMonths || "--"} months</span></p>
                <p><strong>Start</strong><span>{item.programStartDate || "--"}</span></p>
                <p><strong>AI</strong><span>{item.aiMode || "--"}</span></p>
                <p><strong>Created</strong><span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "--"}</span></p>
              </div>
              <Link className="primary-button card-button" to={`/plans/${item.auditId}`}>
                View Plan
                <ArrowRight size={17} />
              </Link>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

function PlanPage({ setStatus, status }) {
  const { auditId } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPlan() {
      try {
        const response = await fetch(`/api/plans/${auditId}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load plan");
        setItem(data.item);
        if (data.status) setStatus(data.status);
      } catch (caught) {
        setError(caught.message);
      } finally {
        setLoading(false);
      }
    }
    loadPlan();
  }, [auditId, setStatus]);

  if (loading) {
    return (
      <main className="page-shell plan-page">
        <div className="empty-state compact">
          <Sparkles size={30} />
          <h2>Loading plan</h2>
        </div>
      </main>
    );
  }

  if (error || !item) {
    return (
      <main className="page-shell plan-page">
        <div className="empty-state compact">
          <ShieldAlert size={30} />
          <h2>{error || "Plan not found"}</h2>
          <Link className="nav-link primary-nav-link" to="/athletes">Back to athletes</Link>
        </div>
      </main>
    );
  }

  const form = item.request || {};
  const plan = item.plan || {};

  return (
    <main className="page-shell plan-page">
      <header className="topbar plan-topbar">
        <div>
          <p className="eyebrow">Personalized plan</p>
          <h1>{form.athleteName ? `${form.athleteName}'s athlete calendar` : "Your athlete calendar"}</h1>
        </div>
        <div className="plan-actions">
          <Link className="secondary-button compact-button" to="/athletes">
            <ArrowLeft size={17} />
            Back to athletes
          </Link>
          <Link className="primary-button compact-button" to="/signup">
            <Sparkles size={17} />
            New plan
          </Link>
        </div>
      </header>

      <div className="plan-subhead">
        <StatusBadges status={status} />
        <div className="plan-badges">
          <Badge tone="good" icon={<User size={16} />}>{form.athleteName || "Athlete"}</Badge>
          <Badge icon={<Target size={16} />}>{form.primaryGoal}</Badge>
          <Badge icon={<Trophy size={16} />}>{form.sport} {form.position}</Badge>
        </div>
      </div>

      <section className="athlete-profile-strip">
        <p><strong>Sport</strong><span>{form.sport} {form.position}</span></p>
        <p><strong>Goal</strong><span>{form.primaryGoal || form.goal}</span></p>
        <p><strong>Program</strong><span>{form.planLengthMonths || plan.programCalendar?.durationMonths || "--"} months from {form.programStartDate || plan.programCalendar?.startDate || "--"}</span></p>
        <p><strong>Event</strong><span>{form.eventType || "--"} {form.eventDateTime ? `at ${form.eventDateTime}` : ""}</span></p>
      </section>

      <section className="result-panel plan-result-panel">
        <PlanExperience plan={plan} auditId={item.id} />
      </section>
    </main>
  );
}

function Metric({ label, value, icon }) {
  return (
    <div className="metric">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function PlanExperience({ plan, auditId }) {
  const calendar = plan.programCalendar;

  if (!calendar?.months?.length) {
    return (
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
    );
  }

  return (
    <>
      <div className="score-row calendar-score-row">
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
      <p className="summary">{plan.programOverview || plan.summary}</p>

      <div className="metric-row">
        <Metric label="Calories" value={calendar.macroTargets?.calories} icon={<Flame size={18} />} />
        <Metric label="Protein" value={`${calendar.macroTargets?.protein} g`} icon={<Utensils size={18} />} />
        <Metric label="Hydration" value={`${calendar.macroTargets?.hydrationOz} oz`} icon={<Waves size={18} />} />
        <Metric label="Sleep" value={calendar.sleepSchedule?.window} icon={<Moon size={18} />} />
      </div>

      <HabitTracker auditId={auditId} calendar={calendar} />

      <ProgramCalendar calendar={calendar} />

      <div className="guidance-grid">
        <PlanList icon={<Utensils size={20} />} title="Nutrition" items={plan.nutritionPlan} />
        <PlanList icon={<Dumbbell size={20} />} title="Training tip" items={plan.positionSpecificTrainingTip} />
        <PlanList icon={<HeartPulse size={20} />} title="Recovery" items={plan.recoveryPlan} />
        <PlanList icon={<ShieldAlert size={20} />} title="Safety" items={plan.riskSafetyNote} />
      </div>

      <p className="audit-footnote">Saved to audit log: {auditId}</p>
    </>
  );
}

function readTrackerState(storageKey) {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey) || "{}");
  } catch {
    return {};
  }
}

function HabitTracker({ auditId, calendar }) {
  const [monthIndex, setMonthIndex] = useState(0);
  const month = calendar.months[monthIndex] || calendar.months[0];
  const storageKey = `gamedaycoach:habit-tracker:${auditId || calendar.startDate}`;
  const [checks, setChecks] = useState(() => readTrackerState(storageKey));

  useEffect(() => {
    setChecks(readTrackerState(storageKey));
  }, [storageKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(checks));
    } catch {
      // Browser storage is a convenience here; the tracker still works in memory.
    }
  }, [checks, storageKey]);

  function isChecked(date, habitKey) {
    return Boolean(checks[date]?.[habitKey]);
  }

  function toggleHabit(date, habitKey) {
    setChecks((current) => {
      const day = current[date] || {};
      return {
        ...current,
        [date]: {
          ...day,
          [habitKey]: !day[habitKey]
        }
      };
    });
  }

  function completedForDay(day) {
    return habitTypes.filter((habit) => isChecked(day.date, habit.key)).length;
  }

  const completedHabits = month.days.reduce((total, day) => total + completedForDay(day), 0);
  const possibleHabits = month.days.length * habitTypes.length;
  const completionPercent = possibleHabits > 0 ? Math.round((completedHabits / possibleHabits) * 100) : 0;

  return (
    <section className="habit-tracker">
      <div className="tracker-header">
        <div>
          <p className="eyebrow">Habit tracker</p>
          <h2>{month.label}</h2>
          <span>{completionPercent}% complete this month</span>
        </div>
        <div className="month-tabs" role="tablist" aria-label="Habit tracker months">
          {calendar.months.map((item, index) => (
            <button
              className={index === monthIndex ? "active" : ""}
              type="button"
              key={item.label}
              onClick={() => setMonthIndex(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="tracker-progress" aria-label={`${completionPercent}% habit completion`}>
        <span style={{ width: `${completionPercent}%` }} />
      </div>

      <div className="tracker-legend">
        {habitTypes.map(({ Icon, key, label }) => (
          <span key={key}><Icon size={15} />{label}</span>
        ))}
      </div>

      <div className="habit-days">
        {month.days.map((day) => {
          const dayComplete = completedForDay(day);
          return (
            <article className="habit-day" key={day.date}>
              <div className="habit-day-head">
                <strong>{day.dayNumber}</strong>
                <span>{day.dayName}</span>
                <small>{dayTypeLabels[day.type] || day.type}</small>
              </div>
              <div className="habit-checks">
                {habitTypes.map(({ Icon, key, label }) => (
                  <button
                    className={isChecked(day.date, key) ? "checked" : ""}
                    type="button"
                    key={key}
                    onClick={() => toggleHabit(day.date, key)}
                    aria-pressed={isChecked(day.date, key)}
                    aria-label={`${label} for ${day.date}`}
                    title={label}
                  >
                    {isChecked(day.date, key) ? <CheckCircle2 size={16} /> : <Icon size={16} />}
                  </button>
                ))}
              </div>
              <div className="day-progress" aria-label={`${dayComplete} of ${habitTypes.length} habits complete`}>
                <span style={{ width: `${(dayComplete / habitTypes.length) * 100}%` }} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ProgramCalendar({ calendar }) {
  const [monthIndex, setMonthIndex] = useState(0);
  const [selectedDate, setSelectedDate] = useState("");
  const month = calendar.months[monthIndex] || calendar.months[0];
  const firstDay = month.days?.[0] ? new Date(`${month.days[0].date}T12:00:00`) : new Date();
  const leadingBlanks = Array.from({ length: firstDay.getDay() });

  useEffect(() => {
    const nextMonth = calendar.months[monthIndex] || calendar.months[0];
    const priorityDay = nextMonth.days.find((day) => day.type === "Game")
      || nextMonth.days.find((day) => day.type === "Lift")
      || nextMonth.days[0];
    setSelectedDate(priorityDay?.date || "");
  }, [calendar, monthIndex]);

  const selectedDay = month.days.find((day) => day.date === selectedDate) || month.days[0];

  return (
    <section className="program-calendar">
      <div className="calendar-header">
        <div>
          <p className="eyebrow">Monthly review</p>
          <h2>{month.label}</h2>
          <span>{month.theme}</span>
        </div>
        <div className="month-tabs" role="tablist" aria-label="Program months">
          {calendar.months.map((item, index) => (
            <button
              className={index === monthIndex ? "active" : ""}
              type="button"
              key={item.label}
              onClick={() => setMonthIndex(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <span className="weekday" key={day}>{day}</span>
        ))}
        {leadingBlanks.map((_blank, index) => <span className="calendar-blank" key={`blank-${index}`} />)}
        {month.days.map((day) => (
          <button
            className={`calendar-day day-${day.type.toLowerCase()} ${day.date === selectedDate ? "selected" : ""}`}
            type="button"
            key={day.date}
            onClick={() => setSelectedDate(day.date)}
          >
            <span>{day.dayNumber}</span>
            <strong>{dayTypeLabels[day.type] || day.type}</strong>
            <small>{day.protein}P</small>
          </button>
        ))}
      </div>

      {selectedDay ? <DailyCard day={selectedDay} review={month.review} /> : null}
    </section>
  );
}

function DailyCard({ day, review }) {
  return (
    <article className="daily-card">
      <div className="daily-header">
        <div>
          <p className="eyebrow">{day.dayName} {day.date}</p>
          <h3>{day.type}: {day.focus}</h3>
        </div>
        <Badge tone={day.type === "Recovery" ? "neutral" : "good"} icon={<CalendarClock size={16} />}>
          {day.sleepWindow}
        </Badge>
      </div>

      <div className="daily-macros">
        <Metric label="Calories" value={day.calories} icon={<Flame size={18} />} />
        <Metric label="Protein" value={`${day.protein} g`} icon={<Utensils size={18} />} />
        <Metric label="Carbs" value={`${day.carbs} g`} icon={<Target size={18} />} />
        <Metric label="Fats" value={`${day.fats} g`} icon={<HeartPulse size={18} />} />
        <Metric label="Fluids" value={`${day.hydrationOz} oz`} icon={<Waves size={18} />} />
      </div>

      <ul className="habit-list">
        {day.habits.map((habit, index) => (
          <li key={`${day.date}-${index}`}>
            <CheckCircle2 size={17} />
            {habit}
          </li>
        ))}
      </ul>

      <p className="month-review">{review}</p>
    </article>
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
        <div className="nav-actions">
          <Link className="nav-link" to="/athletes">Athletes</Link>
          <Link className="nav-link primary-nav-link" to="/signup">New plan</Link>
        </div>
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
                <h2>{item.request?.athleteName || "Athlete"} - {item.request?.sport} {item.request?.position}</h2>
              </div>
              <Badge tone={item.aiMode === "OCI Generative AI" ? "good" : "warn"} icon={<Sparkles size={16} />}>
                {item.aiMode}
              </Badge>
            </div>
            <div className="audit-grid">
              <p><strong>Goal</strong><span>{item.request?.primaryGoal || item.request?.goal}</span></p>
              <p><strong>Event</strong><span>{item.request?.eventType} at {item.request?.eventDateTime}</span></p>
              <p><strong>Readiness</strong><span>{item.plan?.readinessScore}/100</span></p>
              <p><strong>Program</strong><span>{item.plan?.programOverview || item.plan?.summary}</span></p>
            </div>
            <Link className="nav-link audit-plan-link" to={`/plans/${item.id}`}>Open plan</Link>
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

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage status={status} />} />
        <Route path="/signup" element={<HomePage status={status} setStatus={setStatus} />} />
        <Route path="/athletes" element={<AthletesPage status={status} setStatus={setStatus} />} />
        <Route path="/plans/:auditId" element={<PlanPage status={status} setStatus={setStatus} />} />
        <Route path="/audit" element={<AuditPage status={status} />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<App />);
