export type Tier = "free" | "pro";
export type Goal = "strength" | "fatloss" | "general" | "yoga" | "muscle";
export type MuscleGroup =
  | "chest"
  | "back"
  | "shoulders"
  | "arms"
  | "legs"
  | "glutes"
  | "core"
  | "cardio"
  | "fullbody";
export type Equipment =
  | "barbell"
  | "dumbbell"
  | "bodyweight"
  | "machine"
  | "rope"
  | "kettlebell"
  | "none";
export type ExerciseType = "strength" | "cardio" | "flexibility";
export type Level = "beginner" | "intermediate" | "advanced";

export interface Exercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  type: ExerciseType;
  equipment: Equipment;
  level: Level;
  calories: number;
  pro: boolean;
  instructions: string[];
  tips: string[];
}

export interface ExerciseSet {
  id: string;
  reps: number | null;
  weight: number | null;
  done: boolean;
}

export interface WorkoutExercise {
  exerciseId: string;
  sets: ExerciseSet[];
}

export type PlanType = "strength" | "hiit" | "cardio" | "mixed";

export interface WorkoutPlan {
  id: string;
  title: string;
  type: PlanType;
  goal: Goal | "all";
  daysPerWeek: number;
  level: Level;
  description: string;
  exercises: WorkoutExercise[];
  pro: boolean;
  tag?: string;
}

export interface YogaFlowStep {
  pose: string;
  duration: number;
  cue: string;
}

export interface YogaFlow {
  id: string;
  title: string;
  category: "vinyasa" | "hatha" | "power" | "yin" | "restorative" | "weightloss";
  minutes: number;
  level: Level;
  description: string;
  steps: YogaFlowStep[];
  pro: boolean;
}

export interface WorkoutSession {
  id: string;
  planId: string;
  planTitle: string;
  startedAt: number;
  finishedAt: number;
  exercises: WorkoutExercise[];
}

export interface PR {
  id: string;
  exerciseId: string;
  value: number;
  reps: number;
  date: number;
}

export interface BodyMeasurement {
  id: string;
  date: string;
  weight: number | null;
  chest: number | null;
  waist: number | null;
  hips: number | null;
}

export interface UserProfile {
  name: string;
  goal: Goal;
  streak: number;
  lastWorkoutDate: string;
  freezes: number;
  joinedAt: string;
}

export interface AppState {
  profile: UserProfile;
  tier: Tier;
  proExpiresAt: number | null;
  workouts: WorkoutSession[];
  prs: PR[];
  measurements: BodyMeasurement[];
  waterIntake: number;
  steps: number;
}
