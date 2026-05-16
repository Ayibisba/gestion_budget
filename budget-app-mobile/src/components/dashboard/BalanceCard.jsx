import React from "react";
import { View, Text, StyleSheet } from "react-native";
import colors from "../../theme/colors";

export default function BalanceCard({ income = 0, expense = 0 }) {

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "0";
    return new Intl.NumberFormat("fr-FR").format(amount);
  };

  return (
    <View style={styles.container}>
      <View style={styles.statsCard}>

        {/* REVENUS */}
        <View style={styles.statItem}>
          <View style={styles.statHeader}>
            <View style={[styles.dot, { backgroundColor: colors.success }]} />
            <Text style={styles.statLabel}>REVENUS</Text>
          </View>
          <Text style={[styles.statAmount, { color: colors.success }]}>
            {formatCurrency(income)} FCFA
          </Text>
        </View>

        {/* Séparateur */}
        <View style={styles.divider} />

        {/* DÉPENSES */}
        <View style={styles.statItem}>
          <View style={styles.statHeader}>
            <View style={[styles.dot, { backgroundColor: colors.danger }]} />
            <Text style={styles.statLabel}>DÉPENSES</Text>
          </View>
          <Text style={[styles.statAmount, { color: colors.danger }]}>
            {formatCurrency(expense)} FCFA
          </Text>
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: -20,
    marginBottom: 20,
    zIndex: 20,
  },

  statsCard: {
    backgroundColor: colors.cardBlack,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    ...colors.shadow.medium,
  },

  statItem: {
    flex: 1,
  },

  statHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  statLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  statAmount: {
    fontSize: 18,
    fontWeight: "800",
  },

  divider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginHorizontal: 16,
  },
});