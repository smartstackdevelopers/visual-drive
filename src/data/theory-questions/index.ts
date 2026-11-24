export type { TheoryQuestion, TheoryTopic } from "./types";
export { THEORY_TOPICS, MOCK_TEST_COUNT, MOCK_PASS_MARK } from "./types";
import { alertnessQuestions } from "./alertness";
import { attitudeQuestions } from "./attitude";
import { safetyVehicleQuestions } from "./safety-vehicle";
import { safetyMarginsQuestions } from "./safety-margins";
import { hazardAwarenessQuestions } from "./hazard-awareness";
import { vulnerableRoadUsersQuestions } from "./vulnerable-road-users";
import { otherVehiclesQuestions } from "./other-vehicles";
import { vehicleHandlingQuestions } from "./vehicle-handling";
import { motorwayRulesQuestions } from "./motorway-rules";
import { rulesOfTheRoadQuestions } from "./rules-of-the-road";
import { roadTrafficSignsQuestions } from "./road-traffic-signs";
import { documentsQuestions } from "./documents";
import { incidentsQuestions } from "./incidents";
import { vehicleLoadingQuestions } from "./vehicle-loading";
import { TheoryQuestion } from "./types";

export const ALL_QUESTIONS: TheoryQuestion[] = [
  ...alertnessQuestions,
  ...attitudeQuestions,
  ...safetyVehicleQuestions,
  ...safetyMarginsQuestions,
  ...hazardAwarenessQuestions,
  ...vulnerableRoadUsersQuestions,
  ...otherVehiclesQuestions,
  ...vehicleHandlingQuestions,
  ...motorwayRulesQuestions,
  ...rulesOfTheRoadQuestions,
  ...roadTrafficSignsQuestions,
  ...documentsQuestions,
  ...incidentsQuestions,
  ...vehicleLoadingQuestions,
];

export function getQuestionsByTopic(topic: string): TheoryQuestion[] {
  return ALL_QUESTIONS.filter((q) => q.topic === topic);
}

export function getRandomQuestions(count: number, fromTopic?: string): TheoryQuestion[] {
  const pool = fromTopic ? getQuestionsByTopic(fromTopic) : ALL_QUESTIONS;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export const TOPIC_ICONS: Record<string, string> = {
  "Alertness": "👁️",
  "Attitude": "🤝",
  "Safety and Your Vehicle": "🚗",
  "Safety Margins": "📏",
  "Hazard Awareness": "⚠️",
  "Vulnerable Road Users": "🚶",
  "Other Types of Vehicle": "🚛",
  "Vehicle Handling": "🛞",
  "Motorway Rules": "🛣️",
  "Rules of the Road": "📋",
  "Road and Traffic Signs": "🚦",
  "Documents": "📄",
  "Incidents, Accidents and Emergencies": "🚨",
  "Vehicle Loading": "📦",
};
