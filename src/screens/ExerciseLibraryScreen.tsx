import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../store/AppContext";
import { Card, ProBadge, LockedGate } from "../components/ui";
import { EXERCISES } from "../data/exercises";
import { MUSCLE_LABELS } from "../data/exercises";
import { colors, spacing, radii, fontSize, hexToRgba } from "../theme";
import { MuscleGroup } from "../types";

const MUSCLE_FILTERS: (MuscleGroup | "all")[] = ["all", "chest", "back", "shoulders", "arms", "legs", "glutes", "core", "cardio"];

export default function ExerciseLibraryScreen({ navigation }: { navigation?: any }) {
  const { isPro, state, startQuickSession } = useApp();
  const [query, setQuery] = React.useState("");
  const [muscle, setMuscle] = React.useState<MuscleGroup | "all">("all");
  const [typeFilter, setTypeFilter] = React.useState<"all" | "strength" | "cardio">("all");

  const visible = EXERCISES.filter((e) => {
    const matchesQuery = e.name.toLowerCase().includes(query.toLowerCase());
    const matchesMuscle = muscle === "all" || e.muscle === muscle;
    const matchesType = typeFilter === "all" || e.type === typeFilter;
    if (state.tier === "free" && e.pro) return false;
    return matchesQuery && matchesMuscle && matchesType;
  });

  const startExercise = (exerciseId: string) => {
    startQuickSession("amrap");
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Exercise Library</Text>
        <View style={styles.iconBtn} />
      </View>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={16} color={colors.textFaint} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search exercises..."
          placeholderTextColor={colors.textFaint}
          value={query}
          onChangeText={setQuery}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersRow}>
        {MUSCLE_FILTERS.map((m) => (
          <TouchableOpacity key={m} style={[styles.chip, muscle === m && styles.chipActive]} onPress={() => setMuscle(m)}>
            <Text style={[styles.chipText, muscle === m && styles.chipTextActive]}>{m === "all" ? "All" : MUSCLE_LABELS[m]}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={styles.content}>
        <FlatList
          data={visible}
          keyExtractor={(e) => e.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.exCard} onPress={() => navigation.navigate("ExerciseDetail", { exerciseId: item.id })}>
              <View style={styles.exCardTop}>
                <Text style={styles.exName}>{item.name}</Text>
                {item.pro ? <ProBadge /> : null}
              </View>
              <Text style={styles.exMeta}>
                {MUSCLE_LABELS[item.muscle]} · {item.type} · {item.equipment}
              </Text>
              <Text style={styles.exMeta2}>~{item.calories} kcal / session</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No exercises match your filters.</Text>}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.md },
  iconBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  searchBox: { flexDirection: "row", alignItems: "center", gap: spacing.sm, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginHorizontal: spacing.lg, marginBottom: spacing.md },
  searchInput: { flex: 1, color: colors.text, fontSize: fontSize.md },
  filtersRow: { maxHeight: 44, paddingHorizontal: spacing.lg },
  chip: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingHorizontal: spacing.md, paddingVertical: 8, marginRight: spacing.sm },
  chipActive: { backgroundColor: colors.primaryDim, borderColor: hexToRgba(colors.primary, 0.5) },
  chipText: { color: colors.textDim, fontSize: fontSize.sm, fontWeight: "600" },
  chipTextActive: { color: colors.primary },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  exCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.md },
  exCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  exName: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  exMeta: { color: colors.textDim, fontSize: fontSize.sm, marginTop: spacing.xs },
  exMeta2: { color: colors.textFaint, fontSize: fontSize.xs, marginTop: 2 },
  emptyText: { color: colors.textFaint, textAlign: "center", marginTop: spacing.xxl },
});
