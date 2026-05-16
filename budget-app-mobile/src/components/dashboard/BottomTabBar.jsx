import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../../theme/colors";

export default function BottomTabBar({ state, navigation }) {
  const [modalVisible, setModalVisible] = useState(false);

  // 4 onglets : Menu à gauche, FAB Ajouter au centre
  const tabs = [
    { name: "Dashboard", label: "Accueil", icon: "🏠" },
    { name: "Statistics", label: "Stats", icon: "📊" },
    { name: "Add", label: "", icon: "➕", isFab: true },
    { name: "TransactionHistory", label: "Historique", icon: "🕐" },
    { name: "More", label: "Plus", icon: "⋮" },
  ];

  
  const moreActions = [
    { label: "Mobile Money", route: "MobileMoney", icon: "📱" },
    { label: "Épargne", route: "Saving", icon: "💰" },
  ];

  return (
    <>
      {/* Barre d'onglets */}
      <View style={styles.container}>
        <View style={styles.tabBar}>
          {tabs.map((tab, index) => {
            const isFocused = state.routes[state.index]?.name === tab.name;
            const isFab = tab.isFab;
            const isMore = tab.name === "More";

            // Bouton Plus (Menu)
            if (isMore) {
              return (
                <TouchableOpacity
                  key={tab.name}
                  style={styles.tab}
                  onPress={() => setModalVisible(true)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tabIcon, styles.moreIcon]}>
                    {tab.icon}
                  </Text>
                  <Text style={styles.tabLabel}>{tab.label}</Text>
                </TouchableOpacity>
              );
            }

            // Bouton FAB Ajouter (centre)
            if (isFab) {
              return (
                <TouchableOpacity
                  key={tab.name}
                  style={styles.fabContainer}
                  onPress={() => navigation.navigate("AddTransaction")}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={colors.gradientPrimary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.fab}
                  >
                    <Text style={styles.fabIcon}>{tab.icon}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            }

            // Onglets normaux
            return (
              <TouchableOpacity
                key={tab.name}
                style={styles.tab}
                onPress={() => navigation.navigate(tab.name)}
                activeOpacity={0.7}
              >
                <Text
                  style={[styles.tabIcon, isFocused && styles.tabIconActive]}
                >
                  {tab.icon}
                </Text>
                <Text
                  style={[styles.tabLabel, isFocused && styles.tabLabelActive]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Modal Plus (Menu) */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHandle} />
                <Text style={styles.modalTitle}>Menu Plus</Text>

                <View style={styles.modalGrid}>
                  {moreActions.map((action, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.modalItem}
                      onPress={() => {
                        setModalVisible(false);
                        navigation.navigate(action.route);
                      }}
                    >
                      <View style={styles.modalIcon}>
                        <Text style={styles.modalIconText}>{action.icon}</Text>
                      </View>
                      <Text style={styles.modalLabel}>{action.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },

  tabBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    paddingBottom: 20,
    paddingTop: 12,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },

  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
  },

  tabIcon: {
    fontSize: 22,
    marginBottom: 4,
    opacity: 0.5,
    color: "#6B7280",
  },

  tabIconActive: {
    opacity: 1,
    color: colors.primary,
  },

  moreIcon: {
    fontSize: 26,
    fontWeight: "300",
  },

  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6B7280",
  },

  tabLabelActive: {
    color: colors.primary,
  },

  fabContainer: {
    flex: 1,
    alignItems: "center",
    marginTop: -30,
  },

  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },

  fabIcon: {
    fontSize: 26,
    color: "#FFFFFF",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },

  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 20,
    textAlign: "center",
  },

  modalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  modalItem: {
    width: "48%",
    alignItems: "center",
    marginBottom: 20,
  },

  modalIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },

  modalIconText: {
    fontSize: 28,
  },

  modalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
  },
});