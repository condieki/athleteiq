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
import athleteIqLogo from "./assets/athleteiq-logo.png";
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

const athleteStories = [
  {
    name: "Chris M.",
    role: "Varsity basketball athlete",
    quote: "AthleteIQ helps me understand when I'm ready to push and when I should focus on recovery. It makes training feel organized instead of overwhelming.",
    position: "left center"
  },
  {
    name: "Chad M.",
    role: "Student baseball athlete",
    quote: "The nutrition reminders and calendar view keep practice, meals, and recovery in one place. I can see what I need to do before game time.",
    position: "center center"
  },
  {
    name: "Coach Hura",
    role: "Youth football program",
    quote: "AthleteIQ gives our team a simple way to talk about readiness without making it complicated. The scores help start better conversations.",
    position: "right center"
  }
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
    <>
      <header className="site-header">
        <nav className="site-nav page-shell" aria-label="Primary navigation">
          <Link className="brand-link" to="/" aria-label="AthleteIQ home">
            <img src={athleteIqLogo} alt="AthleteIQ" />
          </Link>
          <div className="nav-links">
            <a href="#dashboard">Dashboard</a>
            <a href="#nutrition">Nutrition</a>
            <a href="#wearables">Wearables</a>
            <a href="#calendar">Calendar</a>
            <a href="#wellness">Wellness</a>
          </div>
          <div className="nav-actions">
            <Link className="nav-link" to="/athletes">Athletes</Link>
            <button className="primary-button compact-button" type="button" onClick={onStart}>Start</button>
          </div>
        </nav>
      </header>

      <main className="landing-page">
        <section id="top" className="landing-hero page-shell">
          <div className="hero-copy">
            <p className="eyebrow">Student athlete intelligence</p>
            <h1>Fuel smarter. Recover better. Compete ready.</h1>
            <p className="hero-text">
              AthleteIQ connects nutrition, wellness check-ins, wearable readiness signals, and calendar planning
              in one youth-safe dashboard.
            </p>
            <div className="hero-actions">
              <a className="primary-button compact-button" href="#dashboard">Explore dashboard</a>
              <button className="secondary-button compact-button" type="button" onClick={onStart}>Plan today&apos;s fuel</button>
            </div>
            <p className="trust-note">Built for positive coaching, privacy-aware youth experiences, and non-medical wellness guidance.</p>
            <div className="athlete-stories" aria-label="Athlete stories">
              {athleteStories.map((story) => (
                <figure className="athlete-story-card" key={story.name}>
                  <span
                    className="story-avatar"
                    style={{ backgroundImage: `url(${happyAthletes})`, backgroundPosition: story.position }}
                    aria-hidden="true"
                  />
                  <blockquote>{story.quote}</blockquote>
                  <figcaption>
                    <strong>{story.name}</strong>
                    <small>{story.role}</small>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          <aside className="hero-card" aria-label="Today readiness summary">
            <div className="card-header">
              <div>
                <p className="eyebrow">Today</p>
                <h2>Ready to train</h2>
              </div>
              <span className="status-pill good">Balanced</span>
            </div>
            <div className="score-wrap">
              <ScoreRing score={82} size="normal" />
              <div>
                <h3>Readiness score</h3>
                <p>Sleep, recovery, soreness, and recent activity look solid.</p>
              </div>
            </div>
            <div className="metric-grid compact">
              <div><span className="metric-value">8h 12m</span><span className="metric-label">Sleep</span></div>
              <div><span className="metric-value">64</span><span className="metric-label">Resting HR</span></div>
              <div><span className="metric-value">Low</span><span className="metric-label">Soreness</span></div>
            </div>
          </aside>
        </section>

        <section id="dashboard" className="landing-section page-shell">
          <div className="section-heading">
            <p className="eyebrow">Athlete dashboard</p>
            <h2>One view for readiness, fuel, school, and sport.</h2>
            <p>Use saved plans as the base, then track daily readiness, fueling gaps, recovery, and check-ins.</p>
          </div>

          <div className="dashboard-grid">
            <article className="panel readiness-panel">
              <div className="card-header">
                <div><p className="eyebrow">Readiness</p><h3>Daily score</h3></div>
                <span className="status-pill good">82 / 100</span>
              </div>
              <div className="large-score">
                <ScoreRing score={82} size="large" />
                <ul className="insight-list">
                  <li><strong>Sleep:</strong> Above weekly average.</li>
                  <li><strong>Hydration:</strong> Needs attention before practice.</li>
                  <li><strong>Load:</strong> Moderate after yesterday&apos;s training.</li>
                </ul>
              </div>
              <div className="factor-grid">
                <FactorCard label="Sleep" value="8h 12m" note="Above weekly average" />
                <FactorCard label="Hydration" value="45%" note="Refill before practice" watch />
                <FactorCard label="Training load" value="Moderate" note="Good for skill session" />
                <FactorCard label="Soreness" value="3 / 10" note="Low lower-body fatigue" />
              </div>
            </article>

            <article className="panel">
              <div className="card-header"><div><p className="eyebrow">Next up</p><h3>Today&apos;s schedule</h3></div></div>
              <TimelinePreview />
            </article>

            <article className="panel">
              <div className="card-header">
                <div><p className="eyebrow">Fuel goal</p><h3>Nutrition tracker</h3></div>
                <span className="status-pill warning">2 gaps</span>
              </div>
              <div className="progress-stack">
                <ProgressLine label="Protein" value={68} note="Add Greek yogurt or eggs" />
                <ProgressLine label="Carbs" value={54} note="Pre-practice snack recommended" />
                <ProgressLine label="Hydration" value={45} note="Two bottles before training" />
              </div>
            </article>
          </div>
        </section>

        <section id="nutrition" className="landing-section section-alt">
          <div className="page-shell split-section">
            <div>
              <p className="eyebrow">Nutrition planning</p>
              <h2>Simple fuel plans for training, game day, and recovery.</h2>
              <p>Generated plans already produce macros and daily fueling targets; the next layer tracks real intake against those targets.</p>
            </div>
            <div className="nutrition-cards">
              <MiniCard icon={<Utensils size={22} />} title="Pre-school breakfast" text="Carbs, protein, and fluids to start the day steady." />
              <MiniCard icon={<Flame size={22} />} title="Pre-practice snack" text="Quick fuel 60-90 minutes before training." />
              <MiniCard icon={<Moon size={22} />} title="Recovery dinner" text="Balanced plate after sport, school, and homework." />
            </div>
          </div>
        </section>

        <section id="wearables" className="landing-section page-shell">
          <div className="section-heading">
            <p className="eyebrow">Wearable insights</p>
            <h2>Turn raw device data into athlete-friendly signals.</h2>
          </div>
          <div className="metric-grid">
            <MetricCard value="8h 12m" label="Sleep duration" text="Target range met" />
            <MetricCard value="41 ms" label="HRV trend" text="Slightly above baseline" />
            <MetricCard value="10.2k" label="Daily steps" text="Moderate daily load" />
            <MetricCard value="74%" label="Recovery" text="Keep hydration steady" />
          </div>
        </section>

        <section id="calendar" className="landing-section section-alt">
          <div className="page-shell calendar-layout">
            <div>
              <p className="eyebrow">Calendar integration</p>
              <h2>Coordinate school, practice, games, meals, and recovery.</h2>
              <p>Designed for Google Calendar, Outlook, TeamSnap, SportsEngine, or a custom team calendar API.</p>
              <div className="integration-list">
                <span>Google Calendar</span><span>Outlook</span><span>Team schedule</span><span>Meal reminders</span>
              </div>
            </div>
            <article className="calendar-card">
              <div className="calendar-head">
                <span>Thursday</span>
                <Badge tone="good" icon={<CalendarClock size={15} />}>Plan day</Badge>
              </div>
              <TimelinePreview />
            </article>
          </div>
        </section>

        <section id="wellness" className="landing-section page-shell">
          <div className="wellness-banner">
            <div>
              <p className="eyebrow">Youth-safe wellness</p>
              <h2>Support the athlete, not just the numbers.</h2>
              <p>Use scores as conversation starters. For minors, include guardian consent, coach role permissions, privacy controls, and escalation paths.</p>
            </div>
            <button className="secondary-button compact-button" type="button" onClick={onStart}>Customize plan</button>
          </div>
        </section>

        <section id="demo" className="landing-section page-shell">
          <div className="section-heading">
            <p className="eyebrow">Starter components</p>
            <h2>Built for Codex iteration</h2>
          </div>
          <div className="component-grid">
            <MiniCard icon={<ShieldAlert size={22} />} title="Role-aware privacy" text="Starter copy for athletes, guardians, coaches, and admins." />
            <MiniCard icon={<Activity size={22} />} title="Readiness scoring" text="Score rings and wellness factor cards now live in plan pages." />
            <MiniCard icon={<Dumbbell size={22} />} title="Training context" text="Calendar blocks for practice, games, school, and recovery." />
            <MiniCard icon={<Sparkles size={22} />} title="Wearable-ready UI" text="Mock metrics structured for API replacement." />
          </div>
        </section>

        <footer className="site-footer">
          <div className="page-shell footer-grid">
            <div>
              <img className="footer-logo" src={athleteIqLogo} alt="AthleteIQ" />
              <p>Demo template only. Wellness and nutrition content should be reviewed by qualified professionals before production use.</p>
            </div>
            <div className="footer-links">
              <a href="#privacy">Privacy</a>
              <a href="#consent">Guardian consent</a>
              <a href="#support">Support</a>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}

function ScoreRing({ score, size = "normal" }) {
  return (
    <div
      className={`score-ring ${size === "large" ? "score-ring-large" : ""}`}
      style={{ "--score": score }}
    >
      <span>{score}</span>
    </div>
  );
}

function FactorCard({ label, note, value, watch = false }) {
  return (
    <div className="factor-card">
      <span className={`dot ${watch ? "watch" : ""}`} />
      <strong>{label}</strong>
      <span>{value}</span>
      <p>{note}</p>
    </div>
  );
}

function TimelinePreview() {
  return (
    <div className="timeline">
      <div className="timeline-item"><span>7:30 AM</span><div><strong>Fuel breakfast</strong><p>Oats, eggs, berries, water</p></div></div>
      <div className="timeline-item"><span>3:45 PM</span><div><strong>Practice</strong><p>Field session - bring electrolyte bottle</p></div></div>
      <div className="timeline-item"><span>8:30 PM</span><div><strong>Recovery routine</strong><p>Stretching, snack, sleep wind-down</p></div></div>
    </div>
  );
}

function ProgressLine({ label, note, value }) {
  return (
    <label>
      <span>{label}</span>
      <span>{value}%</span>
      <progress value={value} max="100" />
      <small>{note}</small>
    </label>
  );
}

function MiniCard({ icon, text, title }) {
  return (
    <article className="mini-card">
      <span className="mini-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

function MetricCard({ label, text, value }) {
  return (
    <article className="metric-card">
      <span className="metric-value">{value}</span>
      <span className="metric-label">{label}</span>
      <p>{text}</p>
    </article>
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

      <section className="result-panel plan-result-panel">
        <PlanExperience plan={plan} request={form} auditId={item.id} />
      </section>

      <section className="athlete-profile-strip">
        <p><strong>Sport</strong><span>{form.sport} {form.position}</span></p>
        <p><strong>Goal</strong><span>{form.primaryGoal || form.goal}</span></p>
        <p><strong>Program</strong><span>{form.planLengthMonths || plan.programCalendar?.durationMonths || "--"} months from {form.programStartDate || plan.programCalendar?.startDate || "--"}</span></p>
        <p><strong>Event</strong><span>{form.eventType || "--"} {form.eventDateTime ? `at ${form.eventDateTime}` : ""}</span></p>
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

function PlanExperience({ plan, request = {}, auditId }) {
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
      <TodayDashboard auditId={auditId} calendar={calendar} plan={plan} request={request} />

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

function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function readStoredJson(storageKey, fallback) {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function buildWearableSignals(plan, calendar, day) {
  const score = Number(plan.readinessScore) || 82;
  const targetHours = Number(calendar.sleepSchedule?.targetHours) || 8.2;
  const soreness = score >= 88 ? 2 : score >= 78 ? 4 : 6;
  const loadByType = {
    Game: "High",
    Compete: "High",
    Lift: "Moderate",
    Skill: "Moderate",
    Prep: "Light",
    Recovery: "Low"
  };

  return {
    sleep: `${Math.floor(targetHours)}h ${Math.round((targetHours % 1) * 60)}m`,
    restingHeartRate: clampNumber(82 - Math.round(score / 3), 48, 72),
    hrv: clampNumber(24 + Math.round(score * 0.48), 34, 82),
    recovery: clampNumber(score - 8, 55, 96),
    steps: day?.type === "Recovery" ? "6.8k" : day?.type === "Game" ? "11.4k" : "9.2k",
    soreness,
    trainingLoad: loadByType[day?.type] || "Moderate",
    hydrationProgress: clampNumber(Math.round((day?.hydrationOz || calendar.macroTargets?.hydrationOz || 90) / 1.55), 45, 96)
  };
}

function getTodayIsoDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatItineraryDate(dateString) {
  if (!dateString) {
    return "today";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "long",
    day: "numeric"
  }).format(new Date(`${dateString}T12:00:00`));
}

function findDashboardDay(calendar) {
  const days = (calendar.months || []).flatMap((month) => month.days || []);
  const today = getTodayIsoDate();
  return days.find((day) => day.date === today)
    || days.find((day) => day.date > today)
    || days[0];
}

function buildItineraryTasks(day, calendar) {
  const proteinTarget = day?.protein || calendar.macroTargets?.protein || 110;
  const carbTarget = day?.carbs || calendar.macroTargets?.carbs || 280;
  const hydrationTarget = day?.hydrationOz || calendar.macroTargets?.hydrationOz || 80;
  const caloriesTarget = day?.calories || calendar.macroTargets?.calories || 2800;
  const windDown = calendar.sleepSchedule?.windDown || "9:30 PM";
  const sleepWindow = calendar.sleepSchedule?.window || "your target sleep window";

  return [
    {
      id: "eggs",
      time: "Breakfast",
      title: "Eat 6 eggs",
      detail: `Adds about 36g protein toward today's ${proteinTarget}g target.`
    },
    {
      id: "hydration",
      time: "Before lunch",
      title: "Drink 24 oz water",
      detail: `Stay ahead of the ${hydrationTarget} oz hydration target.`
    },
    {
      id: "carbs",
      time: "Lunch",
      title: `Get carbs to ${Math.round(carbTarget * 0.55)}g by lunch`,
      detail: `Keep energy steady for a ${caloriesTarget} calorie day.`
    },
    {
      id: "training",
      time: day?.type || "Training",
      title: `Complete the ${day?.type || "training"} block`,
      detail: day?.focus || "Follow the generated training focus for today."
    },
    {
      id: "wind-down",
      time: "Evening",
      title: `Start wind-down at ${windDown}`,
      detail: `Protect sleep: ${sleepWindow}.`
    }
  ];
}

function TodayDashboard({ auditId, calendar, plan, request }) {
  const selectedDay = findDashboardDay(calendar);
  const signals = buildWearableSignals(plan, calendar, selectedDay);
  const nutritionKey = `athleteiq:nutrition:${auditId}`;
  const checkinKey = `athleteiq:wellness:${auditId}`;
  const itineraryKey = `athleteiq:playbook:${auditId}:${selectedDay?.date || getTodayIsoDate()}`;
  const itineraryTasks = buildItineraryTasks(selectedDay, calendar);
  const [nutrition, setNutrition] = useState(() => readStoredJson(nutritionKey, {
    protein: 68,
    carbs: selectedDay?.type === "Game" ? 72 : 54,
    hydration: signals.hydrationProgress
  }));
  const [checkin, setCheckin] = useState(() => readStoredJson(checkinKey, {
    mood: "Positive",
    soreness: String(signals.soreness),
    notes: ""
  }));
  const [completedTasks, setCompletedTasks] = useState(() => readStoredJson(itineraryKey, {}));
  const [dashboardView, setDashboardView] = useState("today");
  const completedCount = itineraryTasks.filter((task) => completedTasks[task.id]).length;
  const completionPercent = Math.round((completedCount / itineraryTasks.length) * 100);

  useEffect(() => {
    setCompletedTasks(readStoredJson(itineraryKey, {}));
  }, [itineraryKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(nutritionKey, JSON.stringify(nutrition));
    } catch {
      // Local demo persistence only.
    }
  }, [nutrition, nutritionKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(checkinKey, JSON.stringify(checkin));
    } catch {
      // Local demo persistence only.
    }
  }, [checkin, checkinKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(itineraryKey, JSON.stringify(completedTasks));
    } catch {
      // Local demo persistence only.
    }
  }, [completedTasks, itineraryKey]);

  function updateNutrition(name, value) {
    setNutrition((current) => ({ ...current, [name]: Number(value) }));
  }

  function updateCheckin(name, value) {
    setCheckin((current) => ({ ...current, [name]: value }));
  }

  function toggleTask(taskId) {
    setCompletedTasks((current) => ({
      ...current,
      [taskId]: !current[taskId]
    }));
  }

  return (
    <section className="daily-dashboard" aria-label="Daily playbook dashboard">
      <div className="section-heading compact-heading dashboard-heading">
        <div>
          <p className="eyebrow">Daily playbook</p>
          <h2>Today is {formatItineraryDate(selectedDay?.date)}. Complete these things.</h2>
        </div>
        <div className="dashboard-mode-toggle" role="tablist" aria-label="Plan dashboard view">
          <button
            className={dashboardView === "today" ? "active" : ""}
            type="button"
            onClick={() => setDashboardView("today")}
          >
            Today
          </button>
          <button
            className={dashboardView === "month" ? "active" : ""}
            type="button"
            onClick={() => setDashboardView("month")}
          >
            Month
          </button>
        </div>
      </div>

      {dashboardView === "today" ? (
        <>
          <div className="today-itinerary-layout">
            <article className="panel itinerary-panel">
              <div className="itinerary-hero">
                <div>
                  <p className="eyebrow">{request.athleteName || "Athlete"} plan</p>
                  <h3>My Playbook</h3>
                  <p>
                    Check off the concrete work for {selectedDay?.dayName || "today"}:
                    fuel, hydration, training, and recovery.
                  </p>
                </div>
                <div className="itinerary-score">
                  <strong>{completedCount}/{itineraryTasks.length}</strong>
                  <span>complete</span>
                </div>
              </div>

              <div className="itinerary-progress" aria-label={`${completionPercent}% complete`}>
                <span style={{ width: `${completionPercent}%` }} />
              </div>

              <div className="itinerary-list">
                {itineraryTasks.map((task) => {
                  const isComplete = Boolean(completedTasks[task.id]);
                  return (
                    <button
                      className={`itinerary-task ${isComplete ? "complete" : ""}`}
                      key={task.id}
                      onClick={() => toggleTask(task.id)}
                      type="button"
                    >
                      <span className="task-check" aria-hidden="true">
                        {isComplete ? <CheckCircle2 size={22} /> : null}
                      </span>
                      <span className="task-copy">
                        <strong>{task.title}</strong>
                        <small>{task.detail}</small>
                      </span>
                      <span className="task-time">{task.time}</span>
                    </button>
                  );
                })}
              </div>
            </article>

            <aside className="right-rail" aria-label="Today right rail">
              <article className="panel rail-readiness">
                <div className="card-header">
                  <div><p className="eyebrow">Readiness</p><h3>{plan.readinessScore} / 100</h3></div>
                  <ScoreRing score={plan.readinessScore || 82} />
                </div>
                <ul className="insight-list">
                  <li><strong>Sleep:</strong> {signals.sleep} target window.</li>
                  <li><strong>Hydration:</strong> {signals.hydrationProgress}% toward daily fluids.</li>
                  <li><strong>Load:</strong> {signals.trainingLoad} day.</li>
                </ul>
              </article>

              <article className="panel">
                <div className="card-header"><div><p className="eyebrow">Next up</p><h3>{selectedDay?.dayName} schedule</h3></div></div>
                <div className="timeline">
                  <div className="timeline-item"><span>Morning</span><div><strong>Fuel breakfast</strong><p>{selectedDay?.calories || calendar.macroTargets?.calories} calorie target day starts with carbs, protein, and fluids.</p></div></div>
                  <div className="timeline-item"><span>Training</span><div><strong>{selectedDay?.type || "Skill"} block</strong><p>{selectedDay?.focus || "Follow the generated training focus."}</p></div></div>
                  <div className="timeline-item"><span>Evening</span><div><strong>Recovery routine</strong><p>Wind down near {calendar.sleepSchedule?.windDown || "bedtime"} and protect {calendar.sleepSchedule?.window || "sleep"}.</p></div></div>
                </div>
              </article>

              <article className="panel rail-targets">
                <p className="eyebrow">Daily targets</p>
                <div className="rail-target-grid">
                  <Metric label="Protein" value={`${selectedDay?.protein || calendar.macroTargets?.protein} g`} icon={<Utensils size={17} />} />
                  <Metric label="Fluids" value={`${selectedDay?.hydrationOz || calendar.macroTargets?.hydrationOz} oz`} icon={<Waves size={17} />} />
                </div>
              </article>
            </aside>
          </div>

          <div className="plan-support-grid">
            <article className="panel">
              <div className="card-header">
                <div><p className="eyebrow">Fuel goal</p><h3>Nutrition tracker</h3></div>
                <span className="status-pill warning">{Object.values(nutrition).filter((value) => value < 75).length} gaps</span>
              </div>
              <div className="progress-stack">
                {[
                  ["protein", "Protein", `${selectedDay?.protein || calendar.macroTargets?.protein} g target`],
                  ["carbs", "Carbs", `${selectedDay?.carbs || calendar.macroTargets?.carbs} g target`],
                  ["hydration", "Hydration", `${selectedDay?.hydrationOz || calendar.macroTargets?.hydrationOz} oz target`]
                ].map(([key, label, note]) => (
                  <label key={key}>
                    <span>{label}</span>
                    <span>{nutrition[key]}%</span>
                    <input
                      aria-label={`${label} progress`}
                      max="100"
                      min="0"
                      onChange={(event) => updateNutrition(key, event.target.value)}
                      type="range"
                      value={nutrition[key]}
                    />
                    <small>{note}</small>
                  </label>
                ))}
              </div>
            </article>

            <article className="panel">
              <div className="card-header"><div><p className="eyebrow">Wellness</p><h3>Check-in</h3></div></div>
              <form className="checkin-form">
                <label>Mood
                  <select value={checkin.mood} onChange={(event) => updateCheckin("mood", event.target.value)}>
                    <option>Positive</option>
                    <option>Neutral</option>
                    <option>Stressed</option>
                  </select>
                </label>
                <label>Soreness
                  <input
                    max="10"
                    min="0"
                    onChange={(event) => updateCheckin("soreness", event.target.value)}
                    type="range"
                    value={checkin.soreness}
                  />
                </label>
                <label>Notes
                  <textarea
                    onChange={(event) => updateCheckin("notes", event.target.value)}
                    placeholder="Anything coaches or guardians should know?"
                    rows="3"
                    value={checkin.notes}
                  />
                </label>
              </form>
            </article>

            <article className="panel wearable-panel">
              <div className="card-header"><div><p className="eyebrow">Wearable insights</p><h3>Simulated device signals</h3></div></div>
              <div className="metric-grid compact">
                <div><span className="metric-value">{signals.hrv} ms</span><span className="metric-label">HRV trend</span></div>
                <div><span className="metric-value">{signals.restingHeartRate}</span><span className="metric-label">Resting HR</span></div>
                <div><span className="metric-value">{signals.steps}</span><span className="metric-label">Steps</span></div>
              </div>
            </article>
          </div>
        </>
      ) : (
        <div className="monthly-dashboard-grid">
          <HabitTracker auditId={auditId} calendar={calendar} />
          <ProgramCalendar calendar={calendar} />
        </div>
      )}
    </section>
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
    const today = getTodayIsoDate();
    const priorityDay = nextMonth.days.find((day) => day.date === today)
      || nextMonth.days.find((day) => day.type === "Game")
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

      <div className="calendar-body">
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
      </div>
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
