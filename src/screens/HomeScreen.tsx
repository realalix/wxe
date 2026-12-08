import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp, dayKey, lastPerformance } from "../store/AppContext";
import { Card, SectionHeader, ProgressRing, ProBadge } from "../components/ui";
import { colors, spacing, radii, fontSize, hexToRgba } from "../theme";
import { WORKOUT_PLANS } from "../data/plans";
import { EXERCISES } from "../data/exercises";

export default function HomeScreen({ navigation }: { navigation?: any }) {
  const { state, isPro, startSession } = useApp();
  const { profile, workouts, prs, tier, proExpiresAt } = state;
  const isProActive = isPro;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = profile.name.trim().split(" ")[0] || "Athlete";

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  const weekKeys = new Set(
    workouts
      .filter((w) => new Date(w.startedAt) >= weekAgo)
      .map((w) => dayKey(new Date(w.startedAt))),
  );
  const workoutsThisWeek = weekKeys.size;

  const latest = workouts[0];
  let suggestion: string | null = null;
  if (latest) {
    for (const we of latest.exercises) {
      const perf = lastPerformance(state, we.exerciseId);
      const ex = EXERCISES.find((e) => e.id === we.exerciseId);
      const doneSets = we.sets.filter((s) => s.done && (s.reps != null || s.weight != null));
      const last = doneSets[doneSets.length - 1];
      const target = ex?.pro ? 6 : 8;
      const hit = last.reps != null && last.reps >= target;
      if (perf && hit && last) {
        const exName = ex?.name ?? "Exercise";
        suggestion =
          perf.weight != null
            ? `${exName}: bump to ${perf.weight + 2.5}kg x ${(perf.reps ?? last.reps ?? 0) + 2} reps next session`
            : `${exName}: add ${(perf.reps ?? last.reps ?? 0) + 2} reps next time`;
      }
    }
  }

  const recommendedPlan = () => {
    if (profile.goal === "yoga") {
      return { id: "flow_morning_vinyasa", title: "Morning Vinyasa", sub: "Yoga Flow", icon: "flower" };
    }
    if (tier === "pro" && proExpiresAt && proExpiresAt > Date.now()) {
      return profile.goal === "fatloss"
        ? { id: "plan_hiit", title: "HIIT Burn", sub: "Conditioning", icon: "flame" }
        : { id: "plan_full_body", title: "Full Body Strength", sub: "Strength", icon: "barbell" };
    }
    return { id: "plan_home_starter", title: "Home Foundations", sub: "Strength", icon: "home" };
  };

  const rec = recommendedPlan();

  const startRecommended = () => {
    if (rec.id.startsWith("flow_")) {
      navigation.navigate("MainTabs", { screen: "Yoga", params: { flowId: rec.id } });
      return;
    }
    startSession(rec.id);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.name}>{firstName}</Text>
          </View>
          <TouchableOpacity style={styles.avatarBtn} onPress={() => navigation.navigate("Profile")}>
            <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
          </TouchableOpacity>
        </View>

        <Card style={styles.streakCard}>
          <View style={styles.streakLeft}>
            <View style={styles.streakFlameWrap}>
              <Ionicons name="flame" size={30} color="#fb923c" />
            </View>
            <View>
              <Text style={styles.streakCount}>{profile.streak}</Text>
              <Text style={styles.streakLabel}>day streak</Text>
            </View>
          </View>
          <View style={styles.streakRight}>
            <Text style={styles.streakWeekText}>{workoutsThisWeek} workouts this week</Text>
            <Text style={styles.streakSubText}>
              {profile.freezes > 0 ? `${profile.freezes} streak freeze${profile.freezes > 1 ? "s" : ""} available` : "No freezes — train daily"}
            </Text>
          </View>
        </Card>

        <SectionHeader title="Today's Plan" subtitle="Adaptive to your goal" />
        <TouchableOpacity style={styles.recommendCard} onPress={startRecommended}>
          <View style={styles.recommendIconWrap}>
            {rec.id.startsWith("flow_") ? (
              <Ionicons name="flower" size={24} color={colors.primary} />
            ) : (
              <Ionicons name={rec.id === "plan_hiit" ? "flame" : rec.id === "plan_home_starter" ? "home" : "barbell"} size={24} color={colors.primary} />
            )}
          </View>
          <View style={styles.recommendText}>
            <Text style={styles.recommendTitle}>{rec.title}</Text>
            <Text style={styles.recommendSub}>{rec.sub}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
        </TouchableOpacity>

        {suggestion ? (
          <Card style={styles.suggestionCard}>
            <View style={styles.suggestionRow}>
              <Ionicons name="trending-up" size={20} color={colors.primary} />
              <Text style={styles.suggestionText}>{suggestion}</Text>
            </View>
          </Card>
        ) : null}

        <SectionHeader title="Quick Stats" />
        <View style={styles.quickStatsRow}>
          <Card style={styles.quickStatCard}>
            <Text style={styles.quickStatValue}>{prs.length}</Text>
            <Text style={styles.quickStatLabel}>Personal records</Text>
          </Card>
          <Card style={styles.quickStatCard}>
            <Text style={styles.quickStatValue}>{state.waterIntake}</Text>
            <Text style={styles.quickStatLabel}>Water (oz)</Text>
          </Card>
          <Card style={styles.quickStatCard}>
            <Text style={styles.quickStatValue}>{state.steps}</Text>
            <Text style={styles.quickStatLabel}>Steps</Text>
          </Card>
        </View>

        <SectionHeader title="Train" subtitle="Pick a modality" />
        <View style={styles.quickGrid}>
          <TouchableOpacity style={styles.quickTile} onPress={() => navigation.navigate("MainTabs", { screen: "Workouts" })}>
            <View style={styles.quickTileIcon}>
              <Ionicons name="barbell" size={22} color={colors.primary} />
            </View>
            <Text style={styles.quickTileLabel}>Workouts</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickTile} onPress={() => navigation.navigate("MainTabs", { screen: "Yoga" })}>
            <View style={styles.quickTileIcon}>
              <Ionicons name="time" size={22} color={colors.accent} />
            </View>
            <Text style={styles.quickTileLabel}>Yoga</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickTile} onPress={() => navigation.navigate("MainTabs", { screen: "Progress" })}>
            <View style={styles.quickTileIcon}>
              <Ionicons name="calendar" size={22} color={colors.success} />
            </View>
            <Text style={styles.quickTileLabel}>Progress</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickTile} onPress={() => navigation.navigate("ExerciseLibrary")}>
            <View style={styles.quickTileIcon}>
              <Ionicons name="list" size={22} color={colors.warning} />
            </View>
            <Text style={styles.quickTileLabel}>Exercises</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.xl },
  greeting: { color: colors.textDim, fontSize: fontSize.sm, fontWeight: "600" },
  name: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800" },
  avatarBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface2, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border },
  avatarText: { color: colors.primary, fontSize: fontSize.lg, fontWeight: "800" },
  streakCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg },
  streakLeft: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  streakFlameWrap: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(251,146,60,0.12)", alignItems: "center", justifyContent: "center" },
  streakCount: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800" },
  streakLabel: { color: colors.textDim, fontSize: fontSize.sm },
  streakRight: { marginLeft: "auto", alignItems: "flex-end" },
  streakWeekText: { color: colors.text, fontSize: fontSize.md, fontWeight: "700" },
  streakSubText: { color: colors.textFaint, fontSize: fontSize.sm, marginTop: 2 },
  recommendCard: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.md },
  recommendIconWrap: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.primaryDim, alignItems: "center", justifyContent: "center" },
  recommendText: { flex: 1 },
  recommendTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  recommendSub: { color: colors.textDim, fontSize: fontSize.sm, marginTop: 2 },
  suggestionCard: { backgroundColor: colors.accentDim, borderWidth: 1, borderColor: hexToRgba(colors.accent, 0.35), borderRadius: radii.lg, padding: spacing.lg },
  suggestionRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  suggestionText: { color: colors.text, fontSize: fontSize.sm, fontWeight: "600", flex: 1 },
  quickStatsRow: { flexDirection: "row", gap: spacing.md },
  quickStatCard: { flex: 1, alignItems: "center", paddingVertical: spacing.lg, paddingHorizontal: spacing.sm },
  quickStatValue: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800" },
  quickStatLabel: { color: colors.textDim, fontSize: fontSize.xs, marginTop: 2, textAlign: "center" },
  quickGrid: { flexDirection: "row", gap: spacing.md },
  quickTile: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, alignItems: "center" },
  quickTileIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.surface2, alignItems: "center", justifyContent: "center", marginBottom: spacing.sm },
  quickTileLabel: { color: colors.text, fontSize: fontSize.sm, fontWeight: "700" },
});
