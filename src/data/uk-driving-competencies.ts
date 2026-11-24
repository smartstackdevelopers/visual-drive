// UK Driving Competency Framework & Assessment Standards
// Compliant with DVSA National Standard for Driving Cars (Category B)

export type SkillAssessmentStatus =
  | "not_started"
  | "learning"
  | "needs_improvement"
  | "competent"
  | "requires_further_practice";

export interface CompetencyStatusConfig {
  key: SkillAssessmentStatus;
  label: string;
  ratingValue: number;
  badgeClass: string;
  description: string;
}

export const COMPETENCY_STATUS_CONFIG: Record<SkillAssessmentStatus, CompetencyStatusConfig> = {
  not_started: {
    key: "not_started",
    label: "Not Started",
    ratingValue: 0,
    badgeClass: "bg-secondary text-muted-foreground border-border/40",
    description: "Has not yet been introduced in practical lessons.",
  },
  learning: {
    key: "learning",
    label: "Learning",
    ratingValue: 1,
    badgeClass: "bg-blue-500/15 text-blue-600 border-blue-500/20",
    description: "Introduced and being actively taught with instructor prompts.",
  },
  needs_improvement: {
    key: "needs_improvement",
    label: "Needs Improvement",
    ratingValue: 2,
    badgeClass: "bg-amber-500/15 text-amber-600 border-amber-500/20",
    description: "Understood in theory but requires correction or prompt intervention.",
  },
  requires_further_practice: {
    key: "requires_further_practice",
    label: "Requires Further Practice",
    ratingValue: 3,
    badgeClass: "bg-indigo-500/15 text-indigo-600 border-indigo-500/20",
    description: "Performs skill safely but needs consolidation in varied traffic conditions.",
  },
  competent: {
    key: "competent",
    label: "Competent",
    ratingValue: 4,
    badgeClass: "bg-emerald-500/15 text-emerald-600 border-emerald-500/20",
    description: "Consistently performed safely and independently without instructor intervention.",
  },
};

export interface UKDrivingCompetencyArea {
  id: string;
  name: string;
  dvsaCode: string;
  description: string;
  icon: string;
  subSkills: string[];
}

export const UK_DRIVING_COMPETENCY_AREAS: UKDrivingCompetencyArea[] = [
  {
    id: "cockpit_checks",
    name: "1. Cockpit Checks",
    dvsaCode: "DVSA-01",
    description: "Doors, seat position, steering wheel, mirrors, seatbelt (DSSSM routine).",
    icon: "💺",
    subSkills: ["Doors closed securely", "Seat adjustment & distance", "Steering wheel reach", "Seatbelt operation", "Mirror adjustment"],
  },
  {
    id: "moving_off_and_stopping",
    name: "2. Moving Off & Stopping",
    dvsaCode: "DVSA-02",
    description: "Moving off safely from curb, hill starts, angle starts, and normal stops.",
    icon: "🚗",
    subSkills: ["Clutch bite point control", "Blind spot checks before moving", "Hill start balance", "Angle start from behind parked car", "Safe curb stopping"],
  },
  {
    id: "mirrors_and_observation",
    name: "3. Mirrors & Observation",
    dvsaCode: "DVSA-03",
    description: "MSPSL routine: effective observation before signalling, changing speed or direction.",
    icon: "🪞",
    subSkills: ["Interior mirror check before braking", "Door mirrors before turning", "Blind spot verification", "Observation at stationary pauses"],
  },
  {
    id: "signals",
    name: "4. Signals",
    dvsaCode: "DVSA-04",
    description: "Timely, clear, and unambiguous indicators, hand signals, and horn usage.",
    icon: "💡",
    subSkills: ["Correct indicator timing", "Cancelling signals after turn", "Hazard warning lights use", "Brake lights communication"],
  },
  {
    id: "road_positioning",
    name: "5. Road Positioning",
    dvsaCode: "DVSA-05",
    description: "Normal driving line, passing parked vehicles, lane discipline, clearance.",
    icon: "🛣️",
    subSkills: ["Centre of lane alignment", "1-metre clearance past parked cars", "Lane discipline on multi-lane roads", "Positioning for left/right turns"],
  },
  {
    id: "junctions",
    name: "6. Junctions",
    dvsaCode: "DVSA-06",
    description: "Approaching, emerging, and turning left/right at T-junctions and crossroads.",
    icon: "🔀",
    subSkills: ["Approach speed & gear selection", "Zone of vision & creeping", "Turning left into side roads", "Turning right across oncoming traffic", "Crossroads priority"],
  },
  {
    id: "roundabouts",
    name: "7. Roundabouts",
    dvsaCode: "DVSA-07",
    description: "Mini, standard, and multi-lane spiral roundabouts. Lane choice & signalling.",
    icon: "🔄",
    subSkills: ["Approach lane selection", "Signalling on approach & exit", "Priority to traffic from right", "Mini-roundabout navigation", "Spiral roundabout lane tracking"],
  },
  {
    id: "pedestrian_crossings",
    name: "8. Pedestrian Crossings",
    dvsaCode: "DVSA-08",
    description: "Zebra, Pelican, Puffin, Toucan, and Pegasus crossings; school patrol crossings.",
    icon: "🚶",
    subSkills: ["Anticipation of pedestrians waiting", "Zebra crossing stopping", "Pelican flashing amber protocol", "School crossing patrol compliance"],
  },
  {
    id: "speed_management",
    name: "9. Speed Management",
    dvsaCode: "DVSA-09",
    description: "Speed limits, driving to road/weather conditions, 2-second rule, eco-safe driving.",
    icon: "⏱️",
    subSkills: ["20/30/40/60/70 mph compliance", "Adjusting speed for wet/icy roads", "Maintaining 2-second buffer", "Smooth progressive acceleration"],
  },
  {
    id: "manoeuvres",
    name: "10. Manoeuvres",
    dvsaCode: "DVSA-10",
    description: "Parallel parking, bay parking (forward & reverse), pulling up on right & reversing.",
    icon: "🅿️",
    subSkills: ["Parallel park within 2 car lengths", "Reverse bay park between lines", "Forward bay park & reverse out", "Pulling up on right and reversing 2 car lengths"],
  },
  {
    id: "independent_driving",
    name: "11. Independent Driving",
    dvsaCode: "DVSA-11",
    description: "Following satellite navigation (sat-nav) directions and road signs for 20 minutes.",
    icon: "🧭",
    subSkills: ["Following sat-nav audio/visual", "Following directional traffic signs", "Safe recovery from wrong turns", "Decision-making without prompts"],
  },
  {
    id: "hazard_awareness",
    name: "12. Hazard Awareness",
    dvsaCode: "DVSA-12",
    description: "Early anticipation of developing hazards, vulnerable road users, cyclists, horses.",
    icon: "⚠️",
    subSkills: ["Anticipation of opening car doors", "Passing cyclists with 1.5m clearance", "Horse rider slow-down protocol", "Blind bends & concealed entrances"],
  },
  {
    id: "dual_carriageways",
    name: "13. Dual Carriageways",
    dvsaCode: "DVSA-13",
    description: "Joining slip roads, cruising at up to 70 mph, overtaking lane discipline, exiting.",
    icon: "🏎️",
    subSkills: ["Slip road acceleration & matching speed", "Overtaking in lane 2/3 & returning", "Exit slip deceleration timing", "Clear distance at 70 mph"],
  },
  {
    id: "motorway_driving",
    name: "14. Motorway Driving",
    dvsaCode: "DVSA-14",
    description: "Approved ADI motorway driving with dual controls; smart motorways and red X compliance.",
    icon: "🛣️",
    subSkills: ["Smart motorway red X obedience", "Hard shoulder & refuge emergency stops", "High-speed lane changes", "Gantry speed limit adherence"],
  },
];

export interface MilestoneDefinition {
  key: string;
  title: string;
  description: string;
  icon: string;
  category: "lesson_count" | "competency" | "test";
  requiredLessons?: number;
  requiredCompetencies?: string[];
}

export const OFFICIAL_MILESTONES: MilestoneDefinition[] = [
  {
    key: "first_lesson",
    title: "First Lesson Completed",
    description: "Completed your initial driving lesson and took the wheel for the first time.",
    icon: "🌱",
    category: "lesson_count",
    requiredLessons: 1,
  },
  {
    key: "cockpit_mastery",
    title: "Cockpit & Controls Mastered",
    description: "Demonstrated full mastery of the DSSSM cockpit drill, pedals, and vehicle controls.",
    icon: "🔑",
    category: "competency",
    requiredCompetencies: ["cockpit_checks", "moving_off_and_stopping"],
  },
  {
    key: "five_lessons",
    title: "5 Lessons Completed",
    description: "Building steady road routine with 5 recorded hours on the road.",
    icon: "⭐",
    category: "lesson_count",
    requiredLessons: 5,
  },
  {
    key: "junctions_mastery",
    title: "Junctions & Roundabouts Competent",
    description: "Certified competent navigating complex T-junctions, crossroads, and roundabouts.",
    icon: "🔄",
    category: "competency",
    requiredCompetencies: ["junctions", "roundabouts"],
  },
  {
    key: "ten_lessons",
    title: "10 Lessons Completed",
    description: "Double digits reached! Developing strong hazard perception and anticipation.",
    icon: "🎯",
    category: "lesson_count",
    requiredLessons: 10,
  },
  {
    key: "manoeuvre_mastery",
    title: "Manoeuvres Mastered",
    description: "Successfully demonstrated parking and reversing manoeuvres with 360-degree observation.",
    icon: "🅿️",
    category: "competency",
    requiredCompetencies: ["manoeuvres"],
  },
  {
    key: "independent_driver",
    title: "Independent Driver",
    description: "Capable of driving unprompted using sat nav and directional traffic signs.",
    icon: "🧭",
    category: "competency",
    requiredCompetencies: ["independent_driving", "speed_management"],
  },
  {
    key: "test_ready",
    title: "DVSA Practical Test Ready",
    description: "All 14 core competencies certified competent by your Approved Driving Instructor.",
    icon: "🏆",
    category: "test",
    requiredCompetencies: [
      "cockpit_checks", "moving_off_and_stopping", "mirrors_and_observation", "signals",
      "road_positioning", "junctions", "roundabouts", "pedestrian_crossings", "speed_management",
      "manoeuvres", "independent_driving", "hazard_awareness", "dual_carriageways",
    ],
  },
];
