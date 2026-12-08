import React from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radii, spacing, fontSize, hexToRgba } from "../theme";
import { useApp } from "../store/AppContext";

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}) {
  const inner = (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
  if (!onPress) return inner;
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={styles.cardTouchable}>
      {inner}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  cardTouchable: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
});

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={stylesSection.sectionHeader}>
      <View>
        <Text style={stylesSection.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={stylesSection.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

const stylesSection = StyleSheet.create({
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: colors.textDim,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
});

export function ProBadge() {
  return (
    <View style={stylesPro.proBadge}>
      <Text style={stylesPro.proBadgeText}>PRO</Text>
    </View>
  );
}

const stylesPro = StyleSheet.create({
  proBadge: {
    backgroundColor: colors.primaryDim,
    borderWidth: 1,
    borderColor: hexToRgba(colors.primary, 0.4),
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  proBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
});

export function ProgressRing({
  size = 96,
  stroke = 10,
  progress,
  color = colors.primary,
}: {
  size?: number;
  stroke?: number;
  progress: number;
  color?: string;
}) {
  const clamped = Math.max(0, Math.min(1, progress));
  const inner = size * clamped;
  return (
    <View style={[stylesRing.container, { width: size, height: size }]}>
      <View
        style={[
          stylesRing.track,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: stroke,
          },
        ]}
      />
      <View
        style={[
          stylesRing.fill,
          {
            position: "absolute",
            left: 0,
            top: 0,
            width: Math.max(inner, stroke * 2),
            height: Math.max(inner, stroke * 2),
            borderRadius: (Math.max(inner, stroke * 2)) / 2,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

const stylesRing = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  track: {
    borderColor: "rgba(184, 245, 66, 0.2)",
    backgroundColor: "transparent",
    overflow: "hidden",
  },
  fill: {
    overflow: "hidden",
  },
});

export function LockedGate({ feature, onUpgrade }: { feature?: string; onUpgrade: () => void }) {
  const { isPro } = useApp();
  const [visible, setVisible] = React.useState(false);
  if (isPro) return null;
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={() => setVisible(false)}>
      <View style={stylesLock.lockOverlay}>
        <View style={stylesLock.lockCard}>
          <View style={stylesLock.lockIconWrap}>
            <Ionicons name="lock-closed" size={30} color={colors.primary} />
          </View>
          <Text style={stylesLock.lockTitle}>Pro Feature</Text>
          <Text style={stylesLock.lockText}>{feature ?? "This feature"}</Text>
          <Text style={stylesLock.lockSub}>Upgrade to FitForge Pro to unlock it.</Text>
          <TouchableOpacity style={stylesLock.lockButton} onPress={onUpgrade}>
            <Text style={stylesLock.lockButtonText}>Go Pro</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const stylesLock = StyleSheet.create({
  lockOverlay: {
    flex: 1,
    backgroundColor: "rgba(4,4,10,0.85)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  lockCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.xl,
    padding: spacing.xxl,
    alignItems: "center",
  },
  lockIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryDim,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  lockTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: "800",
  },
  lockText: {
    color: colors.textDim,
    fontSize: fontSize.md,
    marginTop: spacing.sm,
    textAlign: "center",
  },
  lockSub: {
    color: colors.textFaint,
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
    textAlign: "center",
  },
  lockButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.xxl,
    alignItems: "center",
  },
  lockButtonText: {
    color: "#0a0a0f",
    fontWeight: "800",
    fontSize: fontSize.md,
  },
});
