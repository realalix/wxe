import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import { useApp } from "../store/AppContext";
import { Card, ProBadge } from "../components/ui";
import { EXERCISES, MUSCLE_LABELS } from "../data/exercises";
import { colors, spacing, radii, fontSize, hexToRgba } from "../theme";

export default function ExerciseDetailScreen({ navigation }: { navigation?: any }) {
  const route = useRoute();
  const params = (route.params ?? {}) as any;
  const exerciseId = (params.exerciseId as string) || "ex_pushup";
  const exercise = EXERCISES.find((e) => e.id === exerciseId) ?? EXERCISES[0];
  const { isPro, state, startQuickSession } = useApp();

  const start = () => {
    navigation?.navigate("WorkoutSession", { exerciseId: exercise.id });
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation?.goBack()}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Exercise</Text>
          <View style={styles.iconBtn} />
        </View>
        <Card>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{exercise.name}</Text>
            {exercise.pro ? <ProBadge /> : null}
          </View>
          <Text style={styles.meta}>
            {MUSCLE_LABELS[exercise.muscle]} · {exercise.type} · {exercise.equipment} · {exercise.level}
          </Text>
          <View style={styles.metaRow}>
            <Text style={styles.kcal}>~{exercise.calories} kcal / session</Text>
            <Text style={styles.kcal}>{state.tier === "free" && exercise.pro ? "Pro exercise" : "Available"}</Text>
          </View>
        </Card>
        <Text style={styles.sectionTitle}>How to perform</Text>
        <Card>
          {exercise.instructions.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={styles.stepNum}>{i + 1}</View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </Card>
        <Text style={styles.sectionTitle}>Tips</Text>
        <Card>
          {exercise.tips.map((tip, i) => (
            <View key={i} style={styles.stepRow}>
              <Ionicons name="sparkles" size={16} color={colors.primary} />
              <Text style={styles.stepText}>{tip}</Text>
            </View>
          ))}
        </Card>
        <TouchableOpacity style={styles.startBtn} onPress={start}>
          <Ionicons name="play" size={18} color="#0a0a0f" />
          <Text style={styles.startBtnText}>Start Exercise</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.lg },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  nameRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800" },
  meta: { color: colors.textDim, fontSize: fontSize.md, marginTop: spacing.xs },
  metaRow: { flexDirection: "row", gap: spacing.md, marginTop: spacing.md },
  kcal: { color: colors.primary, fontSize: fontSize.sm, fontWeight: "700" },
  sectionTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800", marginTop: spacing.xl, marginBottom: spacing.md },
  stepRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md, marginBottom: spacing.md },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primaryDim, alignItems: "center", justifyContent: "center" },
  stepText: { color: colors.textDim, fontSize: fontSize.md, flex: 1, lineHeight: 22 },
  startBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, backgroundColor: colors.primary, borderRadius: radii.lg, paddingVertical: spacing.lg, marginTop: spacing.xl },
  startBtnText: { color: "#0a0a0f", fontWeight: "800", fontSize: fontSize.lg },
});
