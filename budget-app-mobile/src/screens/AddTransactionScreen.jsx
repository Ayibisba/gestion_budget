import React, { useState, useEffect, useRef } from "react";
import {
  View,Text,TextInput,TouchableOpacity,StyleSheet,
  ScrollView,SafeAreaView,StatusBar,ActivityIndicator,
  KeyboardAvoidingView,Platform, Alert,Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { addTransaction, getCategories, classifyLabel, createCategory } from "../services/api";
import colors from "../theme/colors";
import { categories,getCategoriesByType, getCategoryByName } from "../constants/categories";

const DEFAULT_CATEGORIES = categories;

const AVAILABLE_EMOJIS = ["🍔", "🚗", "🎬", "🏥", "🏠", "🛍️", "📚", "💼", "🎮", "☕", "🍷", "🎵", "📱", "💪", "🌴", "🎁", "⚡", "💰", "💎"];
const AVAILABLE_COLORS = ["#6366F1", "#EF4444", "#10B981", "#F59E0B", "#EC4899", "#3B82F6", "#06B6D4", "#6B7280"];

export default function AddTransactionScreen({ navigation }) {
  const [type, setType] = useState("DEPENSE");
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("");
  const [categoryId, setCategoryId] = useState(null);
  const [localCategories, setLocalCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);

  const [suggestedCategory, setSuggestedCategory] = useState(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const timeoutRef = useRef(null);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [selectedColor, setSelectedColor] = useState("#6366F1");
  const [selectedEmoji, setSelectedEmoji] = useState("📦");
  const [creatingCategory, setCreatingCategory] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

useEffect(() => {
  setCategoryId(null);
  setSuggestedCategory(null);
 }, [type]);


  const loadCategories = async () => {
    try {
      const userId = await AsyncStorage.getItem("userId");
      setUserId(userId);
      if (userId) {
        const data = await getCategories(userId);
         if (data && data.length > 0) {
        const merged = data.map(backendCat => {
          const frontCat = getCategoryByName(backendCat.name);
          return {
            ...backendCat,
            emoji: frontCat?.emoji || "📋",
            color: frontCat?.color || "#9CA3AF",
            bg:    frontCat?.bg    || "#F9FAFB",
            type:  frontCat?.type  || "BOTH",
          };
        });
        setLocalCategories(merged);
      }
    }
  } catch (e) {}
};

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (!label || label.length < 3 || categoryId) {
      setSuggestedCategory(null);
      return;
    }

    timeoutRef.current = setTimeout(async () => {
      setIsClassifying(true);
      try {
        const userId = await AsyncStorage.getItem("userId");
        if (userId) {
          const result = await classifyLabel(label, userId);
          if (result) {
            const isHighConfidence = result.confidencePercent >= 60;
            const isCategoryAutre = result.categoryName === "Autres" || result.categoryName === "Autre";
            
            if (isHighConfidence && !isCategoryAutre) {
              setSuggestedCategory({ ...result, notFound: false });
            } else {
              setSuggestedCategory({ notFound: true, label: label });
            }
          }
        }
      } catch (error) {
        setSuggestedCategory({ notFound: true, label: label });
      } finally {
        setIsClassifying(false);
      }
    }, 500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [label, categoryId]);

  const acceptSuggestion = () => {
    if (suggestedCategory && !suggestedCategory.notFound) {
      setCategoryId(suggestedCategory.categoryId);
      setSuggestedCategory(null);
    }
  };

  const openCreateCategoryModal = () => {
    setNewCategoryName(label || "");
    setShowCategoryModal(true);
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert("Erreur", "Veuillez entrer un nom de catégorie");
      return;
    }

    setCreatingCategory(true);
    try {
      const userId = await AsyncStorage.getItem("userId");
      
      const categoryData = {
        name: newCategoryName.trim(),
        emoji: selectedEmoji,
        color: selectedColor,
      };
      
      const newCategory = await createCategory(userId, categoryData);
      
      setLocalCategories([...localCategories, newCategory]);
      setCategoryId(newCategory.id);
      setShowCategoryModal(false);
      setNewCategoryName("");
      setSuggestedCategory(null);
      
      Alert.alert("✅ Succès", `Catégorie "${newCategoryName}" créée !`);
    } catch (error) {
      Alert.alert("Erreur", "Impossible de créer la catégorie");
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleSubmit = async () => {
     if (!userId) {
        Alert.alert("Erreur", "Session expirée...");
        return;
      }
  
     if (!amount || isNaN(amount) || Number(amount) <= 0) {
       Alert.alert("Erreur", "Veuillez entrer un montant valide");
       return;
      }
      if (!categoryId) {
       Alert.alert("Erreur", "Veuillez sélectionner une catégorie");
       return;
    }
  


    setLoading(true);
    try {

      const payload = {
        label: label || (type === "DEPENSE" ? "Dépense" : "Revenu"),
        amount: Number(amount),
        type: type,
        categoryId: categoryId,
        date: new Date().toISOString().split("T")[0],
        isSimulated: false,
      };
       console.log("📤 Envoi transaction avec userId:", userId);
       console.log("📤 Payload:", payload);

      await addTransaction(userId, payload);

      Alert.alert("✅ Succès", "Transaction ajoutée !", [
        { text: "OK", onPress: () => navigation.goBack() }
      ]);
    } catch (e) {
      Alert.alert("Erreur", e.response?.data?.message || "Impossible d'ajouter la transaction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Nouvelle Transaction</Text>
            <Text style={styles.headerSub}>Ajouter une opération</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          <View style={styles.typeRow}>
            <TouchableOpacity style={[styles.typeBtn, type === "DEPENSE" && styles.typeBtnDepense]} onPress={() => setType("DEPENSE")}>
              <Text style={[styles.typeBtnText, type === "DEPENSE" && styles.typeBtnTextActive]}>↘ Dépense</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.typeBtn, type === "REVENU" && styles.typeBtnRevenu]} onPress={() => setType("REVENU")}>
              <Text style={[styles.typeBtnText, type === "REVENU" && styles.typeBtnTextActive]}>↗ Revenu</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Montant (FCFA)</Text>
            <TextInput style={styles.amountInput} value={amount} onChangeText={(v) => setAmount(v.replace(/[^0-9]/g, ""))} keyboardType="numeric" placeholder="0" placeholderTextColor={colors.textSecondary} />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Description</Text>
            <TextInput style={styles.descInput} value={label} onChangeText={setLabel} placeholder="Ex: Déjeuner restaurant" placeholderTextColor={colors.textSecondary} />

            {isClassifying && (
              <View style={styles.classifyingIndicator}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.classifyingText}>IA analyse...</Text>
              </View>
            )}

            {/* Suggestion IA - L'IA a trouvé */}
            {suggestedCategory && !suggestedCategory.notFound && !categoryId && (
              <View style={styles.suggestionBox}>
                <View style={styles.suggestionContent}>
                  <Text style={styles.suggestionEmoji}>🤖</Text>
                  <View style={styles.suggestionInfo}>
                    <Text style={styles.suggestionLabel}>Suggestion IA :</Text>
                    <Text style={styles.suggestionCategory}>{suggestedCategory.categoryName}</Text>
                    <Text style={styles.suggestionConfidence}>Confiance : {suggestedCategory.confidencePercent}%</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.acceptButton} onPress={acceptSuggestion}>
                  <Text style={styles.acceptButtonText}>Appliquer</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Suggestion IA - L'IA n'a PAS trouvé -> Bouton Créer */}
            {suggestedCategory && suggestedCategory.notFound && !categoryId && (
              <View style={[styles.suggestionBox, styles.suggestionBoxWarning]}>
                <View style={styles.suggestionContent}>
                  <Text style={styles.suggestionEmoji}>❓</Text>
                  <View style={styles.suggestionInfo}>
                    <Text style={styles.suggestionLabel}>Catégorie non reconnue</Text>
                    <Text style={styles.suggestionCategory}>"{suggestedCategory.label}"</Text>
                    <Text style={styles.suggestionHelp}>Créez une nouvelle catégorie</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.createButton} onPress={openCreateCategoryModal}>
                  <Text style={styles.createButtonText}>✨ Créer</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Catégorie</Text>
            <View style={styles.categoryGrid}>
              {localCategories
              .filter(cat => {
                  if (cat.name === "Autres" || cat.name === "Autre") return false;
                  if (type === "REVENU" && cat.name === "Mobile") return false;
                  return cat.type === type || cat.type === "BOTH";
                })
              .map((cat) => {
                const isSelected = categoryId === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.categoryItem, isSelected && { borderColor: cat.color, borderWidth: 2, backgroundColor: cat.bg }]}
                    onPress={() => { setCategoryId(cat.id); setSuggestedCategory(null); }}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.catIcon, { backgroundColor: cat.bg }]}>
                      <Text style={styles.catEmoji}>{cat.emoji}</Text>
                    </View>
                    <Text style={[styles.catName, isSelected && { color: cat.color, fontWeight: "700" }]} numberOfLines={1}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <TouchableOpacity style={[styles.submitBtn, { backgroundColor: type === "DEPENSE" ? colors.danger : colors.success }]} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>{type === "DEPENSE" ? "Enregistrer la dépense" : "Enregistrer le revenu"}</Text>}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* MODAL DE CRÉATION DE CATÉGORIE */}
      <Modal visible={showCategoryModal} animationType="slide" transparent={true} onRequestClose={() => setShowCategoryModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>✨ Nouvelle catégorie</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>Nom de la catégorie</Text>
              <TextInput style={styles.modalInput} value={newCategoryName} onChangeText={setNewCategoryName} placeholder="Ex: Café, Abonnements..." placeholderTextColor={colors.textSecondary} autoFocus />

              <Text style={styles.modalLabel}>Choisis un emoji</Text>
              <View style={styles.emojiGrid}>
                {AVAILABLE_EMOJIS.map((emoji) => (
                  <TouchableOpacity key={emoji} style={[styles.emojiItem, selectedEmoji === emoji && styles.emojiItemSelected]} onPress={() => setSelectedEmoji(emoji)}>
                    <Text style={styles.emojiText}>{emoji}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalLabel}>Choisis une couleur</Text>
              <View style={styles.colorGrid}>
                {AVAILABLE_COLORS.map((color) => (
                  <TouchableOpacity key={color} style={[styles.colorItem, { backgroundColor: color }, selectedColor === color && styles.colorItemSelected]} onPress={() => setSelectedColor(color)} />
                ))}
              </View>

              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleCreateCategory} disabled={creatingCategory}>
                {creatingCategory ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalSubmitText}>Créer la catégorie</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" },
  backIcon: { fontSize: 20, color: colors.text.light, fontWeight: "600" },
  headerTitle: { fontSize: 17, fontWeight: "800", color: colors.text.light, textAlign: "center" },
  headerSub: { fontSize: 12, color: colors.textSecondary, textAlign: "center", marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 16 },
  typeRow: { flexDirection: "row", backgroundColor: colors.surface, borderRadius: 16, padding: 6, gap: 6, ...colors.shadow.small },
  typeBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  typeBtnDepense: { backgroundColor: colors.danger },
  typeBtnRevenu: { backgroundColor: colors.success },
  typeBtnText: { fontSize: 14, fontWeight: "600", color: colors.textSecondary },
  typeBtnTextActive: { color: "#fff", fontWeight: "700" },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 16, ...colors.shadow.small },
  cardLabel: { fontSize: 13, fontWeight: "600", color: colors.textSecondary, marginBottom: 12 },
  amountInput: { fontSize: 36, fontWeight: "800", color: colors.text.light, padding: 0 },
  descInput: { fontSize: 15, color: colors.text.light, padding: 0 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  categoryItem: { width: "22%", alignItems: "center", padding: 8, borderRadius: 12, backgroundColor: colors.background, borderWidth: 2, borderColor: "transparent" },
  catIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: "center", alignItems: "center", marginBottom: 6 },
  catEmoji: { fontSize: 22 },
  catName: { fontSize: 11, color: colors.textSecondary, fontWeight: "500", textAlign: "center" },
  submitBtn: { height: 54, borderRadius: 16, justifyContent: "center", alignItems: "center", marginTop: 8, ...colors.shadow.medium },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  classifyingIndicator: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  classifyingText: { fontSize: 12, color: colors.textSecondary, marginLeft: 8 },
  suggestionBox: { marginTop: 12, padding: 12, backgroundColor: "rgba(99, 102, 241, 0.08)", borderRadius: 12, borderWidth: 1, borderColor: colors.primary, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  suggestionBoxWarning: { borderColor: "#f59e0b", backgroundColor: "rgba(245, 158, 11, 0.08)" },
  suggestionContent: { flexDirection: "row", alignItems: "center", flex: 1 },
  suggestionEmoji: { fontSize: 24, marginRight: 12 },
  suggestionInfo: { flex: 1 },
  suggestionLabel: { fontSize: 12, color: colors.textSecondary },
  suggestionCategory: { fontSize: 16, fontWeight: "700", color: colors.text },
  suggestionConfidence: { fontSize: 12, color: colors.success, marginTop: 2 },
  suggestionHelp: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  acceptButton: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  acceptButtonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  createButton: { backgroundColor: "#f59e0b", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  createButtonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: "90%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: "700", color: colors.text.light },
  modalClose: { fontSize: 24, color: colors.textSecondary, padding: 8 },
  modalLabel: { fontSize: 14, fontWeight: "600", color: colors.textSecondary, marginBottom: 8, marginTop: 16 },
  modalInput: { borderWidth: 1, borderColor: colors.borderLight, borderRadius: 12, padding: 12, fontSize: 16, color: colors.text.light },
  emojiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  emojiItem: { width: 50, height: 50, borderRadius: 12, backgroundColor: "#f3f4f6", justifyContent: "center", alignItems: "center" },
  emojiItemSelected: { backgroundColor: "#e0e7ff", borderWidth: 2, borderColor: colors.primary },
  emojiText: { fontSize: 28 },
  colorGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  colorItem: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: "transparent" },
  colorItemSelected: { borderColor: "#fff", borderWidth: 3, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  modalSubmitBtn: { backgroundColor: colors.primary, borderRadius: 16, padding: 16, alignItems: "center", marginTop: 24, marginBottom: 20 },
  modalSubmitText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});