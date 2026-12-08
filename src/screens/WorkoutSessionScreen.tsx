import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useApp, dayKey } from "../store/AppContext";
import { Card } from "../components/ui";
import { WORKOUT_PLANS } from "../data/plans";
import { EXERCISES } from "../data/exercises";
import { colors, spacing, radii, fontSize } from "../theme";
import { WorkoutSession, WorkoutExercise, ExerciseSet } from "../types";
import { useRoute } from "@react-navigation/native";

export default function WorkoutSessionScreen() {
  const route = useRoute();
  const params = (route.params ?? {}) as any;
  const { startSession, finishSession } = useApp();
  const [session, setSession] = React.useState<WorkoutSession | null>(() => {
    if (params.session) return params.session;
    if (params.planId) return startSession(params.planId);
    if (params.exerciseId) {
      const ex = EXERCISES.find((e) => e.id === params.exerciseId);
      const reps = ex?.pro ? 6 : 8;
      const sets: ExerciseSet[] = [
        { id: "s1", reps, weight: null, done: false },
        { id: "s2", reps, weight: null, done: false },
        { id: "s3", reps, weight: null, done: false },
      ];
      return {
        id: `s_${Date.now()}`,
        planId: `single_${params.exerciseId}`,
        planTitle: ex?.name ?? "Exercise",
        startedAt: Date.now(),
        finishedAt: Date.now(),
        exercises: [{ exerciseId: params.exerciseId, sets }],
      };
    }
    return null;
  });
  const [elapsed, setElapsed] = React.useState(0);
  const [restOpen, setRestOpen] = React.useState(false);
  const [restSeconds, setRestSeconds] = React.useState(90);
  const [restPaused, setRestPaused] = React.useState(false);
  const [finishResult, setFinishResult] = React.useState<{ pr?: any; suggestion?: string } | null>(null);

  React.useEffect(() => {
    if (!session) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [session]);

  React.useEffect(() => {
    if (restOpen && !restPaused) {
      const t = setInterval(() => setRestSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
      return () => clearInterval(t);
    }
  }, [restOpen, restPaused]);

  if (!session) {
    return (
      <View style={styles.screen}>
        <Text style={styles.empty}>No session selected.</Text>
      </View>
    );
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");
  const finish = () => {
    const result = finishSession(session);
    setFinishResult(result);
  };

  const toggleSet = (exIndex: number, setId: string) => {
    setSession((prev) => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((we, i) => {
        if (i !== exIndex) return we;
        const sets = we.sets.map((s) =>
          s.id === setId ? { ...s, done: !s.done, reps: s.reps ?? 8, weight: s.weight ?? null } : s,
        );
        return { ...we, sets };
      });
      return { ...prev, exercises };
    });
  };

  const addSet = (exIndex: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((we, i) => {
        if (i !== exIndex) return we;
        const last = we.sets[we.sets.length - 1];
        const ns: ExerciseSet = { id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, reps: last?.reps ?? 8, weight: last?.weight ?? null, done: false };
        return { ...we, sets: [...we.sets, ns] };
      });
      return { ...prev, exercises };
    });
  };

  const completeExercise = (exIndex: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((we, i) => {
        if (i !== exIndex) return we;
        const sets = we.sets.map((s) => (s.done ? { ...s } : { ...s, done: true, reps: s.reps ?? 8, weight: s.weight ?? null }));
        return { ...we, sets };
      });
      return { ...prev, exercises };
    });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <Text style={styles.topBarTitle}>{session.planTitle}</Text>
          <Text style={styles.topBarTimer}>{mm}:{ss}</Text>
        </View>
        <TouchableOpacity style={styles.finishBtn} onPress={finish}>
          <Text style={styles.finishBtnText}>Finish</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.restBtnTop} onPress={() => { setRestSeconds(90); setRestOpen(true); }}>
          <Ionicons name="time" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {session.exercises.map((we, exIndex) => {
          const ex = EXERCISES.find((e) => e.id === we.exerciseId);
          return (
            <Card key={exIndex}>
              <View style={styles.exHeader}>
                <Text style={styles.exName}>{ex?.name ?? we.exerciseId}</Text>
                <TouchableOpacity style={styles.addSetBtn} onPress={() => addSet(exIndex)}>
                  <Ionicons name="add" size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.exMeta}>
                {ex ? `${ex.muscle} · ${ex.level}` : ""} · {we.sets.length} set{we.sets.length > 1 ? "s" : ""}
              </Text>
              {we.sets.map((s, sIndex) => (
                <TouchableOpacity key={s.id} style={styles.setRow} onPress={() => toggleSet(exIndex, s.id)}>
                  <View style={[styles.setCheck, s.done && styles.setCheckDone]}>
                    {s.done ? <Ionicons name="checkmark" size={14} color="#0a0a0f" /> : null}
                  </View>
                  <Text style={[styles.setText, s.done && styles.setTextDone]}>
                    Set {sIndex + 1}
                  </Text>
                  <Text style={styles.setValue}>
                    {s.done && (s.reps != null || s.weight != null) ? `${s.reps ?? "-"} reps${s.weight != null ? ` x ${s.weight}kg` : ""}` : "—"}
                  </Text>
                </TouchableOpacity>
              ))}
            </Card>
          );
        })}
        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal transparent animationType="slide" visible={restOpen} onRequestClose={() => setRestOpen(false)}>
        <View style={styles.restOverlay}>
          <Text style={styles.restTitle}>Rest</Text>
          <Text style={styles.restTime}>{Math.floor(restSeconds / 60)}:{String(restSeconds % 60).padStart(2, "0")}</Text>
          <View style={styles.restRow}>
            <TouchableOpacity style={styles.restBtn} onPress={() => setRestSeconds(90)}>
              <Ionicons name="refresh" size={18} color={colors.textDim} />
              <Text style={styles.restBtnText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.restBtn}
              onPress={() => {
                setRestPaused((p) => !p);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }}
            >
              {restPaused ? <Ionicons name="play" size={18} color={colors.primary} /> : <Ionicons name="pause" size={18} color={colors.primary} />}
              <Text style={styles.restBtnText}>{restPaused ? "Resume" : "Pause"}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.restBtn, styles.restSkip]} onPress={() => setRestOpen(false)}>
              <Ionicons name="close" size={18} color={colors.textDim} />
              <Text style={styles.restBtnText}>Skip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal transparent animationType="fade" visible={!!finishResult} onRequestClose={() => setFinishResult(null)}>
        <View style={styles.restOverlay}>
          <Ionicons name="trophy" size={40} color={colors.primary} />
          <Text style={styles.lockTitle}>Session Complete</Text>
          {finishResult?.pr ? <Text style={styles.lockText}>New personal record logged for {finishResult.pr.exerciseId}.</Text> : <Text style={styles.lockText}>Great work! Session saved.</Text>}
          {finishResult?.suggestion ? <Text style={styles.lockSub}>{finishResult.suggestion}</Text> : null}
          <TouchableOpacity style={styles.lockButton} onPress={() => setFinishResult(null)}>
            <Text style={styles.lockButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.md },
  topBarLeft: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  topBarTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  topBarTimer: { color: colors.primary, fontSize: fontSize.xl, fontWeight: "800", fontVariant: ["tabular-nums"] },
  finishBtn: { backgroundColor: colors.primary, borderRadius: radii.md, paddingHorizontal: spacing.lg, paddingVertical: 10 },
  finishBtnText: { color: "#0a0a0f", fontWeight: "800", fontSize: fontSize.md },
  restBtnTop: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface2, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  exHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  exName: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  addSetBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surface2, alignItems: "center", justifyContent: "center" },
  exMeta: { color: colors.textDim, fontSize: fontSize.sm, marginTop: spacing.xs },
  setRow: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface2, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.sm },
  setCheck: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.textFaint, alignItems: "center", justifyContent: "center" },
  setCheckDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  setText: { color: colors.textDim, fontSize: fontSize.sm, fontWeight: "700", marginLeft: spacing.sm },
  setTextDone: { color: colors.text },
  setValue: { marginLeft: "auto", color: colors.text, fontSize: fontSize.sm, fontWeight: "700" },
  empty: { color: colors.text, textAlign: "center", marginTop: spacing.xxl },
  lockOverlay: { flex: 1, backgroundColor: "rgba(4,4,10,0.9)", justifyContent: "center", alignItems: "center" },
  lockCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.xl, padding: spacing.xl, alignItems: "center" },
  lockTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  lockText: { color: colors.textDim, fontSize: fontSize.md, textAlign: "center" },
  lockSub: { color: colors.textFaint, fontSize: fontSize.sm, textAlign: "center", marginTop: spacing.xs, marginBottom: spacing.lg },
  lockButton: { backgroundColor: colors.primary, borderRadius: radii.md, paddingVertical: 14, paddingHorizontal: spacing.xxl, alignItems: "center" },
  lockButtonText: { color: "#0a0a0f", fontWeight: "800", fontSize: fontSize.md },
  restOverlay: { flex: 1, backgroundColor: "rgba(4,4,10,0.95)", justifyContent: "center", alignItems: "center" },
  restTitle: { color: colors.textDim, fontSize: fontSize.md, fontWeight: "700" },
  restTime: { color: colors.primary, fontSize: fontSize.hero, fontWeight: "800", marginVertical: spacing.lg, fontVariant: ["tabular-nums"] },
  restRow: { flexDirection: "row", gap: spacing.md },
  restBtn: { backgroundColor: colors.surface2, borderRadius: radii.md, paddingVertical: 12, paddingHorizontal: spacing.lg, alignItems: "center" },
  restSkip: { borderWidth: 1, borderColor: colors.border },
  restBtnText: { color: colors.text, fontSize: fontSize.sm, fontWeight: "700", marginTop: 4 },
});
