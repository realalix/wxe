import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp, dayKey } from "../store/AppContext";
import { Card, ProBadge } from "../components/ui";
import { EXERCISES } from "../data/exercises";
import { colors, spacing, radii, fontSize } from "../theme";

export default function ProgressScreen() {
  const { state, isPro, addMeasurement } = useApp();
  const { workouts, prs, measurements } = state;

  const totalWorkouts = workouts.length;
  const totalVolume = workouts.reduce((sum, w) => {
    let v = 0;
    for (const we of w.exercises) {
      for (const s of we.sets) {
        if (s.done && s.weight != null && s.reps != null) v += s.weight * s.reps;
      }
    }
    return sum + v;
  }, 0);

  const weekDays: { label: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    const count = workouts.filter((w) => dayKey(new Date(w.startedAt)) === key).length;
    weekDays.push({ label: d.toLocaleDateString(undefined, { weekday: "narrow" }), count });
  }
  const maxCount = Math.max(1, ...weekDays.map((d) => d.count));

  const sortedMeasurements = [...measurements].sort((a, b) => (a.date < b.date ? 1 : -1));

  const [weight, setWeight] = React.useState("");
  const [chest, setChest] = React.useState("");
  const [waist, setWaist] = React.useState("");
  const [hips, setHips] = React.useState("");

  const saveMeasurement = () => {
    const w = parseFloat(weight);
    if (isNaN(w)) return;
    const measurement = {
      id: `m_${Date.now()}`,
      date: dayKey(),
      weight: w,
      chest: chest ? parseFloat(chest) : null,
      waist: waist ? parseFloat(waist) : null,
      hips: hips ? parseFloat(hips) : null,
    };
    addMeasurement(measurement);
    setWeight("");
    setChest("");
    setWaist("");
    setHips("");
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Progress</Text>
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Ionicons name="flame" size={18} color="#fb923c" />
            <Text style={styles.statValue}>{state.profile.streak}</Text>
            <Text style={styles.statLabel}>Streak</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="barbell" size={18} color={colors.primary} />
            <Text style={styles.statValue}>{totalWorkouts}</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="trophy" size={18} color={colors.warning} />
            <Text style={styles.statValue}>{prs.length}</Text>
            <Text style={styles.statLabel}>PRs</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="trending-up" size={18} color={colors.accent} />
            <Text style={styles.statValue}>{Math.round(totalVolume)}</Text>
            <Text style={styles.statLabel}>Volume kg</Text>
          </Card>
        </View>

        <Text style={styles.sectionTitle}>Last 7 days</Text>
        <Card>
          <View style={styles.chartRow}>
            {weekDays.map((d, i) => (
              <View key={i} style={styles.chartCol}>
                <View style={styles.chartBarTrack}>
                  <View style={[styles.chartBar, { height: d.count > 0 ? Math.max(8, (d.count / maxCount) * 70) : 4 }]} />
                </View>
                <Text style={styles.chartLabel}>{d.label}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Personal Records</Text>
        {prs.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No PRs yet — complete a workout to set your first record.</Text>
          </Card>
        ) : (
          prs.slice(0, 5).map((pr) => {
            const ex = EXERCISES.find((e) => e.id === pr.exerciseId);
            return (
              <Card key={pr.id} style={styles.prCard}>
                <Ionicons name="trophy" size={18} color={colors.warning} />
                <View style={styles.prText}>
                  <Text style={styles.prName}>{ex?.name ?? pr.exerciseId}</Text>
                  <Text style={styles.prSub}>{pr.reps} reps · {pr.value} kg</Text>
                </View>
              </Card>
            );
          })
        )}

        <Text style={styles.sectionTitle}>Body Measurements</Text>
        <Card>
          <View style={styles.measureRow}>
            <Text style={styles.measureLabel}>Weight</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={weight} onChangeText={setWeight} placeholder="kg" placeholderTextColor={colors.textFaint} />
          </View>
          <View style={styles.measureRow}>
            <Text style={styles.measureLabel}>Chest</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={chest} onChangeText={setChest} placeholder="cm" placeholderTextColor={colors.textFaint} />
          </View>
          <View style={styles.measureRow}>
            <Text style={styles.measureLabel}>Waist</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={waist} onChangeText={setWaist} placeholder="cm" placeholderTextColor={colors.textFaint} />
          </View>
          <View style={styles.measureRow}>
            <Text style={styles.measureLabel}>Hips</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={hips} onChangeText={setHips} placeholder="cm" placeholderTextColor={colors.textFaint} />
          </View>
          <TouchableOpacity style={styles.saveBtn} onPress={saveMeasurement}>
            <Text style={styles.saveBtnText}>Save measurement</Text>
          </TouchableOpacity>
        </Card>
        {sortedMeasurements.slice(0, 8).map((m) => (
          <Card key={m.id} style={styles.mCard}>
            <Ionicons name="scale" size={16} color={colors.textDim} />
            <Text style={styles.mText}>{m.weight ?? "-"} kg</Text>
            <Text style={styles.mSub}>{m.date}</Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  title: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800", marginBottom: spacing.lg },
  statsRow: { flexDirection: "row", gap: spacing.md },
  statCard: { flex: 1, alignItems: "center", paddingVertical: spacing.lg, paddingHorizontal: spacing.sm },
  statValue: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800", marginTop: spacing.xs },
  statLabel: { color: colors.textDim, fontSize: fontSize.xs, marginTop: 2 },
  sectionTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800", marginTop: spacing.xxl, marginBottom: spacing.md },
  chartRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", height: 110 },
  chartCol: { flex: 1, alignItems: "center", height: "100%", justifyContent: "flex-end" },
  chartBarTrack: { height: 70, justifyContent: "flex-end", alignItems: "center" },
  chartBar: { width: 18, borderRadius: 6, backgroundColor: colors.primary },
  chartLabel: { color: colors.textFaint, fontSize: fontSize.xs, marginTop: spacing.xs, fontWeight: "700" },
  prCard: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.md },
  prText: { flex: 1 },
  prName: { color: colors.text, fontSize: fontSize.md, fontWeight: "800" },
  prSub: { color: colors.textDim, fontSize: fontSize.sm, marginTop: 2 },
  measureRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.border },
  measureLabel: { color: colors.textDim, fontSize: fontSize.md, fontWeight: "600" },
  input: { color: colors.text, fontSize: fontSize.md, fontWeight: "700", textAlign: "right", minWidth: 90, textAlignVertical: "center" },
  saveBtn: { backgroundColor: colors.primary, borderRadius: radii.md, paddingVertical: 12, alignItems: "center", marginTop: spacing.lg },
  saveBtnText: { color: "#0a0a0f", fontWeight: "800", fontSize: fontSize.md },
  mCard: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.md },
  mText: { color: colors.text, fontSize: fontSize.md, fontWeight: "800" },
  mSub: { color: colors.textFaint, fontSize: fontSize.xs, marginLeft: "auto" },
  emptyText: { color: colors.textDim, fontSize: fontSize.sm },
});
