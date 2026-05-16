import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, SafeAreaView, StatusBar, ActivityIndicator,
  Alert, Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { simulateTransfer } from "../services/api";
import colors from "../theme/colors";

// ─── Opérateurs ───────────────────────────────────────────────────────────────
const OPERATORS = [
  {
    id:    "WAVE",
    label: "Wave",
    emoji: "🌊",
    color: "#1A6FE8",
    bg:    "#EFF6FF",
    desc:  "Transfert instantané",
  },
  {
    id:    "ORANGE_MONEY",
    label: "Orange Money",
    emoji: "🟠",
    color: "#FF6200",
    bg:    "#FFF3E0",
    desc:  "Orange Money Sénégal",
  },
];

// ─── Types d'opération ────────────────────────────────────────────────────────
const OPERATIONS = [
  { id: "ENVOI",   label: "Envoi",   icon: "📤" },
  { id: "DEPOT",   label: "Dépôt",   icon: "📥" },
  { id: "RETRAIT", label: "Retrait", icon: "💸" },
];

// ─── Raccourcis montants ──────────────────────────────────────────────────────
const QUICK_AMOUNTS = [1000, 2000, 5000, 10000, 25000, 50000];

const fmt = (n) => new Intl.NumberFormat("fr-FR").format(Number(n) || 0);

export default function MobileMoneyScreen({ navigation }) {
  const [operator,    setOperator]    = useState("WAVE");
  const [operation,   setOperation]   = useState("ENVOI");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [amount,      setAmount]      = useState("");
  const [motif,       setMotif]       = useState("");
  const [loading,     setLoading]     = useState(false);
  const [userId,      setUserId]      = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [result,      setResult]      = useState(null);

  useEffect(() => {
    AsyncStorage.getItem("userId").then((id) => setUserId(id));
  }, []);

  const selectedOp  = OPERATORS.find((o) => o.id === operator);
  const selectedType = OPERATIONS.find((o) => o.id === operation);

  // ─── Soumission ───────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!userId) {
      Alert.alert("Erreur", "Session expirée, reconnectez-vous");
      return;
    }
    if (!phoneNumber || phoneNumber.length < 9) {
      Alert.alert("Erreur", "Veuillez entrer un numéro valide (9 chiffres)");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      Alert.alert("Erreur", "Veuillez entrer un montant valide");
      return;
    }

    setLoading(true);
    try {
      const res = await simulateTransfer({
        userId:      Number(userId),
        operator,
        phoneNumber,
        amount:      Number(amount),
        motif:       motif || `${selectedType.label} ${selectedOp.label}`,
      });

      if (res?.success) {
        setResult(res);
        setShowSuccess(true);
      } else {
        Alert.alert(
          "❌ Simulation échouée",
          res?.message || "La transaction a échoué. Veuillez réessayer.",
          [{ text: "Réessayer" }]
        );
      }
    } catch (e) {
      Alert.alert("Erreur", e.response?.data?.message || "Impossible de simuler");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPhoneNumber("");
    setAmount("");
    setMotif("");
    setShowSuccess(false);
    setResult(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Mobile Money</Text>
          <Text style={styles.headerSub}>Simulation de transaction</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ── SÉLECTEUR OPÉRATEUR ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Opérateur</Text>
          <View style={styles.operatorRow}>
            {OPERATORS.map((op) => {
              const isActive = operator === op.id;
              return (
                <TouchableOpacity
                  key={op.id}
                  style={[
                    styles.operatorBtn,
                    isActive && { borderColor: op.color, backgroundColor: op.bg },
                  ]}
                  onPress={() => setOperator(op.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.operatorEmoji}>{op.emoji}</Text>
                  <Text style={[styles.operatorName, isActive && { color: op.color, fontWeight: "700" }]}>
                    {op.label}
                  </Text>
                  <Text style={[styles.operatorDesc, isActive && { color: op.color }]}>
                    {op.desc}
                  </Text>
                  {isActive && (
                    <View style={[styles.operatorCheck, { backgroundColor: op.color }]}>
                      <Text style={styles.operatorCheckText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── TYPE D'OPÉRATION ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Type d'opération</Text>
          <View style={styles.operationPills}>
            {OPERATIONS.map((op) => {
              const isActive = operation === op.id;
              return (
                <TouchableOpacity
                  key={op.id}
                  style={[styles.pill, isActive && { backgroundColor: colors.text, borderColor: colors.text }]}
                  onPress={() => setOperation(op.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.pillIcon}>{op.icon}</Text>
                  <Text style={[styles.pillText, isActive && { color: "#fff" }]}>
                    {op.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── NUMÉRO DESTINATAIRE ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Numéro destinataire</Text>
          <View style={styles.phoneRow}>
            <View style={[styles.prefixBox, { backgroundColor: selectedOp.bg }]}>
              <Text style={[styles.prefixText, { color: selectedOp.color }]}>+221</Text>
            </View>
            <TextInput
              style={styles.phoneInput}
              value={phoneNumber}
              onChangeText={(v) => setPhoneNumber(v.replace(/[^0-9]/g, ""))}
              placeholder="77 XXX XX XX"
              placeholderTextColor={colors.textSecondary}
              keyboardType="phone-pad"
              maxLength={9}
            />
          </View>
          {/* Validation visuelle */}
          {phoneNumber.length > 0 && phoneNumber.length < 9 && (
            <Text style={styles.inputHint}>
              {9 - phoneNumber.length} chiffre{9 - phoneNumber.length > 1 ? "s" : ""} restant{9 - phoneNumber.length > 1 ? "s" : ""}
            </Text>
          )}
          {phoneNumber.length === 9 && (
            <Text style={[styles.inputHint, { color: colors.success }]}>✓ Numéro valide</Text>
          )}
        </View>

        {/* ── MONTANT ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Montant</Text>

          {/* Affichage grand montant */}
          <View style={styles.amountDisplay}>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={(v) => setAmount(v.replace(/[^0-9]/g, ""))}
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
              keyboardType="numeric"
            />
            <Text style={styles.amountCurrency}>FCFA</Text>
          </View>

          {/* Raccourcis */}
          <View style={styles.quickRow}>
            {QUICK_AMOUNTS.map((q) => {
              const isActive = amount === String(q);
              return (
                <TouchableOpacity
                  key={q}
                  style={[styles.quickBtn, isActive && { backgroundColor: colors.text, borderColor: colors.text }]}
                  onPress={() => setAmount(String(q))}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.quickText, isActive && { color: "#fff" }]}>
                    {q >= 1000 ? `${q / 1000}k` : q}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── MOTIF ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Motif <Text style={styles.optional}>(optionnel)</Text></Text>
          <TextInput
            style={styles.motifInput}
            value={motif}
            onChangeText={setMotif}
            placeholder="Ex: Envoi famille, paiement loyer..."
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        {/* ── RÉSUMÉ ── */}
        {amount && Number(amount) > 0 && phoneNumber.length === 9 && (
          <View style={[styles.summary, { borderColor: selectedOp.color + "40", backgroundColor: selectedOp.bg }]}>
            <Text style={[styles.summaryTitle, { color: selectedOp.color }]}>
              {selectedOp.emoji} Résumé
            </Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryKey}>Opérateur</Text>
                <Text style={styles.summaryVal}>{selectedOp.label}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryKey}>Type</Text>
                <Text style={styles.summaryVal}>{selectedType.label}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryKey}>Destinataire</Text>
                <Text style={styles.summaryVal}>+221 {phoneNumber}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryKey}>Montant</Text>
                <Text style={[styles.summaryVal, { color: selectedOp.color, fontWeight: "800", fontSize: 16 }]}>
                  {fmt(amount)} FCFA
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ── BOUTON SIMULER ── */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            { borderColor: selectedOp.color },
            (!amount || !phoneNumber || phoneNumber.length < 9) && styles.submitBtnDisabled,
          ]}
          onPress={handleSubmit}
          disabled={loading || !amount || phoneNumber.length < 9}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color={selectedOp.color} />
          ) : (
            <View style={styles.submitInner}>
              <Text style={[styles.submitText, { color: selectedOp.color }]}>
                Simuler — {selectedType.label} {selectedOp.label}
              </Text>
              <Text style={[styles.submitArrow, { color: selectedOp.color }]}>→</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Note simulation */}
        <Text style={styles.simNote}>
          🔒 Ceci est une simulation. Aucune transaction réelle n'est effectuée.
        </Text>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ════════════════════════════════════════════════
          MODAL SUCCÈS
      ════════════════════════════════════════════════ */}
      <Modal visible={showSuccess} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />

            {/* Icône succès */}
            <View style={[styles.successIcon, { backgroundColor: colors.success + "15" }]}>
              <Text style={{ fontSize: 36 }}>✅</Text>
            </View>

            <Text style={styles.successTitle}>Simulation réussie !</Text>
            <Text style={styles.successRef}>Réf : {result?.reference || "—"}</Text>

            {/* Détails */}
            <View style={styles.successCard}>
              <View style={styles.successRow}>
                <Text style={styles.successKey}>Opérateur</Text>
                <View style={styles.successValRow}>
                  <Text>{selectedOp.emoji}</Text>
                  <Text style={styles.successVal}>{selectedOp.label}</Text>
                </View>
              </View>
              <View style={[styles.successRow, styles.successRowBorder]}>
                <Text style={styles.successKey}>Type</Text>
                <Text style={styles.successVal}>{selectedType.label}</Text>
              </View>
              <View style={[styles.successRow, styles.successRowBorder]}>
                <Text style={styles.successKey}>Destinataire</Text>
                <Text style={styles.successVal}>+221 {phoneNumber}</Text>
              </View>
              <View style={[styles.successRow, styles.successRowBorder]}>
                <Text style={styles.successKey}>Montant</Text>
                <Text style={[styles.successVal, { color: colors.success, fontWeight: "800", fontSize: 16 }]}>
                  {fmt(amount)} FCFA
                </Text>
              </View>
              {motif ? (
                <View style={[styles.successRow, styles.successRowBorder]}>
                  <Text style={styles.successKey}>Motif</Text>
                  <Text style={styles.successVal}>{motif}</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.successNote}>
              Enregistrée dans votre historique sous la catégorie Mobile Money
            </Text>

            {/* Actions */}
            <TouchableOpacity
              style={[styles.successBtn, { backgroundColor: selectedOp.color }]}
              onPress={() => { resetForm(); navigation.goBack(); }}
            >
              <Text style={styles.successBtnText}>Retour au Dashboard</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.newTransferBtn} onPress={resetForm}>
              <Text style={[styles.newTransferText, { color: selectedOp.color }]}>
                + Nouvelle simulation
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea:      { flex: 1, backgroundColor: colors.background },
  scroll:        { flex: 1 },
  scrollContent: { padding: 20, gap: 20 },

  // Header
  header:      { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  backBtn:     { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" },
  backIcon:    { fontSize: 20, color: colors.text, fontWeight: "600" },
  headerTitle: { fontSize: 17, fontWeight: "800", color: colors.text, textAlign: "center" },
  headerSub:   { fontSize: 12, color: colors.textSecondary, textAlign: "center", marginTop: 2 },

  // Sections
  section:      { gap: 10 },
  sectionLabel: { fontSize: 13, fontWeight: "700", color: colors.text, letterSpacing: 0.3 },
  optional:     { fontSize: 12, fontWeight: "400", color: colors.textSecondary },

  // Opérateurs
  operatorRow: { flexDirection: "row", gap: 12 },
  operatorBtn: {
    flex: 1, padding: 14, borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.borderLight,
    alignItems: "center", gap: 4,
  },
  operatorEmoji: { fontSize: 28 },
  operatorName:  { fontSize: 13, fontWeight: "600", color: colors.text },
  operatorDesc:  { fontSize: 10, color: colors.textSecondary, textAlign: "center" },
  operatorCheck: { position: "absolute", top: 8, right: 8, width: 18, height: 18, borderRadius: 9, justifyContent: "center", alignItems: "center" },
  operatorCheckText: { color: "#fff", fontSize: 10, fontWeight: "800" },

  // Pills opération
  operationPills: { flexDirection: "row", gap: 8 },
  pill:           { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 24, borderWidth: 1, borderColor: colors.borderLight, backgroundColor: colors.surface },
  pillIcon:       { fontSize: 14 },
  pillText:       { fontSize: 13, fontWeight: "600", color: colors.textSecondary },

  // Numéro
  phoneRow:    { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.borderLight, overflow: "hidden" },
  prefixBox:   { paddingHorizontal: 14, paddingVertical: 14 },
  prefixText:  { fontSize: 14, fontWeight: "700" },
  phoneInput:  { flex: 1, fontSize: 16, fontWeight: "600", color: colors.text, paddingRight: 14, letterSpacing: 1 },
  inputHint:   { fontSize: 11, color: colors.textSecondary, marginTop: 4 },

  // Montant
  amountDisplay: { flexDirection: "row", alignItems: "baseline", gap: 8, paddingVertical: 8 },
  amountInput:   { fontSize: 42, fontWeight: "800", color: colors.text, minWidth: 60, padding: 0 },
  amountCurrency:{ fontSize: 16, fontWeight: "600", color: colors.textSecondary },
  quickRow:      { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickBtn:      { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: colors.borderLight, backgroundColor: colors.surface },
  quickText:     { fontSize: 13, fontWeight: "600", color: colors.textSecondary },

  // Motif
  motifInput: { backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.borderLight, padding: 12, fontSize: 14, color: colors.text },

  // Résumé
  summary:      { borderRadius: 14, borderWidth: 1, padding: 14 },
  summaryTitle: { fontSize: 13, fontWeight: "700", marginBottom: 12 },
  summaryGrid:  { gap: 8 },
  summaryItem:  { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryKey:   { fontSize: 13, color: colors.textSecondary },
  summaryVal:   { fontSize: 13, fontWeight: "600", color: colors.text },

  // Bouton simuler
  submitBtn: {
    height: 54, borderRadius: 14, justifyContent: "center", alignItems: "center",
    borderWidth: 1.5, backgroundColor: colors.surface,
  },
  submitBtnDisabled: { opacity: 0.4 },
  submitInner:  { flexDirection: "row", alignItems: "center", gap: 8 },
  submitText:   { fontSize: 15, fontWeight: "700" },
  submitArrow:  { fontSize: 18, fontWeight: "700" },

  // Note
  simNote: { fontSize: 11, color: colors.textSecondary, textAlign: "center", fontStyle: "italic" },

  // Modal succès
  modalOverlay:  { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalContent:  { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 36 },
  modalHandle:   { width: 40, height: 4, backgroundColor: colors.borderLight, borderRadius: 2, alignSelf: "center", marginBottom: 20 },
  successIcon:   { width: 72, height: 72, borderRadius: 36, justifyContent: "center", alignItems: "center", alignSelf: "center", marginBottom: 12 },
  successTitle:  { fontSize: 20, fontWeight: "800", color: colors.text, textAlign: "center", marginBottom: 4 },
  successRef:    { fontSize: 12, color: colors.textSecondary, textAlign: "center", marginBottom: 20, fontFamily: "monospace" },
  successCard:   { backgroundColor: colors.background, borderRadius: 14, padding: 14, marginBottom: 16 },
  successRow:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6 },
  successRowBorder: { borderTopWidth: 1, borderTopColor: colors.borderLight },
  successValRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  successKey:    { fontSize: 13, color: colors.textSecondary },
  successVal:    { fontSize: 13, fontWeight: "600", color: colors.text },
  successNote:   { fontSize: 12, color: colors.textSecondary, textAlign: "center", marginBottom: 20 },
  successBtn:    { height: 50, borderRadius: 14, justifyContent: "center", alignItems: "center", marginBottom: 10 },
  successBtnText:{ color: "#fff", fontSize: 15, fontWeight: "700" },
  newTransferBtn:{ paddingVertical: 10, alignItems: "center" },
  newTransferText:{ fontSize: 14, fontWeight: "600" },
});