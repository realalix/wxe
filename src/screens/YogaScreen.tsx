import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../store/AppContext";
import { Card, ProBadge, LockedGate } from "../components/ui";
import { YOGA_FLOWS } from "../data/plans";
import { colors, spacing, radii, fontSize } from "../theme";
import { YogaFlow } from "../types";

const CATEGORY_META: Record<string, { name: string; color: string }> = {
  vinyasa: { name: "flower", color: "#b8f542" },
  hatha: { name: "moon", color: "#a78bfa" },
  power: { name: "flame", color: "#fb7185" },
  yin: { name: "shield", color: "#60a5fa" },
  restorative: { name: "home", color: "#34d399" },
  weightloss: { name: "flame", color: "#fbbf24" },
};

export default function YogaScreen({ navigation }: { navigation?: any }) {
  const { isPro } = useApp();
  const [lockedFlow, setLockedFlow] = React.useState<YogaFlow | null>(null);

  const startFlow = (flow: YogaFlow) => {
    if (!flow.pro || isPro) {
      navigation.navigate("YogaPlayer", { flowId: flow.id });
      return;
    }
    setLockedFlow(flow);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Yoga</Text>
          <View style={styles.badge}>
            <Ionicons name="timer" size={14} color={colors.primary} />
            <Text style={styles.badgeText}>Breath · Move · Restore</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>Guided flows for strength, recovery and flexibility.</Text>
        {YOGA_FLOWS.map((flow) => {
          const meta = CATEGORY_META[flow.category] ?? CATEGORY_META.hatha;
          const locked = flow.pro && !isPro;
          return (
            <TouchableOpacity key={flow.id} style={styles.flowCard} onPress={() => startFlow(flow)}>
              <View style={[styles.flowIconWrap, { backgroundColor: `${meta.color}1a` }]}>
                <Ionicons name={meta.name as any} size={24} color={meta.color} />
              </View>
              <View style={styles.flowText}>
                <View style={styles.flowTitleRow}>
                  <Text style={styles.flowTitle}>{flow.title}</Text>
                  {flow.pro ? <ProBadge /> : null}
                </View>
                <Text style={styles.flowDesc}>{flow.description}</Text>
                <Text style={styles.flowMeta}>
                  {flow.minutes} min · {flow.level}
                </Text>
              </View>
              {locked ? (
                <View style={styles.lockTag}>
                  <Ionicons name="lock-closed" size={14} color={colors.warning} />
                </View>
              ) : (
                <Ionicons name="play" size={30} color={colors.primary} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <LockedGate feature={lockedFlow ? `${lockedFlow.title} yoga flow` : undefined} onUpgrade={() => navigation.navigate("Profile")} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800" },
  badge: { flexDirection: "row", alignItems: "center", gap: spacing.xs, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingHorizontal: spacing.md, paddingVertical: 6 },
  badgeText: { color: colors.textDim, fontSize: fontSize.xs, fontWeight: "700" },
  subtitle: { color: colors.textDim, fontSize: fontSize.md, marginTop: spacing.xs, marginBottom: spacing.lg },
  flowCard: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.md },
  flowIconWrap: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center", marginRight: spacing.md },
  flowText: { flex: 1 },
  flowTitleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  flowTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  flowDesc: { color: colors.textDim, fontSize: fontSize.sm, marginTop: spacing.xs },
  flowMeta: { color: colors.textFaint, fontSize: fontSize.xs, marginTop: spacing.xs, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  lockTag: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.surface2, alignItems: "center", justifyContent: "center" },
});
