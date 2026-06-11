export const SPORTS_POSITIONS = {
  Football: ["QB", "RB", "WR", "TE", "OL", "DL", "LB", "CB/S", "K/P"],
  Basketball: ["Guard", "Wing", "Forward", "Center"],
  Soccer: ["Goalkeeper", "Defender", "Midfielder", "Forward"],
  "Baseball/Softball": ["Pitcher", "Catcher", "Infielder", "Outfielder"],
  Volleyball: ["Setter", "Libero", "Outside", "Middle", "Opposite"],
  Track: ["Sprinter", "Distance", "Jumper", "Thrower"],
  Wrestling: ["Lightweight", "Middleweight", "Heavyweight"],
  Cheer: ["Base", "Flyer", "Back spot", "Tumbler"]
};

const intensityAdjustments = {
  Light: { hydration: "16-20 oz water 2-3 hours before start time, then small sips every 15-20 minutes.", scoreDelta: 4, calorieDelta: -100 },
  Moderate: { hydration: "20-24 oz water 2-3 hours before start time, then 4-6 oz every 15 minutes during warmups and breaks.", scoreDelta: 0, calorieDelta: 0 },
  High: { hydration: "24-32 oz fluid over the 3 hours before start time, plus electrolytes if sweating heavily or competing longer than 60 minutes.", scoreDelta: -3, calorieDelta: 225 },
  "Tournament/Multiple events": { hydration: "Start with 24-32 oz fluid before the first event, then alternate water and electrolyte drinks between rounds or games.", scoreDelta: -5, calorieDelta: 350 }
};

const goalPresets = {
  "Bulk up": {
    label: "Lean mass build",
    caloriesPerPound: 18,
    proteinPerPound: 0.9,
    carbsPerPound: 2.35,
    fatsPerPound: 0.45,
    calorieDelta: 350,
    theme: ["Base calories", "Progressive strength", "Recovery surplus"]
  },
  "Get faster": {
    label: "Speed engine",
    caloriesPerPound: 16,
    proteinPerPound: 0.82,
    carbsPerPound: 2.25,
    fatsPerPound: 0.38,
    calorieDelta: 125,
    theme: ["Acceleration", "Elastic strength", "Fast recovery"]
  },
  "Build endurance": {
    label: "Stamina build",
    caloriesPerPound: 17,
    proteinPerPound: 0.78,
    carbsPerPound: 2.55,
    fatsPerPound: 0.36,
    calorieDelta: 175,
    theme: ["Aerobic base", "Fuel timing", "Sleep consistency"]
  },
  "Game day ready": {
    label: "Performance polish",
    caloriesPerPound: 16,
    proteinPerPound: 0.8,
    carbsPerPound: 2.15,
    fatsPerPound: 0.38,
    calorieDelta: 0,
    theme: ["Readiness", "Sharp skills", "Calm logistics"]
  },
  "Return safely": {
    label: "Controlled return",
    caloriesPerPound: 15,
    proteinPerPound: 0.85,
    carbsPerPound: 1.85,
    fatsPerPound: 0.4,
    calorieDelta: 0,
    theme: ["Pain-free rhythm", "Technique quality", "Trainer check-ins"]
  }
};

const positionTips = {
  QB: "Take five minutes for quick-read footwork: one-step, three-step, reset, and throw mechanics at 70% speed.",
  RB: "Prioritize ball-security bursts: short acceleration reps with a tight high-and-tight carry through contact angles.",
  WR: "Run release footwork and top-of-route deceleration drills so timing feels sharp without adding fatigue.",
  TE: "Blend hand-placement blocking reps with three controlled route stems to prepare for both contact and space.",
  OL: "Use stance-start-anchor reps and hip mobility so first contact is powerful without overloading the legs.",
  DL: "Rehearse first-step get-off, hand swipe, and controlled pursuit angles for three short rounds.",
  LB: "Use read-step shuffle, downhill fit, and open-hip drop reps to prime reaction without heavy volume.",
  "CB/S": "Prime backpedal, break, and high-point tracking with short, crisp reps and full recovery.",
  "K/P": "Build up gradually: dry swings, 50% contact, 75% contact, then a small number of full-speed kicks.",
  Guard: "Work change-of-pace ball handling, two-foot stops, and first-pass reads before shooting volume.",
  Wing: "Mix catch-and-shoot footwork with defensive slide-to-sprint transitions.",
  Forward: "Prime short-roll reads, box-out contact positioning, and controlled finishing footwork.",
  Center: "Prepare with hip mobility, rim-run strides, and low-post seal footwork at moderate intensity.",
  Goalkeeper: "Use hand-eye reactions, collapse dives at controlled speed, and distribution touch before full shots.",
  Defender: "Rehearse scanning, drop-step recovery, and first-pass touch out of pressure.",
  Midfielder: "Use rondo-style first-touch patterns and short acceleration/deceleration runs.",
  Pitcher: "Follow a gradual throwing ramp and stop if command drops, pain appears, or mechanics change.",
  Catcher: "Prime hips and ankles, then rehearse receives, blocks, and quick exchange footwork.",
  Infielder: "Take short-hop rhythm reps and first-step reads before longer throws.",
  Outfielder: "Use drop-step routes, crow-hop rhythm, and a progressive throwing build.",
  Setter: "Warm hands and footwork with repeatable target setting from balanced body positions.",
  Libero: "Prioritize platform angle, short reaction digs, and serve-receive footwork.",
  Outside: "Blend approach rhythm, controlled swings, and transition footwork.",
  Middle: "Prime quick first steps, blocking hands, and short approach timing.",
  Opposite: "Use right-side approach timing, block-to-attack transitions, and controlled swings.",
  Sprinter: "Keep starts low-volume: wall drives, two build-ups, and one sharp acceleration before competing.",
  Distance: "Use an easy jog, drills, strides, and avoid turning warmup into a workout.",
  Jumper: "Prime runway rhythm, penultimate mechanics, and a few submaximal takeoffs.",
  Thrower: "Use mobility, release-position drills, and a few progressive throws before full effort.",
  Lightweight: "Avoid aggressive restriction on event day; focus on light, familiar carbs and steady fluids.",
  Middleweight: "Prime hand-fighting, stance motion, and two short shots with full recovery.",
  Heavyweight: "Warm hips, neck, and hand-fighting positions while keeping the heart rate controlled.",
  Base: "Prime leg drive, bracing, and grip timing with controlled stunt progressions.",
  Flyer: "Use ankle, hip, and core activation, then rehearse body lines before full stunt volume.",
  "Back spot": "Rehearse timing, grip, and catch positions with calm, repeatable cues.",
  Tumbler: "Build from shapes and landings to connected passes only after joints feel warm."
};

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dayNameToIndex = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6
};

function normalized(value) {
  return String(value || "").trim();
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function roundTo(value, increment) {
  return Math.round(value / increment) * increment;
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sameDate(a, b) {
  return a && b && toDateKey(a) === toDateKey(b);
}

function parseWeightPounds(value) {
  const raw = normalized(value).toLowerCase();
  const number = Number(raw.match(/\d+(\.\d+)?/)?.[0]);
  if (!Number.isFinite(number) || number <= 0) return 165;
  return raw.includes("kg") ? number * 2.20462 : number;
}

function parseDurationMonths(value) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number)) return 3;
  return clamp(number, 1, 4);
}

function parseDate(value) {
  const dateOnly = normalized(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  }

  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed);
}

function parseTrainingDays(value, intensity) {
  if (Array.isArray(value)) {
    const days = value.map((day) => dayNameToIndex[normalized(day).toLowerCase()]).filter((day) => day !== undefined);
    if (days.length > 0) return days;
  }

  const text = normalized(value);
  if (text) {
    const days = text.split(/[,\s/]+/).map((day) => dayNameToIndex[day.toLowerCase()]).filter((day) => day !== undefined);
    if (days.length > 0) return [...new Set(days)];
  }

  return intensity === "High" || intensity === "Tournament/Multiple events" ? [1, 2, 4, 6] : [1, 3, 5];
}

function formatClock(value) {
  const [hourText = "0", minuteText = "0"] = normalized(value).split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return value;
  const suffix = hour >= 12 ? "PM" : "AM";
  const twelveHour = hour % 12 || 12;
  return `${twelveHour}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function minutesFromTime(value) {
  const [hourText = "0", minuteText = "0"] = normalized(value).split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  return hour * 60 + minute;
}

function buildSleepSchedule(input) {
  const bedtime = normalized(input.bedTime) || "22:15";
  const wakeTime = normalized(input.wakeTime) || "07:00";
  const bedMinutes = minutesFromTime(bedtime);
  const wakeMinutes = minutesFromTime(wakeTime);
  let targetHours = 9;

  if (bedMinutes !== null && wakeMinutes !== null) {
    const minutes = wakeMinutes >= bedMinutes ? wakeMinutes - bedMinutes : wakeMinutes + 1440 - bedMinutes;
    targetHours = Math.round((minutes / 60) * 10) / 10;
  }

  return {
    bedtime,
    wakeTime,
    window: `${formatClock(bedtime)} - ${formatClock(wakeTime)}`,
    targetHours,
    windDown: formatClock(shiftTime(bedtime, -45))
  };
}

function shiftTime(value, deltaMinutes) {
  const minutes = minutesFromTime(value);
  if (minutes === null) return value;
  const shifted = (minutes + deltaMinutes + 1440) % 1440;
  return `${String(Math.floor(shifted / 60)).padStart(2, "0")}:${String(shifted % 60).padStart(2, "0")}`;
}

function restrictionNote(restriction) {
  if (!restriction || restriction.toLowerCase() === "none") {
    return "Use familiar foods that have worked during practice days.";
  }
  return `Respect ${restriction}; choose familiar substitutes that provide carbohydrates, protein, and fluids without trying new foods on game day.`;
}

function selectedGoal(input) {
  const goal = normalized(input.primaryGoal) || "Game day ready";
  return goalPresets[goal] ? goal : "Game day ready";
}

function calculateMacroTargets(input) {
  const weight = parseWeightPounds(input.weight);
  const goal = selectedGoal(input);
  const preset = goalPresets[goal];
  const intensity = intensityAdjustments[input.trainingIntensity] || intensityAdjustments.Moderate;
  const calories = clamp(roundTo(weight * preset.caloriesPerPound + preset.calorieDelta + intensity.calorieDelta, 25), 1800, 4800);
  const protein = clamp(roundTo(weight * preset.proteinPerPound, 5), 90, 240);
  const carbs = clamp(roundTo(weight * preset.carbsPerPound + intensity.calorieDelta / 8, 5), 150, 700);
  const fats = clamp(roundTo(weight * preset.fatsPerPound, 5), 45, 170);
  const hydrationOz = clamp(roundTo(weight * 0.58, 5), 60, 150);

  return {
    goal,
    label: preset.label,
    calories,
    protein,
    carbs,
    fats,
    hydrationOz,
    mealsPerDay: Number.parseInt(input.mealsPerDay, 10) || 4
  };
}

function estimateReadinessScore(input) {
  let score = 82;
  const intensity = intensityAdjustments[input.trainingIntensity]?.scoreDelta ?? 0;
  score += intensity;

  if (normalized(input.goal).length >= 20) score += 4;
  if (normalized(input.availableEquipment).length >= 8) score += 2;
  if (normalized(input.injuryConcern) && normalized(input.injuryConcern).toLowerCase() !== "none") score -= 10;
  if (normalized(input.primaryGoal)) score += 3;

  const eventTime = Date.parse(input.eventDateTime);
  if (!Number.isNaN(eventTime)) {
    const hoursUntil = (eventTime - Date.now()) / 36e5;
    if (hoursUntil >= 12 && hoursUntil <= 96) score += 4;
    if (hoursUntil < 3) score -= 8;
  }

  return clamp(Math.round(score), 1, 100);
}

function dayTypeFor(date, eventDate, trainingDays, intensity) {
  if (sameDate(date, eventDate)) return "Game";
  const day = date.getDay();
  if (day === 0) return "Recovery";
  if (!trainingDays.includes(day)) return "Prep";
  if (intensity === "Tournament/Multiple events" && day === 6) return "Compete";
  return day === 1 || day === 4 ? "Lift" : "Skill";
}

function focusForDay(type, goal, position, monthIndex) {
  if (type === "Game") return "Compete sharp, fuel early, keep warmups crisp.";
  if (type === "Compete") return "Tournament rhythm, between-game refuel, calm cooldown.";
  if (type === "Recovery") return "Mobility, easy walk, extra fluids, early wind-down.";
  if (type === "Lift" && goal === "Bulk up") return "Progressive strength, clean reps, protein at every meal.";
  if (type === "Lift") return "Strength quality without chasing fatigue.";
  if (type === "Skill") return `${position} skill block with short fast reps and full recovery.`;
  return monthIndex === 0 ? "Prep meals, pack gear, and hit the sleep window." : "Review energy, soreness, and next-day readiness.";
}

function adjustMacrosForDay(targets, type) {
  const deltas = {
    Game: { calories: 275, protein: 0, carbs: 55, fats: -5 },
    Compete: { calories: 325, protein: 5, carbs: 65, fats: -5 },
    Lift: { calories: 175, protein: 10, carbs: 25, fats: 0 },
    Skill: { calories: 75, protein: 0, carbs: 20, fats: 0 },
    Prep: { calories: 0, protein: 0, carbs: 0, fats: 0 },
    Recovery: { calories: -125, protein: 0, carbs: -25, fats: 5 }
  };
  const delta = deltas[type] || deltas.Prep;
  return {
    calories: targets.calories + delta.calories,
    protein: targets.protein + delta.protein,
    carbs: targets.carbs + delta.carbs,
    fats: targets.fats + delta.fats
  };
}

function buildHabits(type, targets, sleepSchedule) {
  const mealHabit = `Split ${targets.protein} g protein across ${targets.mealsPerDay} meals/snacks.`;
  const sleepHabit = `Start wind-down near ${sleepSchedule.windDown}; lights out by ${formatClock(sleepSchedule.bedtime)}.`;

  if (type === "Game" || type === "Compete") {
    return [
      "Carb-forward meal 3-4 hours before start time.",
      `${targets.hydrationOz} oz baseline fluids, plus electrolytes if sweat is heavy.`,
      sleepHabit
    ];
  }

  if (type === "Recovery") {
    return [
      "Keep meals steady, colorful, and familiar.",
      "Log soreness, energy, and any pain that changes movement.",
      sleepHabit
    ];
  }

  return [
    mealHabit,
    `${targets.hydrationOz} oz fluids across the day.`,
    sleepHabit
  ];
}

function buildProgramCalendar(input, targets, sleepSchedule) {
  const durationMonths = parseDurationMonths(input.planLengthMonths);
  const intensity = normalized(input.trainingIntensity) || "Moderate";
  const startCandidate = parseDate(input.programStartDate) || new Date();
  const startDate = new Date(startCandidate.getFullYear(), startCandidate.getMonth(), startCandidate.getDate());
  const startMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const eventDate = parseDate(input.eventDateTime);
  const trainingDays = parseTrainingDays(input.trainingDays, intensity);
  const sport = normalized(input.sport) || "sport";
  const position = normalized(input.position) || "position";
  const goal = targets.goal;
  const goalTheme = goalPresets[goal].theme;

  const months = Array.from({ length: durationMonths }, (_unused, monthIndex) => {
    const monthDate = new Date(startMonth.getFullYear(), startMonth.getMonth() + monthIndex, 1);
    const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
    const firstDayNumber = monthIndex === 0 ? startDate.getDate() : 1;
    const monthLabel = `${monthNames[monthDate.getMonth()]} ${monthDate.getFullYear()}`;
    const theme = goalTheme[monthIndex] || goalTheme[goalTheme.length - 1];
    const days = Array.from({ length: daysInMonth - firstDayNumber + 1 }, (_day, index) => {
      const dayNumber = firstDayNumber + index;
      const date = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayNumber);
      const type = dayTypeFor(date, eventDate, trainingDays, intensity);
      const macros = adjustMacrosForDay(targets, type);

      return {
        date: toDateKey(date),
        dayNumber,
        dayName: dayNames[date.getDay()],
        type,
        focus: focusForDay(type, goal, position, monthIndex),
        calories: macros.calories,
        protein: macros.protein,
        carbs: macros.carbs,
        fats: macros.fats,
        hydrationOz: type === "Game" || type === "Compete" ? targets.hydrationOz + 15 : targets.hydrationOz,
        sleepWindow: sleepSchedule.window,
        bedtime: sleepSchedule.bedtime,
        wakeTime: sleepSchedule.wakeTime,
        habits: buildHabits(type, targets, sleepSchedule)
      };
    });

    return {
      label: monthLabel,
      theme,
      review: `End of ${monthLabel}: review weight trend, practice energy, soreness, sleep consistency, and ${sport} ${position} confidence before changing targets.`,
      days
    };
  });

  return {
    durationMonths,
    startDate: toDateKey(startDate),
    macroTargets: targets,
    sleepSchedule,
    months
  };
}

export function buildFallbackPlan(input) {
  const sport = normalized(input.sport) || "your sport";
  const position = normalized(input.position) || "your position";
  const eventType = normalized(input.eventType) || "event";
  const goal = normalized(input.goal) || "compete with focus and confidence";
  const intensity = normalized(input.trainingIntensity) || "Moderate";
  const hydration = intensityAdjustments[intensity]?.hydration || intensityAdjustments.Moderate.hydration;
  const tip = positionTips[position] || `Use a short skill primer that matches the biggest demand of ${position} in ${sport}.`;
  const readinessScore = estimateReadinessScore(input);
  const injuryConcern = normalized(input.injuryConcern);
  const targets = calculateMacroTargets(input);
  const sleepSchedule = buildSleepSchedule(input);
  const programCalendar = buildProgramCalendar(input, targets, sleepSchedule);

  return {
    readinessScore,
    summary: `${targets.goal} plan for ${sport} ${position}. Main goal: ${goal}.`,
    programOverview: `${programCalendar.durationMonths}-month ${targets.label.toLowerCase()} plan with daily macros, hydration, sleep timing, and ${position} training focus.`,
    nutritionPlan: [
      `${targets.calories} calories baseline with ${targets.protein} g protein, ${targets.carbs} g carbs, and ${targets.fats} g fats on a typical training day.`,
      "3-4 hours before events: eat a familiar carb-forward meal with moderate protein and low heavy fat.",
      "60-90 minutes before: use a light snack such as fruit, toast, crackers, yogurt, or a tolerated bar.",
      restrictionNote(normalized(input.dietRestriction))
    ],
    hydrationPlan: [
      hydration,
      `${targets.hydrationOz} oz baseline fluids across the day, adjusted for sweat, heat, and event length.`,
      "Urine should be pale yellow. Do not overdrink; match fluids to thirst, sweat rate, and event duration."
    ],
    warmupPlan: [
      "5 minutes easy movement to raise temperature.",
      "6-8 minutes dynamic mobility for ankles, hips, trunk, shoulders, and sport-specific ranges.",
      "3-5 short build-up reps that finish fast but not exhausting."
    ],
    positionSpecificTrainingTip: tip,
    recoveryPlan: [
      "Within 30-60 minutes after training or games: drink fluids and eat carbs plus 20-30 g protein when available.",
      "Use light walking, gentle mobility, and note soreness or pain patterns after the event.",
      "Review the calendar weekly and adjust only one target at a time."
    ],
    sleepGuidance: [
      `Target sleep window: ${sleepSchedule.window} (${sleepSchedule.targetHours} hours).`,
      `Start wind-down around ${sleepSchedule.windDown}; pack gear and food before that time.`,
      "Aim for 8-10 hours for teen athletes, with a consistent wind-down and reduced screen brightness."
    ],
    riskSafetyNote: injuryConcern && injuryConcern.toLowerCase() !== "none"
      ? `Because you listed "${injuryConcern}", reduce intensity if symptoms increase and involve a coach, athletic trainer, parent, or clinician before competing through pain.`
      : "Stop and tell a coach, athletic trainer, parent, or clinician if pain, dizziness, chest symptoms, confusion, or unusual shortness of breath appears.",
    programCalendar,
    aiMode: "fallback"
  };
}
