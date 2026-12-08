import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../store/AppContext";
import { Card, ProBadge, LockedGate } from "../components/ui";
import { WORKOUT_PLANS } from "../data/plans";
import { colors, spacing, radii, fontSize } from "../theme";
import { WorkoutPlan } from "../types";

type Filter = "all" | "strength" | "conditioning";

export default function WorkoutsScreen({ navigation }: { navigation?: any }) {
  const { state, isPro, startSession, startQuickSession } = useApp();
  const [filter, setFilter] = React.useState<Filter>("all");
  const [lockedPlan, setLockedPlan] = React.useState<WorkoutPlan | null>(null);

  const plans = WORKOUT_PLANS.filter((p) => {
    if (filter === "all") return true;
    if (filter === "strength") return p.type === "strength";
    return p.type === "hiit" || p.type === "cardio" || p.type === "mixed";
  });

  const startPlan = (plan: WorkoutPlan) => {
    if (!plan.pro || isPro) {
      navigation.navigate("WorkoutSession", { planId: plan.id });
      return;
    }
    setLockedPlan(plan);
  };

  const startQuick = (kind: "amrap" | "emom") => {
    const session = startQuickSession(kind);
    if (session) navigation.navigate("WorkoutSession", { session });
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Train</Text>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate("ExerciseLibrary")}>
            <Ionicons name="list" size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.quickRow}>
          <TouchableOpacity style={[styles.quickCard, styles.quickCardAmrap]} onPress={() => startQuick("amrap")}>
            <Ionicons name="barbell" size={20} color={colors.primary} />
            <Text style={styles.quickCardText}>Quick AMRAP</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, styles.quickCardEmom]} onPress={() => startQuick("emom")}>
            <Ionicons name="flame" size={20} color={colors.accent} />
            <Text style={styles.quickCardText}>Quick EMOM</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.filterRow}>
          {(["all", "strength", "conditioning"] as Filter[]).map((f) => (
            <TouchableOpacity key={f} style={[styles.chip, filter === f && styles.chipActive]} onPress={() => setFilter(f)}>
              <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
                {f === "all" ? "All" : f === "strength" ? "Strength" : "Conditioning"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {plans.map((plan) => (
          <TouchableOpacity key={plan.id} style={styles.planCard} onPress={() => startPlan(plan)}>
            <View style={styles.planHeader}>
              <Text style={styles.planTitle}>{plan.title}</Text>
              {plan.pro ? <ProBadge /> : null}
            </View>
            <Text style={styles.planDesc}>{plan.description}</Text>
            <View style={styles.planMetaRow}>
              <Text style={styles.planMeta}>{plan.daysPerWeek} days/week</Text>
              <Text style={styles.planMeta}>{plan.level}</Text>
              <Text style={styles.planMeta}>{plan.exercises.length} exercises</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <LockedGate feature={lockedPlan ? `${lockedPlan.title} workout plan` : undefined} onUpgrade={() => navigation.navigate("Profile")} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.lg },
  title: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800" },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  quickRow: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.lg },
  quickCard: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg },
  quickCardAmrap: { borderColor: "rgba(184,245,66,0.35)" },
  quickCardEmom: { borderColor: "rgba(167,139,250,0.35)" },
  quickCardText: { color: colors.text, fontSize: fontSize.md, fontWeight: "700" },
  filterRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  chip: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingHorizontal: spacing.md, paddingVertical: 8 },
  chipActive: { backgroundColor: colors.primaryDim, borderColor: "rgba(184,245,66,0.5)" },
  chipText: { color: colors.textDim, fontSize: fontSize.sm, fontWeight: "600" },
  chipTextActive: { color: colors.primary },
  planCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.md },
  planHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  planTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  planDesc: { color: colors.textDim, fontSize: fontSize.sm, marginTop: spacing.xs },
  planMetaRow: { flexDirection: "row", marginTop: spacing.md, gap: spacing.md },
  planMeta: { color: colors.textFaint, fontSize: fontSize.xs, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5 },
});
