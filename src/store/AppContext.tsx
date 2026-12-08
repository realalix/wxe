import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, BodyMeasurement, PR, UserProfile, WorkoutSession } from "../types";
import { WORKOUT_PLANS } from "../data/plans";
import { EXERCISES } from "../data/exercises";

const STORAGE_KEY = "fitforge_state_v1";

export type Action =
  | { type: "HYDRATE"; state: AppState }
  | { type: "COMPLETE_WORKOUT"; session: WorkoutSession }
  | { type: "ADD_MEASUREMENT"; measurement: BodyMeasurement }
  | { type: "SET_WATER"; water: number }
  | { type: "SET_STEPS"; steps: number }
  | { type: "UPGRADE"; proExpiresAt: number }
  | { type: "SET_PROFILE"; profile: UserProfile }
  | { type: "RESET" };

export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function newState(): AppState {
  return {
    profile: { name: "Athlete", goal: "general", streak: 0, lastWorkoutDate: "", freezes: 0, joinedAt: dayKey() },
    tier: "free",
    proExpiresAt: null,
    workouts: [],
    prs: [],
    measurements: [],
    waterIntake: 0,
    steps: 0,
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "HYDRATE":
      return action.state;
    case "SET_PROFILE":
      return { ...state, profile: action.profile };
    case "RESET":
      return newState();
    case "UPGRADE":
      return { ...state, tier: "pro", proExpiresAt: action.proExpiresAt };
    case "SET_WATER":
      return { ...state, waterIntake: action.water };
    case "SET_STEPS":
      return { ...state, steps: action.steps };
    case "ADD_MEASUREMENT":
      return { ...state, measurements: [...state.measurements, action.measurement] };
    case "COMPLETE_WORKOUT": {
      const today = dayKey();
      const yesterday = yesterdayKey();
      const extendsStreak =
        state.profile.lastWorkoutDate === yesterday
          ? state.profile.streak + 1
          : state.profile.lastWorkoutDate === today
            ? state.profile.streak
            : 1;
      const profile: UserProfile = {
        ...state.profile,
        streak: extendsStreak,
        lastWorkoutDate: today,
      };
      const sessions = [action.session, ...state.workouts].slice(0, 50);
      return { ...state, profile, workouts: sessions };
    }
    default:
      return state;
  }
}

export function lastPerformance(state: AppState, exerciseId: string) {
  for (let i = state.workouts.length - 1; i >= 0; i--) {
    const session = state.workouts[i];
    const we = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (!we) continue;
    const doneSets = we.sets.filter((s) => s.done && (s.reps != null || s.weight != null));
    if (doneSets.length > 0) {
      const last = doneSets[doneSets.length - 1];
      return { weight: last.weight, reps: last.reps };
    }
  }
  return null;
}

export function bestSetVolume(weight: number | null, reps: number | null) {
  if (weight == null || reps == null) return null;
  return weight * reps;
}

export interface StoreValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  isPro: boolean;
  proActive: boolean;
  startSession: (planId: string) => WorkoutSession | null;
  startQuickSession: (kind: "amrap" | "emom") => WorkoutSession | null;
  finishSession: (session: WorkoutSession) => { pr?: PR; suggestion?: string } | null;
  addMeasurement: (m: BodyMeasurement) => void;
  setWater: (water: number) => void;
  setSteps: (steps: number) => void;
  upgrade: () => void;
  updateProfile: (profile: UserProfile) => void;
}

const AppContext = createContext<StoreValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, newState());

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          try {
            dispatch({ type: "HYDRATE", state: JSON.parse(raw) as AppState });
          } catch {
            /* corrupted storage -> keep default */
          }
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [state]);

  const value = useMemo<StoreValue>(() => {
    const proActive = state.tier === "pro" && (state.proExpiresAt ?? 0) > Date.now();
    const isPro = proActive;
    return {
      state,
      dispatch,
      isPro,
      proActive,
      startSession: (planId) => {
        const plan = WORKOUT_PLANS.find((p) => p.id === planId);
        if (!plan) return null;
        const session = {
          id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          planId: plan.id,
          planTitle: plan.title,
          startedAt: Date.now(),
          finishedAt: Date.now(),
          exercises: plan.exercises.map((e) => ({
            exerciseId: e.exerciseId,
            sets: e.sets.map((s) => ({ ...s })),
          })),
        };
        return session;
      },
      startQuickSession: (kind) => {
        const baseSets = (reps: number, weight: number | null) => [
          { id: "s1", reps, weight, done: false },
          { id: "s2", reps, weight, done: false },
          { id: "s3", reps, weight, done: false },
        ];
        let exercises;
        if (kind === "amrap") {
          exercises = [
            { exerciseId: "ex_pushup", sets: baseSets(8, null) },
            { exerciseId: "ex_goblet_squat", sets: baseSets(12, null) },
            { exerciseId: "ex_plank", sets: baseSets(30, null) },
            { exerciseId: "ex_lunge", sets: baseSets(10, null) },
            { exerciseId: "ex_burpee", sets: baseSets(6, null) },
          ];
        } else {
          exercises = [
            { exerciseId: "ex_pushup", sets: baseSets(6, null) },
            { exerciseId: "ex_kettlebell_swing", sets: baseSets(15, 16) },
            { exerciseId: "ex_jump_rope", sets: baseSets(30, null) },
            { exerciseId: "ex_mountain_climber", sets: baseSets(20, null) },
            { exerciseId: "ex_burpee", sets: baseSets(6, null) },
          ];
        }
        return {
          id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          planId: `quick_${kind}`,
          planTitle: kind === "amrap" ? "Quick AMRAP" : "Quick EMOM",
          startedAt: Date.now(),
          finishedAt: Date.now(),
          exercises,
        };
      },
      finishSession: (session) => {
        const finished: WorkoutSession = { ...session, finishedAt: Date.now() };
        const prs = [...state.prs];
        const suggestions: string[] = [];
        for (const we of finished.exercises) {
          const ex = EXERCISES.find((e) => e.id === we.exerciseId);
          const doneSets = we.sets.filter((s) => s.done && (s.reps != null || s.weight != null));
          if (doneSets.length === 0) continue;
          const last = doneSets[doneSets.length - 1];
          const volume = last.weight != null && last.reps != null ? last.weight * last.reps : null;
          const prevBest = prs.find((p) => p.exerciseId === we.exerciseId);
          if (volume != null && (!prevBest || volume > prevBest.value)) {
            const pr: PR = {
              id: `pr_${Date.now()}`,
              exerciseId: we.exerciseId,
              value: volume,
              reps: last.reps ?? 0,
              date: Date.now(),
            };
            prs.unshift(pr);
          }
          const perf = lastPerformance(state, we.exerciseId);
          const target = ex?.pro ? 6 : 8;
          const hitTarget = last.reps != null && last.reps >= target;
          if (perf && hitTarget) {
            const nextWeight = perf.weight != null ? perf.weight + 2.5 : null;
            const nextReps = perf.reps != null ? perf.reps + 2 : null;
            suggestions.push(
              nextWeight != null
                ? `${ex?.name ?? we.exerciseId}: increase to ${nextWeight}kg x ${nextReps ?? last.reps} reps`
                : `${ex?.name ?? we.exerciseId}: add ${nextReps ?? last.reps} reps`,
            );
          }
        }
        dispatch({ type: "COMPLETE_WORKOUT", session: finished });
        return { pr: prs[0], suggestion: suggestions[0] };
      },
      addMeasurement: (measurement) => dispatch({ type: "ADD_MEASUREMENT", measurement }),
      setWater: (water) => dispatch({ type: "SET_WATER", water }),
      setSteps: (steps) => dispatch({ type: "SET_STEPS", steps }),
      upgrade: () => dispatch({ type: "UPGRADE", proExpiresAt: Date.now() + 30 * 24 * 3600 * 1000 }),
      updateProfile: (profile) => dispatch({ type: "SET_PROFILE", profile }),
    };
  }, [state]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): StoreValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
