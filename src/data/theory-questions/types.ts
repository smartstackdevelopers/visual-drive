export interface TheoryQuestion {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  signKey?: string;
}

export const THEORY_TOPICS = [
  "Alertness",
  "Attitude",
  "Safety and Your Vehicle",
  "Safety Margins",
  "Hazard Awareness",
  "Vulnerable Road Users",
  "Other Types of Vehicle",
  "Vehicle Handling",
  "Motorway Rules",
  "Rules of the Road",
  "Road and Traffic Signs",
  "Documents",
  "Incidents, Accidents and Emergencies",
  "Vehicle Loading",
] as const;

export type TheoryTopic = typeof THEORY_TOPICS[number];

export const MOCK_TEST_COUNT = 50;
export const MOCK_PASS_MARK = 43;
