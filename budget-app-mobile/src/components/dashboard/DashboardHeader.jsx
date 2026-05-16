import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../../theme/colors";

export default function DashboardHeader({
  userName = "Utilisateur",
  totalBalance = 0,
  onMenuPress,
}) {

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bonjour";
    if (hour < 18) return "Bon après-midi";
    return "Bonsoir";
  };

  const formatBalance = (amount) => {
    return new Intl.NumberFormat("fr-FR").format(amount || 0);
  };

  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientMiddle, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.header}
    >
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />

      {/* TOP ROW — Menu + Greeting sur la même ligne */}
      <View style={styles.topRow}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={onMenuPress}
          activeOpacity={0.7}
        >
          <View style={styles.menuIcon}>
            <View style={styles.menuLine} />
            <View style={[styles.menuLine, { width: 14 }]} />
            <View style={styles.menuLine} />
          </View>
        </TouchableOpacity>


        <View style={styles.greetingInline}>
          <Text style={styles.greeting}>{getGreeting()} 👋</Text>
          <Text style={styles.userName}>{userName}</Text>
        </View>
      </View>

      {/* SOLDE TOTAL */}
      <View style={styles.balanceContainer}>
        <Text style={styles.balanceLabel}>SOLDE TOTAL</Text>
        <View style={styles.balanceRow}>
          <Text style={styles.balanceAmount}>
            {formatBalance(totalBalance)}
          </Text>
          <Text style={styles.currency}>FCFA</Text>
          
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 55,
    overflow: "hidden",
  },

  decorCircle1: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.07)",
    top: -40,
    right: -40,
  },
  decorCircle2: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.05)",
    bottom: 10,
    left: -30,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 130,
    marginBottom: 24,
  },

  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,             // ne rétrécit pas si le texte est long
  },

  menuIcon: {
    gap: 5,
    alignItems: "flex-start",
  },

  menuLine: {
    width: 20,
    height: 2,
    backgroundColor: colors.textLight,
    borderRadius: 1,
  },

  
  
  greetingInline: {
    flex: 1,
  },

  greeting: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 2,
  },

  userName: {
    color: colors.textLight,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },

  // SOLDE
  balanceContainer: {
    marginTop: 4,
  },

  balanceLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1.2,
    marginBottom: 8,
  },

  balanceRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },

  balanceAmount: {
    color: colors.textLight,
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1,
    lineHeight: 42,
  },

  currency: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },

  variationBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 4,
  },

  variationText: {
    color: colors.textLight,
    fontSize: 12,
    fontWeight: "700",
  },
});