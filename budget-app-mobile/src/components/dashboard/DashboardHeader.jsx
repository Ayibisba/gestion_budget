// components/dashboard/DashboardHeader.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../../theme/colors";

export default function DashboardHeader({ userName, totalBalance, onLogout }) {
  const formatCurrency = (amount) => {
    if (!amount) return "0 €";
    return amount.toLocaleString("fr-FR") + " €";
  };

  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientMiddle, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.header}
    >
      <View style={styles.content}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.greeting}>Bonjour 👋</Text>
            <Text style={styles.name}>{userName || "Utilisateur"}</Text>
          </View>
          <TouchableOpacity style={styles.avatarContainer} onPress={onLogout}>
            <LinearGradient
              colors={["rgba(255,255,255,0.4)", "rgba(255,255,255,0.1)"]}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>
                {userName?.charAt(0)?.toUpperCase() || "U"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>TOTAL DES VENTES</Text>
          <View style={styles.balanceRow}>
            <Text style={styles.balanceAmount}>{formatCurrency(totalBalance)}</Text>
            <View style={styles.trendBadge}>
              <Text style={styles.trendIcon}>↑</Text>
              <Text style={styles.trendText}>+12,5%</Text>
            </View>
          </View>
          <Text style={styles.comparison}>
            contre 2 531,00 € le mois dernier
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  content: {
    gap: 20,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    color: colors.textLight,
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 4,
  },
  name: {
    color: colors.textLight,
    fontSize: 20,
    fontWeight: "700",
  },
  avatarContainer: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  avatarText: {
    color: colors.textLight,
    fontWeight: "700",
    fontSize: 20,
  },
  balanceContainer: {
    gap: 8,
  },
  balanceLabel: {
    color: colors.textLight,
    fontSize: 12,
    fontWeight: "600",
    opacity: 0.9,
    letterSpacing: 0.5,
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  balanceAmount: {
    color: colors.textLight,
    fontSize: 32,
    fontWeight: "800",
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  trendIcon: {
    color: colors.textLight,
    fontSize: 14,
    fontWeight: "700",
  },
  trendText: {
    color: colors.textLight,
    fontSize: 12,
    fontWeight: "600",
  },
  comparison: {
    color: colors.textLight,
    fontSize: 12,
    opacity: 0.8,
  },
});