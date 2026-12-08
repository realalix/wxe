import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useApp } from "../store/AppContext";
import { Card, ProBadge } from "../components/ui";
import { colors, spacing, radii, fontSize } from "../theme";
import { Goal } from "../types";

const GOALS: { id: Goal; label: string }[] = [
  { id: "strength", label: "Strength" },
  { id: "fatloss", label: "Fat Loss" },
  { id: "general", label: "General" },
  { id: "yoga", label: "Yoga" },
];

const PRO_FEATURES = [
  "Unlimited personalized training plans",
  "Full exercise library (barbells, machines, cables)",
  "Yoga flows library & custom flows",
  "Auto progressive overload suggestions",
  "Advanced analytics: volume, trends, PRs",
  "Workout streak freeze & recovery coach",
];

const FREE_FEATURES = [
  "3 workout plans",
  "Basic exercise library",
  "2 yoga flows",
  "Streak tracking",
  "Progress dashboard",
];

export default function ProfileScreen() {
  const { state, isPro, upgrade, updateProfile, dispatch } = useApp();
  const [showUpgrade, setShowUpgrade] = React.useState(false);
  const [purchased, setPurchased] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);

  const proActive = isPro;
  const memberSince = state.profile.joinedAt;

  const chooseGoal = (goal: Goal) => {
    updateProfile({ ...state.profile, goal });
  };

  const handleUpgrade = () => {
    upgrade();
    setPurchased(true);
  };

  const clearData = async () => {
    await AsyncStorage.removeItem("fitforge_state_v1");
    dispatch({ type: "RESET" });
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>
        <Card style={styles.profileCard}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{state.profile.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.profileText}>
              <Text style={styles.profileName}>{state.profile.name}</Text>
              <Text style={styles.profileSub}>Member since {memberSince}</Text>
            </View>
          </View>
          <Text style={styles.sectionLabel}>Training goal</Text>
          <View style={styles.goalRow}>
            {GOALS.map((g) => (
              <TouchableOpacity key={g.id} style={[styles.goalChip, state.profile.goal === g.id && styles.goalChipActive]} onPress={() => chooseGoal(g.id)}>
                <Text style={[styles.goalText, state.profile.goal === g.id && styles.goalTextActive]}>{g.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Plan</Text>
        <TouchableOpacity style={styles.tierCard} onPress={() => { setShowUpgrade(true); setPurchased(false); }}>
          <View style={styles.tierLeft}>
            {proActive ? <Ionicons name="ribbon" size={22} color={colors.primary} /> : <Ionicons name="shield" size={22} color={colors.textDim} />}
            <View>
              <Text style={styles.tierTitle}>{proActive ? "FitForge Pro" : "FitForge Free"}</Text>
              <Text style={styles.tierSub}>{proActive ? "Active — auto-renews monthly" : "Forever free · no credit card"}</Text>
            </View>
          </View>
          <View style={styles.tierRight}>
            <Text style={[styles.tierBadge, proActive ? styles.tierBadgePro : styles.tierBadgeFree]}>{proActive ? "PRO" : "FREE"}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
          </View>
        </TouchableOpacity>

        {proActive ? (
          <Card>
            <Text style={styles.perkTitle}>Pro benefits unlocked</Text>
            {PRO_FEATURES.map((f) => (
              <View key={f} style={styles.perkRow}>
                <Ionicons name="checkmark" size={16} color={colors.primary} />
                <Text style={styles.perkText}>{f}</Text>
              </View>
            ))}
          </Card>
        ) : (
          <Card>
            <Text style={styles.perkTitle}>Upgrade to Pro</Text>
            {PRO_FEATURES.map((f) => (
              <View key={f} style={styles.perkRow}>
                <Ionicons name="checkmark" size={16} color={colors.textFaint} />
                <Text style={styles.perkText}>{f}</Text>
              </View>
            ))}
            <TouchableOpacity style={styles.upgradeBtn} onPress={() => { setShowUpgrade(true); setPurchased(false); }}>
              <Text style={styles.upgradeBtnText}>Upgrade — $12.99/mo</Text>
            </TouchableOpacity>
            <Text style={styles.perkSub}>Cancel anytime · 30-day money-back guarantee</Text>
          </Card>
        )}

        <Text style={styles.sectionTitle}>Usage</Text>
        <Card>
          <View style={styles.usageRow}>
            <Text style={styles.perkText}>Workouts completed</Text>
            <Text style={styles.perkValue}>{state.workouts.length}</Text>
          </View>
          <View style={styles.usageRow}>
            <Text style={styles.perkText}>Personal records</Text>
            <Text style={styles.perkValue}>{state.prs.length}</Text>
          </View>
          <View style={styles.usageRow}>
            <Text style={styles.perkText}>Streak</Text>
            <Text style={styles.perkValue}>{state.profile.streak} days</Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Storage & Data</Text>
        <Card>
          <View style={styles.usageRow}>
            <Text style={styles.perkText}>Storage mode</Text>
            <Text style={styles.perkValue}>On-device</Text>
          </View>
          <Text style={styles.perkSub}>All data stays on your device. No uploads, no cloud cost, minimal storage footprint.</Text>
          <TouchableOpacity style={styles.dangerBtn} onPress={() => setConfirmReset(true)}>
            <Ionicons name="trash" size={16} color={colors.danger} />
            <Text style={styles.dangerBtnText}>Clear local data</Text>
          </TouchableOpacity>
        </Card>
      </ScrollView>

      <Modal transparent animationType="fade" visible={showUpgrade} onRequestClose={() => setShowUpgrade(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{purchased ? "Welcome to Pro!" : "FitForge Pro"}</Text>
            <Text style={styles.modalSub}>{purchased ? "All premium features unlocked." : "Unlock everything. Cancel anytime."}</Text>
            {!purchased ? (
              <>
                <TouchableOpacity style={styles.modalPrice} onPress={handleUpgrade}>
                  <Text style={styles.modalPriceValue}>$12.99</Text>
                  <Text style={styles.modalPriceLabel}>per month · cancel anytime</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalPriceAlt} onPress={handleUpgrade}>
                  <Text style={styles.modalPriceValue}>$99</Text>
                  <Text style={styles.modalPriceLabel}>per year · billed annually</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.upgradeBtn} onPress={handleUpgrade}>
                  <Text style={styles.upgradeBtnText}>Purchase Pro</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity style={styles.upgradeBtn} onPress={() => setShowUpgrade(false)}>
                <Text style={styles.upgradeBtnText}>Start Training</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowUpgrade(false)}>
              <Text style={styles.modalCloseText}>Maybe Later</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal transparent animationType="fade" visible={confirmReset} onRequestClose={() => setConfirmReset(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Clear all local data?</Text>
            <Text style={styles.modalSub}>This removes workouts, PRs and measurements from this device.</Text>
            <TouchableOpacity style={styles.dangerBtn} onPress={() => { clearData(); setConfirmReset(false); }}>
              <Text style={styles.dangerBtnText}>Yes, clear data</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalClose} onPress={() => setConfirmReset(false)}>
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  header: { marginBottom: spacing.lg },
  title: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800" },
  profileCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg },
  avatarRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primaryDim, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.primary, fontSize: fontSize.xxl, fontWeight: "800" },
  profileText: { flex: 1 },
  profileName: { color: colors.text, fontSize: fontSize.xl, fontWeight: "800" },
  profileSub: { color: colors.textFaint, fontSize: fontSize.sm, marginTop: 2 },
  sectionLabel: { color: colors.textDim, fontSize: fontSize.sm, fontWeight: "700", marginTop: spacing.lg, marginBottom: spacing.sm },
  goalRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  goalChip: { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingHorizontal: spacing.md, paddingVertical: 8 },
  goalChipActive: { backgroundColor: colors.primaryDim, borderColor: "rgba(184,245,66,0.5)" },
  goalText: { color: colors.textDim, fontSize: fontSize.sm, fontWeight: "700" },
  goalTextActive: { color: colors.primary },
  sectionTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800", marginTop: spacing.xl, marginBottom: spacing.md },
  tierCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg },
  tierLeft: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  tierTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800" },
  tierSub: { color: colors.textFaint, fontSize: fontSize.sm, marginTop: 2 },
  tierRight: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  tierBadge: { fontSize: fontSize.xs, fontWeight: "800", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, letterSpacing: 1 },
  tierBadgePro: { backgroundColor: colors.primaryDim, color: colors.primary },
  tierBadgeFree: { backgroundColor: colors.surface2, color: colors.textDim },
  perkTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "800", marginBottom: spacing.md },
  perkRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.sm },
  perkText: { color: colors.textDim, fontSize: fontSize.sm, flex: 1 },
  perkValue: { color: colors.text, fontSize: fontSize.md, fontWeight: "800" },
  perkSub: { color: colors.textFaint, fontSize: fontSize.xs, marginTop: spacing.md },
  upgradeBtn: { backgroundColor: colors.primary, borderRadius: radii.md, paddingVertical: 14, alignItems: "center", marginTop: spacing.lg },
  upgradeBtnText: { color: "#0a0a0f", fontWeight: "800", fontSize: fontSize.md },
  dangerBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, borderWidth: 1, borderColor: "rgba(251,113,133,0.4)", borderRadius: radii.md, paddingVertical: 12, marginTop: spacing.lg },
  dangerBtnText: { color: colors.danger, fontWeight: "700", fontSize: fontSize.sm },
  modalOverlay: { flex: 1, backgroundColor: "rgba(4,4,10,0.9)", justifyContent: "center", alignItems: "center", padding: spacing.xl },
  modalCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.xl, padding: spacing.xl, width: "100%" },
  modalTitle: { color: colors.text, fontSize: fontSize.xl, fontWeight: "800", textAlign: "center" },
  modalSub: { color: colors.textDim, fontSize: fontSize.sm, textAlign: "center", marginTop: spacing.xs, marginBottom: spacing.lg },
  modalPrice: { alignItems: "center", paddingVertical: spacing.md },
  modalPriceValue: { color: colors.text, fontSize: fontSize.xxl, fontWeight: "800" },
  modalPriceLabel: { color: colors.textFaint, fontSize: fontSize.sm, marginTop: 2 },
  modalPriceAlt: { alignItems: "center", paddingVertical: spacing.md },
  modalClose: { alignItems: "center", marginTop: spacing.lg },
  modalCloseText: { color: colors.textFaint, fontSize: fontSize.sm, fontWeight: "700" },
  usageRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: spacing.sm },
});
