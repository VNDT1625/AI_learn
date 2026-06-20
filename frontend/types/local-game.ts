export type SelectedPlace = {
  lat?: number;
  lng?: number;
  address?: string;
  placeName?: string;
};

export type LocalGameQuestion = {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
};

export type LocalGameMotion =
  | "wave"
  | "walk"
  | "point"
  | "warn"
  | "celebrate"
  | "thinking";

export type GeminiPlaceAnalysis = {
  sceneType:
    | "school_gate"
    | "crosswalk"
    | "intersection"
    | "park"
    | "bus_stop"
    | "street"
    | "unknown";
  summary: string;
  childPerspective: string;
  visibleObjects: string[];
  trafficRisks: string[];
  safeActions: string[];
  lessonTitle: string;
  lessonObjective: string;
  questions: LocalGameQuestion[];
  motionPlan: {
    character: string;
    motion: LocalGameMotion;
    text: string;
  }[];
};

export type GeneratedLocalGameScene = {
  id: string;
  place: SelectedPlace;
  backgroundImageUrl?: string;
  source: "gemini" | "openrouter" | "fallback";
  analysis: GeminiPlaceAnalysis;
};

export type AnalyzeLocalPlaceResponse = {
  scene: GeneratedLocalGameScene;
  cached: boolean;
};
