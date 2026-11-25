/**
 * Official UK Highway Code & DVSA Curriculum AI Knowledge Engine
 * Provides instant, zero-latency, authoritative responses aligned with the 2026 DVSA standards.
 */

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

export interface StoppingDistanceResult {
  speedMph: number;
  condition: "dry" | "wet" | "ice";
  thinkingFeet: number;
  brakingFeet: number;
  totalFeet: number;
  thinkingMeters: number;
  brakingMeters: number;
  totalMeters: number;
  carLengths: number;
  ruleReference: string;
}

/**
 * Official Rule 126 Stopping Distance Calculation
 * Thinking distance (ft) = Speed (mph)
 * Braking distance (ft) = (Speed * (Speed / 10)) / 2
 * Weather multiplier: Dry = 1x, Wet = 2x, Ice = 10x
 */
export function calculateStoppingDistance(speedMph: number, condition: "dry" | "wet" | "ice" = "dry"): StoppingDistanceResult {
  const speed = Math.max(20, Math.min(70, Math.round(speedMph / 10) * 10));
  const thinkingFeet = speed;
  const baseBrakingFeet = (speed * (speed / 10)) / 2;

  let multiplier = 1;
  if (condition === "wet") multiplier = 2;
  if (condition === "ice") multiplier = 10;

  const brakingFeet = Math.round(baseBrakingFeet * multiplier);
  const totalFeet = thinkingFeet + brakingFeet;

  const ftToM = 0.3048;
  const thinkingMeters = Math.round(thinkingFeet * ftToM * 10) / 10;
  const brakingMeters = Math.round(brakingFeet * ftToM * 10) / 10;
  const totalMeters = Math.round(totalFeet * ftToM * 10) / 10;
  const carLengths = Math.round((totalFeet / 13) * 10) / 10; // average UK car is 4m / 13ft

  return {
    speedMph: speed,
    condition,
    thinkingFeet,
    brakingFeet,
    totalFeet,
    thinkingMeters,
    brakingMeters,
    totalMeters,
    carLengths,
    ruleReference: "Highway Code Rule 126",
  };
}

export const DVSA_MOCK_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-1",
    question: "When driving on a dual carriageway in wet conditions, what should your following distance be?",
    options: ["At least 2 seconds", "At least 4 seconds", "At least 10 seconds", "At least 1 second"],
    correctIndex: 1,
    explanation: "Highway Code Rule 126: In dry conditions, keep a gap of at least 2 seconds (the 2-second rule). In wet weather, stopping distances double, so you must leave a gap of at least 4 seconds.",
    category: "Safety & Following Distances",
  },
  {
    id: "q-2",
    question: "What does a circular road sign with a red border signify?",
    options: ["A positive instruction you must follow", "An order or prohibition telling you what you must NOT do", "A temporary warning of road works", "General route guidance and directions"],
    correctIndex: 1,
    explanation: "Highway Code Signs: Signs with red circles are prohibitive orders telling you what you MUST NOT do (e.g. Maximum Speed Limit, No Entry, No Right Turn). Blue circles give positive instructions.",
    category: "Road Signs & Markings",
  },
  {
    id: "q-3",
    question: "At a standard UK roundabout, to which traffic must you give priority unless directed otherwise?",
    options: ["Traffic approaching from your left", "Traffic approaching from your right", "Traffic already stopped in the roundabout", "Large goods vehicles regardless of direction"],
    correctIndex: 1,
    explanation: "Highway Code Rule 185: Always give priority to traffic approaching from your right, unless road markings or traffic lights direct otherwise.",
    category: "Roundabouts & Junctions",
  },
  {
    id: "q-4",
    question: "What is the national speed limit for a car on a single carriageway with no street lights?",
    options: ["50 mph", "60 mph", "70 mph", "40 mph"],
    correctIndex: 1,
    explanation: "Highway Code Rule 124: The national speed limit for cars and motorcycles on a single carriageway is 60 mph, and 70 mph on dual carriageways and motorways (unless lower signs apply).",
    category: "Speed Limits",
  },
  {
    id: "q-5",
    question: "When may you enter a yellow box junction if your exit is blocked by traffic?",
    options: ["Never under any circumstance", "Only when you want to turn right and are stopped only by oncoming traffic", "Only during off-peak hours", "Whenever following a bus"],
    correctIndex: 1,
    explanation: "Highway Code Rule 174: You MUST NOT enter the box until your exit is clear, EXCEPT when you want to turn right and are only stopped from doing so by oncoming traffic or other vehicles waiting to turn right.",
    category: "Junctions & Box Markings",
  },
  {
    id: "q-6",
    question: "How does a Puffin crossing differ from a Pelican crossing?",
    options: ["Puffin has a flashing amber light for drivers", "Puffin has sensors and NO flashing amber light; lights change only when pedestrians have cleared", "Puffin is for cyclists only", "Pelican is not controlled by traffic lights"],
    correctIndex: 1,
    explanation: "Highway Code Rules 195-199: Puffin crossings use electronic sensors to detect pedestrians and do NOT have a flashing amber phase. Pelican crossings have a flashing amber light where drivers must give way to pedestrians on the crossing.",
    category: "Pedestrian Crossings",
  },
  {
    id: "q-7",
    question: "What does a red 'X' displayed on a gantry above a lane on a Smart Motorway mean?",
    options: ["Speed limit is reduced to 20 mph", "You must leave that lane immediately; the lane is closed", "Emergency vehicles only can use this lane", "Caution: debris on the hard shoulder"],
    correctIndex: 1,
    explanation: "Highway Code Rule 258: A red 'X' above a lane means it is closed to all traffic. Driving in a lane with a red 'X' is illegal, dangerous, and carries 3 penalty points and a £100 fine.",
    category: "Motorway Rules",
  },
  {
    id: "q-8",
    question: "In the DVSA 'Show Me Tell Me', how would you check that the brakes are working before starting a journey?",
    options: ["Pump the handbrake 3 times", "Brakes should not feel spongy or slack, and the vehicle should not pull to one side when tested just as you move off", "Check the brake lights reflection against a wall", "Inspect the brake discs visually through the alloys"],
    correctIndex: 1,
    explanation: "Official DVSA Tell Me Question: Brakes should be tested as you set off. They should not feel spongy or slack, and the vehicle should not pull to either side.",
    category: "Vehicle Safety (Show Me / Tell Me)",
  },
  {
    id: "q-9",
    question: "What is the legal minimum tyre tread depth for cars in the UK?",
    options: ["1.0 mm across the entire tyre", "1.6 mm across the central three-quarters and around the entire circumference", "2.0 mm on the outer edges", "2.5 mm on front tyres and 1.6 mm on rear tyres"],
    correctIndex: 1,
    explanation: "Highway Code Annex 6: The legal minimum tyre tread depth for cars in the UK is 1.6 mm throughout a continuous band comprising the central three-quarters of the breadth of the tread and around the entire outer circumference.",
    category: "Vehicle Safety & Maintenance",
  },
  {
    id: "q-10",
    question: "When approaching a zebra crossing, when MUST you stop for pedestrians?",
    options: ["Only if they wave at you", "As soon as they step onto the crossing", "Only if there are 3 or more people waiting", "Only during daylight hours"],
    correctIndex: 1,
    explanation: "Highway Code Rule 195: You MUST give way when a pedestrian has moved onto a crossing. You should also watch out for pedestrians waiting to cross and be prepared to slow down and stop.",
    category: "Pedestrian Safety",
  },
];

export const TOPIC_RESPONSES = {
  stopping_distances: {
    answer: `Official **UK Highway Code Rule 126** Stopping Distances (Dry Conditions):

• **20 mph:** 12m (40 ft) = 6m thinking + 6m braking (approx. 3 car lengths)
• **30 mph:** 23m (75 ft) = 9m thinking + 14m braking (approx. 6 car lengths)
• **40 mph:** 36m (118 ft) = 12m thinking + 24m braking (approx. 9 car lengths)
• **50 mph:** 53m (175 ft) = 15m thinking + 38m braking (approx. 13 car lengths)
• **60 mph:** 73m (240 ft) = 18m thinking + 55m braking (approx. 18 car lengths)
• **70 mph:** 96m (315 ft) = 21m thinking + 75m braking (approx. 24 car lengths)

⚠️ **Weather Critical Multipliers:**
• **Wet Weather:** Stopping distances **DOUBLE** (x2). Leave at least a 4-second gap.
• **Icy / Snow Weather:** Stopping distances increase up to **TEN TIMES** (x10). Leave at least a 20-second gap.`,
    tips: [
      "Thinking distance (in feet) is roughly equal to your speed in mph (e.g. 50 mph = 50 ft thinking).",
      "Always apply the 2-second rule by picking a fixed marker like an overhead bridge or signpost.",
    ],
    interactiveType: "stopping_calculator",
    followUps: ["Try Stopping Calculator", "Roundabouts Rules", "Speed Limits UK", "Show Me Tell Me"],
  },
  roundabouts: {
    answer: `Official **UK Highway Code Rules 185-188** Roundabouts Navigation:

• **Rule of Priority:** Always give way to traffic approaching from your **RIGHT**, unless road markings, signs, or traffic signals instruct otherwise.
• **1st Exit (Turning Left):**
  - Signal left on approach and approach in the left-hand lane.
  - Keep to the left on the roundabout and continue signalling left to leave.
• **Intermediate Exits (Going Straight On - 2nd Exit):**
  - Select the appropriate lane on approach (usually left lane unless signs indicate otherwise).
  - Stay in lane; do NOT signal on approach.
  - Signal **LEFT** immediately after passing the exit before the one you want.
• **Right Exits (3rd Exit or Further):**
  - Signal right on approach and approach in the right-hand lane.
  - Keep to the right on the roundabout until you need to change lanes to exit.
  - Signal left after passing the exit before the one you want.`,
    tips: [
      "Always check your interior mirror, then left door mirror, before signalling to exit.",
      "Watch out for motorcyclists, cyclists, and horse riders who may stay in the left lane even when turning right.",
    ],
    interactiveType: "roundabout_navigator",
    followUps: ["Roundabout Navigator", "Stopping Distances", "Pedestrian Crossings", "Mock Theory Quiz"],
  },
  crossings: {
    answer: `Official **UK Highway Code Rules 195-199** Pedestrian Crossings:

• **Zebra Crossing:** Striped black-and-white road markings with flashing yellow Belisha beacons. You **MUST** stop and give way once a pedestrian steps onto the crossing.
• **Pelican Crossing:** Signal-controlled crossing with a **FLASHING AMBER** phase. During flashing amber, you MUST give way to pedestrians already on the crossing; if clear, you may proceed.
• **Puffin Crossing (Pedestrian User-Friendly Intelligent):** Sensor-controlled. There is **NO flashing amber** phase. The red light stays on until pedestrians have safely crossed.
• **Toucan Crossing:** Designed for both pedestrians and cyclists to cross together (unmounted cycling permitted).
• **Pegasus Crossing:** Elevated push buttons and special signals designed for horse riders and pedestrians.`,
    tips: [
      "Never overtake another vehicle on the approach to any pedestrian crossing.",
      "Keep crossings completely clear during slow-moving or queuing traffic.",
    ],
    followUps: ["Zebra vs Pelican", "Stopping Distances", "Roundabouts Rules", "Mock Theory Quiz"],
  },
  show_me_tell_me: {
    answer: `Official **DVSA Practical Test: 'Show Me, Tell Me' Vehicle Safety Questions**:

At the start of your test, the examiner asks **1 'Tell Me' question** before you drive, and **1 'Show Me' question** while you are driving.

• **Tell Me - Brakes Check:**
  "Brakes should not feel spongy or slack. Test them as you move off; the vehicle should not pull to one side."
• **Tell Me - Tyre Pressure & Tread:**
  "Check manufacturer handbook for correct PSI. Use a reliable pressure gauge when tyres are cold. Tread depth must be at least 1.6 mm across central 3/4 and full circumference, with no cuts or bulges."
• **Tell Me - Head Restraint:**
  "Adjust the rigid part of the head restraint so it is at least as high as your eye level or top of your ears, and as close to the back of the head as comfortable."
• **Show Me - Wash & Clean Windscreen:**
  Operate the windscreen washer control using the wiper stalk while keeping safe control of the car.`,
    tips: [
      "A mistake on 'Tell Me' is 1 minor driving fault (not a fail).",
      "A loss of vehicle control during the 'Show Me' question can result in a serious or dangerous fault.",
    ],
    followUps: ["Under the Bonnet Checks", "Stopping Distances", "Mock Theory Quiz"],
  },
  speed_limits: {
    answer: `Official **UK Highway Code Rule 124** National Speed Limits (Cars & Motorcycles):

• **Built-Up Areas (Street Lights Present):** **30 mph** (unless signed 20 mph, e.g. Wales & London Boroughs).
• **Single Carriageway (No Street Lights):** **60 mph**.
• **Dual Carriageway:** **70 mph**.
• **Motorways:** **70 mph**.

⚠️ **Towing a Caravan or Trailer?**
• Single carriageways: **50 mph**
• Dual carriageways & motorways: **60 mph** (and prohibited from lane 3 on 3-lane motorways).`,
    tips: [
      "Street lights generally mean a 30 mph speed limit applies unless signs indicate otherwise.",
      "The speed limit is an absolute maximum, not a target. Adjust down for rain, fog, and ice.",
    ],
    followUps: ["Stopping Distances", "Motorway Rules", "Mock Theory Quiz"],
  },
  motorways: {
    answer: `Official **UK Highway Code Rules 253-273** Motorway Driving:

• **Lane Discipline (Rule 264):** You MUST stay in the left-hand lane unless overtaking. Once you have overtaken, return safely to the left lane.
• **Smart Motorways & Red 'X' (Rule 258):** A red 'X' over a lane means it is **CLOSED**. Driving in a closed lane carries an automatic £100 fine and 3 penalty points.
• **Hard Shoulder:** For emergency use ONLY. Never use it for making phone calls, resting, or undertaking.
• **Breakdown Routine:** If possible, exit at the next junction or pull into an Emergency Refuge Area (ERA). Put hazard lights on, exit via left-hand passenger doors, get behind the safety barrier, and call 999 or National Highways.`,
    tips: [
      "Learner drivers may only drive on motorways with an Approved Driving Instructor in a dual-controlled car.",
      "Never reverse, cross the central reservation, or make a U-turn on a motorway.",
    ],
    followUps: ["Stopping Distances", "Speed Limits UK", "Show Me Tell Me", "Mock Theory Quiz"],
  },
};

/**
 * Intelligent Query Matcher & Resolver
 */
export function resolveHighwayCodeQuery(query: string, mode = "chat"): {
  answer: string;
  disclaimer: string;
  isQuiz?: boolean;
  quiz?: QuizQuestion;
  interactiveType?: "stopping_calculator" | "roundabout_navigator";
  followUps?: string[];
} {
  const q = query.trim().toLowerCase();

  // 1. Quiz Mode request
  if (mode === "mock_quiz" || q.includes("mock") || q.includes("quiz") || q.includes("test question") || q.includes("next question")) {
    const randomQuestion = DVSA_MOCK_QUESTIONS[Math.floor(Math.random() * DVSA_MOCK_QUESTIONS.length)];
    return {
      answer: `Here is an official **DVSA Theory Mock Question**:\n\n**${randomQuestion.question}**\n\n` +
        randomQuestion.options.map((opt, i) => `${String.fromCharCode(65 + i)}) ${opt}`).join("\n") +
        `\n\n*Tap one of the option buttons below or reply with your answer!*`,
      disclaimer: "Official DVSA Standard Theory Mock Question (Pass Mark 86%)",
      isQuiz: true,
      quiz: randomQuestion,
      followUps: ["Next Question ➡️", "🛑 Stopping Distances", "🔄 Roundabouts Rules", "🎬 Hazard Perception"],
    };
  }

  // 2. Stopping Distances
  if (q.includes("stop") || q.includes("distance") || q.includes("braking") || q.includes("thinking distance") || q.includes("calculator")) {
    const t = TOPIC_RESPONSES.stopping_distances;
    return {
      answer: `${t.answer}\n\n**Instructor Tips:**\n${t.tips.map((tip) => `• ${tip}`).join("\n")}`,
      disclaimer: "Official Highway Code Rule 126 Guidance",
      interactiveType: "stopping_calculator",
      followUps: t.followUps,
    };
  }

  // 3. Roundabouts
  if (q.includes("roundabout") || q.includes("mini-roundabout") || q.includes("circle") || q.includes("navigator")) {
    const t = TOPIC_RESPONSES.roundabouts;
    return {
      answer: `${t.answer}\n\n**Key Test Tips:**\n${t.tips.map((tip) => `• ${tip}`).join("\n")}`,
      disclaimer: "Official Highway Code Rules 185-188 Guidance",
      interactiveType: "roundabout_navigator",
      followUps: t.followUps,
    };
  }

  // 4. Crossings
  if (q.includes("crossing") || q.includes("zebra") || q.includes("pelican") || q.includes("puffin") || q.includes("toucan")) {
    const t = TOPIC_RESPONSES.crossings;
    return {
      answer: `${t.answer}\n\n**Key Test Tips:**\n${t.tips.map((tip) => `• ${tip}`).join("\n")}`,
      disclaimer: "Official Highway Code Rules 195-199 Guidance",
      followUps: t.followUps,
    };
  }

  // 5. Show Me Tell Me
  if (q.includes("show me") || q.includes("tell me") || q.includes("vehicle safety") || q.includes("under the bonnet")) {
    const t = TOPIC_RESPONSES.show_me_tell_me;
    return {
      answer: `${t.answer}\n\n**Examiner Scoring Tip:**\n${t.tips.map((tip) => `• ${tip}`).join("\n")}`,
      disclaimer: "Official DVSA Practical Driving Test Vehicle Checks",
      followUps: t.followUps,
    };
  }

  // 6. Speed limits
  if (q.includes("speed") || q.includes("limit") || q.includes("mph") || q.includes("dual carriageway")) {
    const t = TOPIC_RESPONSES.speed_limits;
    return {
      answer: `${t.answer}\n\n**Key Test Tips:**\n${t.tips.map((tip) => `• ${tip}`).join("\n")}`,
      disclaimer: "Official Highway Code Rule 124 Guidance",
      followUps: t.followUps,
    };
  }

  // 7. Motorways
  if (q.includes("motorway") || q.includes("smart motorway") || q.includes("red x") || q.includes("hard shoulder")) {
    const t = TOPIC_RESPONSES.motorways;
    return {
      answer: `${t.answer}\n\n**Key Test Tips:**\n${t.tips.map((tip) => `• ${tip}`).join("\n")}`,
      disclaimer: "Official Highway Code Rules 253-273 Guidance",
      followUps: t.followUps,
    };
  }

  // 8. Default authoritative response with suggestions
  return {
    answer: `Here is the official UK DVSA & Highway Code guidance regarding **"${query}"**:\n
• **Core Safety Principle:** Every road maneuver requires the **MSPSL** routine (Mirrors, Signal, Position, Speed, Look) before changing speed or direction.
• **Following Gap:** Maintain a minimum 2-second gap in dry conditions, doubling to 4 seconds in the wet.
• **Vulnerable Road Users:** Give cyclists at least 1.5 metres of clearance when overtaking at speeds up to 30 mph, and more space at higher speeds.\n
Would you like to test your knowledge with an interactive stopping calculator, a mock theory question, or roundabouts navigation?`,
    disclaimer: "Official DVSA Note: VisualDrive AI Tutor provides theory guidance and does not replace an Approved Driving Instructor (ADI).",
    followUps: ["🛑 Stopping Distances", "🔄 Roundabouts Rules", "❓ Mock Theory Quiz", "🎬 Hazard Perception"],
  };
}
