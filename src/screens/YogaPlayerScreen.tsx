import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRoute, useNavigation } from "@react-navigation/native";
import { YOGA_FLOWS } from "../data/plans";
import { colors, spacing, radii, fontSize } from "../theme";

export default function YogaPlayerScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const params = (route.params ?? {}) as any;
  const flowId = (params.flowId as string) || "flow_morning_vinyasa";
  const flow = YOGA_FLOWS.find((f) => f.id === flowId) ?? YOGA_FLOWS[0];
  const [stepIndex, setStepIndex] = React.useState(0);
  const [secondsLeft, setSecondsLeft] = React.useState(flow.steps[0]?.duration ?? 60);

  React.useEffect(() => {
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          if (stepIndex < flow.steps.length - 1) {
            const nextIdx = Math.min(stepIndex + 1, flow.steps.length - 1);
            setStepIndex(nextIdx);
            return flow.steps[nextIdx]?.duration ?? 60;
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [stepIndex, flow]);

  const step = flow.steps[Math.min(stepIndex, flow.steps.length - 1)];

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>{flow.title}</Text>
        <Text style={styles.timer}>{mm}:{ss}</Text>
      </View>
      <View style={styles.stepCard}>
        <Text style={styles.stepIndex}>
          Step {stepIndex + 1} / {flow.steps.length}
        </Text>
        <Text style={styles.pose}>{step?.pose}</Text>
        <Text style={styles.cue}>{step?.cue}</Text>
      </View>
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} disabled={stepIndex === 0} onPress={() => { setStepIndex((i) => Math.max(0, i - 1)); setSecondsLeft(flow.steps[Math.max(0, stepIndex - 1)]?.duration ?? 60); }}>
          <Ionicons name="chevron-back" size={22} color={colors.textDim} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlBtnPrimary} onPress={() => navigation.goBack()}>
          <Text style={styles.controlBtnPrimaryText}>End Flow</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.controlBtn}
          disabled={stepIndex >= flow.steps.length - 1}
          onPress={() => {
            const next = Math.min(stepIndex + 1, flow.steps.length - 1);
            setStepIndex(next);
            setSecondsLeft(flow.steps[next]?.duration ?? 60);
          }}
        >
          <Ionicons name="chevron-forward" size={22} color={colors.textDim} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.xl },
  title: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800" },
  timer: { color: colors.primary, fontSize: fontSize.xxl, fontWeight: "800", fontVariant: ["tabular-nums"] },
  stepCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.xl, padding: spacing.xxl, alignItems: "center", marginTop: spacing.xl },
  stepIndex: { color: colors.textFaint, fontSize: fontSize.xs, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase" },
  pose: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800", marginTop: spacing.sm, textAlign: "center" },
  cue: { color: colors.textDim, fontSize: fontSize.md, marginTop: spacing.sm, textAlign: "center" },
  controls: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingBottom: spacing.xl },
  controlBtn: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  controlBtnPrimary: { backgroundColor: colors.primary, borderRadius: 28, paddingHorizontal: spacing.lg, height: 56, alignItems: "center", justifyContent: "center" },
  controlBtnPrimaryText: { color: "#0a0a0f", fontWeight: "800", fontSize: fontSize.md },
});
