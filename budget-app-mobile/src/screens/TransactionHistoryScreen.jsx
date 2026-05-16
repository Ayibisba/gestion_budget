import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  SafeAreaView, StatusBar, ActivityIndicator, Alert, Modal,
  TextInput, RefreshControl,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getTransactions,
  deleteTransaction,
  updateTransaction,
  getCategories,
  deleteCategory,
  updateCategory,
} from "../services/api";
import colors from "../theme/colors";
import { getCategoryByName } from "../constants/categories";

// ─── Style par défaut si catégorie inconnue ────────────────────────────────────
const DEFAULT_STYLE = { emoji: "📦", color: "#9CA3AF", bg: "#F3F4F6" };

// ─── Utilitaire : formater une date "YYYY-MM-DD" → "12 mai 2026" ─────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
};

// ─── Utilitaire : formater un montant ────────────────────────────────────────
const formatAmount = (amount) =>
  new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";

export default function TransactionHistoryScreen({ navigation }) {
  const [userId, setUserId]                   = useState(null);
  const [transactions, setTransactions]       = useState([]);
  const [categories, setCategories]           = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [refreshing, setRefreshing]           = useState(false);
  const [filter, setFilter]                   = useState("TOUS"); // TOUS | DEPENSE | REVENU

  // Modal détail transaction
  const [selectedTx, setSelectedTx]           = useState(null);
  const [showTxModal, setShowTxModal]         = useState(false);

  // Modal modifier transaction
  const [showEditTxModal, setShowEditTxModal] = useState(false);
  const [editLabel, setEditLabel]             = useState("");
  const [editAmount, setEditAmount]           = useState("");
  const [editCategoryId, setEditCategoryId]   = useState(null);
  const [editLoading, setEditLoading]         = useState(false);

  // Modal détail catégorie
  const [selectedCat, setSelectedCat]         = useState(null);
  const [showCatModal, setShowCatModal]       = useState(false);

  // Modal modifier catégorie
  const [showEditCatModal, setShowEditCatModal] = useState(false);
  const [editCatName, setEditCatName]           = useState("");
  const [editCatLoading, setEditCatLoading]     = useState(false);

  // ─── Chargement initial ──────────────────────────────────────────────────────
  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    const uid = await AsyncStorage.getItem("userId");
    setUserId(uid);
    if (uid) {
      await Promise.all([loadTransactions(uid), loadCategories(uid)]);
    }
    setLoading(false);
  };

  const loadTransactions = async (uid) => {
    try {
      const data = await getTransactions(uid);
      // Trier par date décroissante
      const sorted = (data || []).sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );
      setTransactions(sorted);
    } catch (e) {
      console.error("Erreur chargement transactions:", e);
    }
  };

  const loadCategories = async (uid) => {
    try {
      const data = await getCategories(uid);
      if (data && data.length > 0) {
        const enriched = data.map((cat) => {
          const local = getCategoryByName(cat.name) || DEFAULT_STYLE;
          return { ...cat, emoji: local.emoji, color: local.color, bg: local.bg };
        });
        setCategories(enriched);
      }
    } catch (e) {
      console.error("Erreur chargement catégories:", e);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadTransactions(userId), loadCategories(userId)]);
    setRefreshing(false);
  }, [userId]);

  //  Catégories enrichies (pour affichage dans la liste) 
  const getCatStyle = (catName) => {
    const local = getCategoryByName(catName) || DEFAULT_STYLE;
    return local;
  };

  // ─── Filtrage des transactions ────────────────────────────────────────────────
  const filteredTx = transactions.filter((tx) => {
    if (filter === "TOUS") return true;
    return tx.type === filter;
  });

  // ─── Grouper par date ─────────────────────────────────────────────────────────
  const groupedByDate = filteredTx.reduce((groups, tx) => {
    const date = tx.date || "Sans date";
    if (!groups[date]) groups[date] = [];
    groups[date].push(tx);
    return groups;
  }, {});

  // ─── Actions Transaction ──────────────────────────────────────────────────────
  const openTxDetail = (tx) => {
    setSelectedTx(tx);
    setShowTxModal(true);
  };

  const openEditTx = () => {
    if (!selectedTx) return;
    setEditLabel(selectedTx.label || "");
    setEditAmount(String(selectedTx.amount || ""));
    setEditCategoryId(selectedTx.categoryId || selectedTx.category?.id || null);
    setShowTxModal(false);
    setShowEditTxModal(true);
  };

  const handleUpdateTransaction = async () => {
    if (!editAmount || isNaN(editAmount) || Number(editAmount) <= 0) {
      Alert.alert("Erreur", "Montant invalide");
      return;
    }
    if (!editCategoryId) {
      Alert.alert("Erreur", "Veuillez sélectionner une catégorie");
      return;
    }
    setEditLoading(true);
    try {
      const updated = await updateTransaction(selectedTx.id, userId, {
        label:       editLabel || selectedTx.label,
        amount:      Number(editAmount),
        type:        selectedTx.type,
        categoryId:  editCategoryId,
        date:        selectedTx.date,
        isSimulated: false,
      });
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === updated.id ? updated : tx))
      );
      setShowEditTxModal(false);
      Alert.alert("✅ Succès", "Transaction modifiée !");
    } catch (e) {
      Alert.alert("Erreur", "Impossible de modifier la transaction");
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteTransaction = () => {
    Alert.alert(
      "Supprimer",
      `Supprimer "${selectedTx?.label || "cette transaction"}" ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTransaction(selectedTx.id, userId);
              setTransactions((prev) => prev.filter((tx) => tx.id !== selectedTx.id));
              setShowTxModal(false);
              Alert.alert("✅ Supprimé", "Transaction supprimée");
            } catch {
              Alert.alert("Erreur", "Impossible de supprimer la transaction");
            }
          },
        },
      ]
    );
  };

  // ─── Actions Catégorie ────────────────────────────────────────────────────────
  const openCatDetail = (cat) => {
    // On ne permet pas de modifier/supprimer les catégories SYSTEME
    if (!cat || cat.type === "SYSTEME") {
      Alert.alert("Info", "Les catégories système ne peuvent pas être modifiées.");
      return;
    }
    setSelectedCat(cat);
    setShowCatModal(true);
  };

  const openEditCat = () => {
    if (!selectedCat) return;
    setEditCatName(selectedCat.name || "");
    setShowCatModal(false);
    setShowEditCatModal(true);
  };

  const handleUpdateCategory = async () => {
    if (!editCatName.trim()) {
      Alert.alert("Erreur", "Nom invalide");
      return;
    }
    setEditCatLoading(true);
    try {
      const updated = await updateCategory(selectedCat.id, userId, {
        name:  editCatName.trim(),
        color: selectedCat.color,
        emoji: selectedCat.emoji,
      });
      setCategories((prev) =>
        prev.map((c) => (c.id === updated.id ? { ...c, name: updated.name } : c))
      );
      setShowEditCatModal(false);
      Alert.alert("✅ Succès", "Catégorie modifiée !");
    } catch {
      Alert.alert("Erreur", "Impossible de modifier la catégorie");
    } finally {
      setEditCatLoading(false);
    }
  };

  const handleDeleteCategory = () => {
    Alert.alert(
      "Supprimer la catégorie",
      `Supprimer "${selectedCat?.name}" ? Les transactions liées garderont leur catégorie actuelle.`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCategory(selectedCat.id, userId);
              setCategories((prev) => prev.filter((c) => c.id !== selectedCat.id));
              setShowCatModal(false);
              Alert.alert("✅ Supprimé", "Catégorie supprimée");
            } catch {
              Alert.alert("Erreur", "Impossible de supprimer. Elle est peut-être encore utilisée.");
            }
          },
        },
      ]
    );
  };

  // ─── Rendu ────────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Historique</Text>
          <Text style={styles.headerSub}>{filteredTx.length} transaction{filteredTx.length > 1 ? "s" : ""}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* ── FILTRES ── */}
      <View style={styles.filterRow}>
        {["TOUS", "DEPENSE", "REVENU"].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === "TOUS" ? "Toutes" : f === "DEPENSE" ? "↘ Dépenses" : "↗ Revenus"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── SECTION CATÉGORIES ── */}
      <View style={styles.catSection}>
        <Text style={styles.catSectionTitle}>Catégories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {categories
            .filter((c) => c.type !== "SYSTEME")
            .map((cat, i) => (
              <TouchableOpacity
                key={`cat-${cat.id ?? i}`}
                style={[styles.catChip, { backgroundColor: cat.bg, borderColor: cat.color }]}
                onPress={() => openCatDetail(cat)}
              >
                <Text style={styles.catChipEmoji}>{cat.emoji}</Text>
                <Text style={[styles.catChipName, { color: cat.color }]}>{cat.name}</Text>
                <Text style={[styles.catChipEdit, { color: cat.color }]}>✏️</Text>
              </TouchableOpacity>
            ))}
        </ScrollView>
      </View>

      {/* ── LISTE TRANSACTIONS ── */}
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      >
        {Object.keys(groupedByDate).length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyText}>Aucune transaction</Text>
          </View>
        ) : (
          Object.entries(groupedByDate).map(([date, txList]) => (
            <View key={date} style={styles.dateGroup}>
              <Text style={styles.dateLabel}>{formatDate(date)}</Text>
              {txList.map((tx, i) => {
                const catStyle = getCatStyle(tx.category?.name || tx.categoryName);
                const isDepense = tx.type === "DEPENSE";
                return (
                  <TouchableOpacity
                    key={`tx-${tx.id ?? i}`}
                    style={styles.txRow}
                    onPress={() => openTxDetail(tx)}
                    activeOpacity={0.7}
                  >
                    {/* Icône catégorie */}
                    <View style={[styles.txIcon, { backgroundColor: catStyle.bg }]}>
                      <Text style={styles.txEmoji}>{catStyle.emoji}</Text>
                    </View>

                    {/* Infos */}
                    <View style={styles.txInfo}>
                      <Text style={styles.txLabel} numberOfLines={1}>
                        {tx.label || (isDepense ? "Dépense" : "Revenu")}
                      </Text>
                      <Text style={styles.txCat}>
                        {tx.category?.name || tx.categoryName || "—"}
                      </Text>
                    </View>

                    {/* Montant */}
                    <Text style={[styles.txAmount, { color: isDepense ? colors.danger : colors.success }]}>
                      {isDepense ? "-" : "+"}{formatAmount(tx.amount)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ════════════════════════════════════════════════════════════════
          MODAL DÉTAIL TRANSACTION
      ════════════════════════════════════════════════════════════════ */}
      <Modal visible={showTxModal} animationType="slide" transparent onRequestClose={() => setShowTxModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />

            {selectedTx && (() => {
              const catStyle = getCatStyle(selectedTx.category?.name || selectedTx.categoryName);
              const isDepense = selectedTx.type === "DEPENSE";
              return (
                <>
                  <View style={styles.txDetailHeader}>
                    <View style={[styles.txDetailIcon, { backgroundColor: catStyle.bg }]}>
                      <Text style={{ fontSize: 32 }}>{catStyle.emoji}</Text>
                    </View>
                    <Text style={styles.txDetailLabel}>
                      {selectedTx.label || (isDepense ? "Dépense" : "Revenu")}
                    </Text>
                    <Text style={[styles.txDetailAmount, { color: isDepense ? colors.danger : colors.success }]}>
                      {isDepense ? "-" : "+"}{formatAmount(selectedTx.amount)}
                    </Text>
                    <Text style={styles.txDetailDate}>{formatDate(selectedTx.date)}</Text>
                    <View style={[styles.txDetailTypeBadge, { backgroundColor: isDepense ? colors.danger + "15" : colors.success + "15" }]}>
                      <Text style={{ color: isDepense ? colors.danger : colors.success, fontSize: 12, fontWeight: "700" }}>
                        {isDepense ? "Dépense" : "Revenu"}
                      </Text>
                    </View>
                    <Text style={styles.txDetailCat}>
                      {selectedTx.category?.name || selectedTx.categoryName || "—"}
                    </Text>
                  </View>

                  <View style={styles.modalActions}>
                    <TouchableOpacity style={styles.editBtn} onPress={openEditTx}>
                      <Text style={styles.editBtnText}>✏️ Modifier</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteTransaction}>
                      <Text style={styles.deleteBtnText}>🗑️ Supprimer</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowTxModal(false)}>
                    <Text style={styles.cancelBtnText}>Fermer</Text>
                  </TouchableOpacity>
                </>
              );
            })()}
          </View>
        </View>
      </Modal>

      {/* ════════════════════════════════════════════════════════════════
          MODAL MODIFIER TRANSACTION
      ════════════════════════════════════════════════════════════════ */}
      <Modal visible={showEditTxModal} animationType="slide" transparent onRequestClose={() => setShowEditTxModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>✏️ Modifier la transaction</Text>

            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={styles.input}
              value={editLabel}
              onChangeText={setEditLabel}
              placeholder="Description..."
              placeholderTextColor={colors.textSecondary}
            />

            <Text style={styles.inputLabel}>Montant (FCFA)</Text>
            <TextInput
              style={styles.input}
              value={editAmount}
              onChangeText={(v) => setEditAmount(v.replace(/[^0-9]/g, ""))}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
            />

            <Text style={styles.inputLabel}>Catégorie</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {categories
                .filter((c) => c.type === selectedTx?.type || c.type === "BOTH")
                .map((cat, i) => {
                  const isSelected = editCategoryId === cat.id;
                  return (
                    <TouchableOpacity
                      key={`edit-cat-${cat.id ?? i}`}
                      style={[styles.editCatChip, isSelected && { backgroundColor: cat.bg, borderColor: cat.color }]}
                      onPress={() => setEditCategoryId(cat.id)}
                    >
                      <Text>{cat.emoji}</Text>
                      <Text style={[styles.editCatChipText, isSelected && { color: cat.color, fontWeight: "700" }]}>
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowEditTxModal(false)}>
                <Text style={styles.cancelBtnText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.editBtn} onPress={handleUpdateTransaction} disabled={editLoading}>
                {editLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.editBtnText}>Enregistrer</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ════════════════════════════════════════════════════════════════
          MODAL DÉTAIL CATÉGORIE
      ════════════════════════════════════════════════════════════════ */}
      <Modal visible={showCatModal} animationType="slide" transparent onRequestClose={() => setShowCatModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />

            {selectedCat && (
              <>
                <View style={styles.txDetailHeader}>
                  <View style={[styles.txDetailIcon, { backgroundColor: selectedCat.bg }]}>
                    <Text style={{ fontSize: 32 }}>{selectedCat.emoji}</Text>
                  </View>
                  <Text style={styles.txDetailLabel}>{selectedCat.name}</Text>
                  <Text style={styles.txDetailDate}>Catégorie personnalisée</Text>
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity style={styles.editBtn} onPress={openEditCat}>
                    <Text style={styles.editBtnText}>✏️ Modifier</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteCategory}>
                    <Text style={styles.deleteBtnText}>🗑️ Supprimer</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowCatModal(false)}>
                  <Text style={styles.cancelBtnText}>Fermer</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ════════════════════════════════════════════════════════════════
          MODAL MODIFIER CATÉGORIE
      ════════════════════════════════════════════════════════════════ */}
      <Modal visible={showEditCatModal} animationType="slide" transparent onRequestClose={() => setShowEditCatModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>✏️ Modifier la catégorie</Text>

            <Text style={styles.inputLabel}>Nom</Text>
            <TextInput
              style={styles.input}
              value={editCatName}
              onChangeText={setEditCatName}
              placeholder="Nom de la catégorie..."
              placeholderTextColor={colors.textSecondary}
              autoFocus
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowEditCatModal(false)}>
                <Text style={styles.cancelBtnText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.editBtn} onPress={handleUpdateCategory} disabled={editCatLoading}>
                {editCatLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.editBtnText}>Enregistrer</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea:       { flex: 1, backgroundColor: colors.background },
  centered:       { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText:    { marginTop: 12, color: colors.textSecondary, fontSize: 14 },

  // Header
  header:         { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  backBtn:        { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" },
  backIcon:       { fontSize: 20, color: colors.text, fontWeight: "600" },
  headerTitle:    { fontSize: 17, fontWeight: "800", color: colors.text, textAlign: "center" },
  headerSub:      { fontSize: 12, color: colors.textSecondary, textAlign: "center", marginTop: 2 },

  // Filtres
  filterRow:      { flexDirection: "row", padding: 12, gap: 8, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  filterBtn:      { flex: 1, paddingVertical: 8, borderRadius: 20, alignItems: "center", backgroundColor: colors.background, borderWidth: 1, borderColor: colors.borderLight },
  filterBtnActive:{ backgroundColor: colors.primary, borderColor: colors.primary },
  filterText:     { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  filterTextActive:{ color: "#fff" },

  // Section catégories
  catSection:     { paddingVertical: 12, paddingLeft: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  catSectionTitle:{ fontSize: 11, fontWeight: "700", color: colors.textSecondary, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
  catScroll:      { gap: 8, paddingRight: 16 },
  catChip:        { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  catChipEmoji:   { fontSize: 14 },
  catChipName:    { fontSize: 12, fontWeight: "600" },
  catChipEdit:    { fontSize: 10, opacity: 0.7 },

  // Liste transactions
  scroll:         { flex: 1 },
  dateGroup:      { paddingHorizontal: 16, paddingTop: 16 },
  dateLabel:      { fontSize: 12, fontWeight: "700", color: colors.textSecondary, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
  txRow:          { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 14, padding: 12, marginBottom: 8, gap: 12 },
  txIcon:         { width: 44, height: 44, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  txEmoji:        { fontSize: 22 },
  txInfo:         { flex: 1 },
  txLabel:        { fontSize: 14, fontWeight: "600", color: colors.text },
  txCat:          { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  txAmount:       { fontSize: 14, fontWeight: "800" },

  // État vide
  emptyState:     { alignItems: "center", paddingTop: 60 },
  emptyEmoji:     { fontSize: 48, marginBottom: 16 },
  emptyText:      { fontSize: 16, color: colors.textSecondary },

  // Modals communs
  modalOverlay:   { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent:   { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36 },
  modalHandle:    { width: 40, height: 4, backgroundColor: colors.borderLight, borderRadius: 2, alignSelf: "center", marginBottom: 20 },
  modalTitle:     { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 16 },

  // Détail transaction/catégorie
  txDetailHeader: { alignItems: "center", marginBottom: 24 },
  txDetailIcon:   { width: 64, height: 64, borderRadius: 18, justifyContent: "center", alignItems: "center", marginBottom: 12 },
  txDetailLabel:  { fontSize: 18, fontWeight: "800", color: colors.text, textAlign: "center", marginBottom: 4 },
  txDetailAmount: { fontSize: 26, fontWeight: "800", marginBottom: 4 },
  txDetailDate:   { fontSize: 13, color: colors.textSecondary, marginBottom: 8 },
  txDetailTypeBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginBottom: 4 },
  txDetailCat:    { fontSize: 13, color: colors.textSecondary },

  // Boutons actions
  modalActions:   { flexDirection: "row", gap: 12, marginBottom: 12 },
  editBtn:        { flex: 1, backgroundColor: colors.primary, borderRadius: 14, padding: 14, alignItems: "center" },
  editBtnText:    { color: "#fff", fontWeight: "700", fontSize: 14 },
  deleteBtn:      { flex: 1, backgroundColor: colors.danger, borderRadius: 14, padding: 14, alignItems: "center" },
  deleteBtnText:  { color: "#fff", fontWeight: "700", fontSize: 14 },
  cancelBtn:      { flex: 1, backgroundColor: colors.background, borderRadius: 14, padding: 14, alignItems: "center", borderWidth: 1, borderColor: colors.borderLight },
  cancelBtnText:  { color: colors.textSecondary, fontWeight: "600", fontSize: 14 },

  // Inputs
  inputLabel:     { fontSize: 13, fontWeight: "600", color: colors.textSecondary, marginBottom: 6, marginTop: 12 },
  input:          { borderWidth: 1, borderColor: colors.borderLight, borderRadius: 12, padding: 12, fontSize: 15, color: colors.text, backgroundColor: colors.background },

  // Chips catégorie dans edit
  editCatChip:    { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: colors.borderLight, marginRight: 8, backgroundColor: colors.background },
  editCatChipText:{ fontSize: 12, color: colors.textSecondary },
});