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
  Light: { hydration: "16-20 oz water 2-3 hours before start time, then small sips every 15-20 minutes.", scoreDelta: 4 },
  Moderate: { hydration: "20-24 oz water 2-3 hours before start time, then 4-6 oz every 15 minutes during warmups and breaks.", scoreDelta: 0 },
  High: { hydration: "24-32 oz fluid over the 3 hours before start time, plus electrolytes if sweating heavily or competing longer than 60 minutes.", scoreDelta: -3 },
  "Tournament/Multiple events": { hydration: "Start with 24-32 oz fluid before the first event, then alternate water and electrolyte drinks between rounds or games.", scoreDelta: -5 }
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

function normalized(value) {
  return String(value || "").trim();
}

function restrictionNote(restriction) {
  if (!restriction || restriction.toLowerCase() === "none") {
    return "Use familiar foods that have worked during practice days.";
  }
  return `Respect ${restriction}; choose familiar substitutes that provide carbohydrates, protein, and fluids without trying new foods on game day.`;
}

function estimateReadinessScore(input) {
  let score = 82;
  const intensity = intensityAdjustments[input.trainingIntensity]?.scoreDelta ?? 0;
  score += intensity;

  if (normalized(input.goal).length >= 20) score += 4;
  if (normalized(input.availableEquipment).length >= 8) score += 2;
  if (normalized(input.injuryConcern) && normalized(input.injuryConcern).toLowerCase() !== "none") score -= 10;

  const eventTime = Date.parse(input.eventDateTime);
  if (!Number.isNaN(eventTime)) {
    const hoursUntil = (eventTime - Date.now()) / 36e5;
    if (hoursUntil >= 12 && hoursUntil <= 96) score += 4;
    if (hoursUntil < 3) score -= 8;
  }

  return Math.max(1, Math.min(100, Math.round(score)));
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

  return {
    readinessScore,
    summary: `${sport} ${position} plan for ${eventType}. Main goal: ${goal}.`,
    nutritionPlan: [
      "3-4 hours before: eat a familiar carb-forward meal with moderate protein and low heavy fat.",
      "60-90 minutes before: use a light snack such as fruit, toast, crackers, yogurt, or a tolerated bar.",
      restrictionNote(normalized(input.dietRestriction))
    ],
    hydrationPlan: [
      hydration,
      "Urine should be pale yellow. Do not overdrink; match fluids to thirst, sweat rate, and event duration."
    ],
    warmupPlan: [
      "5 minutes easy movement to raise temperature.",
      "6-8 minutes dynamic mobility for ankles, hips, trunk, shoulders, and sport-specific ranges.",
      "3-5 short build-up reps that finish fast but not exhausting."
    ],
    positionSpecificTrainingTip: tip,
    recoveryPlan: [
      "Within 30-60 minutes after: drink fluids and eat carbs plus 20-30 g protein when available.",
      "Use light walking, gentle mobility, and note soreness or pain patterns after the event."
    ],
    sleepGuidance: [
      "Aim for 8-10 hours for teen athletes, with a consistent wind-down and reduced screen brightness.",
      "Pack gear and food early so bedtime is not delayed by logistics."
    ],
    riskSafetyNote: injuryConcern && injuryConcern.toLowerCase() !== "none"
      ? `Because you listed "${injuryConcern}", reduce intensity if symptoms increase and involve a coach, athletic trainer, or clinician before competing through pain.`
      : "Stop and tell a coach, athletic trainer, parent, or clinician if pain, dizziness, chest symptoms, confusion, or unusual shortness of breath appears.",
    aiMode: "fallback"
  };
}
