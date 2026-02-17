// components/dashboard/BalanceCard.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../../theme/colors";

export default function BalanceCard({ income, expense }) {
  const format = (v) => `${v?.toLocaleString("fr-FR") || 0} €`;

  // Calcul des variations (à remplacer par vos vraies données)
  const incomeVariation = "+8,2%";
  const expenseVariation = "-3,1%";

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.surface, colors.surfaceVariant]}
        style={styles.card}
      >
        <View style={styles.row}>
          {/* Revenus */}
          <View style={styles.statContainer}>
            <View style={styles.statHeader}>
              <View style={[styles.indicator, { backgroundColor: colors.success }]} />
              <Text style={styles.statLabel}>REVENUS</Text>
            </View>
            <Text style={[styles.statAmount, { color: colors.success }]}>
              {format(income)}
            </Text>
            <View style={styles.variationContainer}>
              <Text style={[styles.variationIcon, { color: colors.success }]}>↑</Text>
              <Text style={[styles.variationText, { color: colors.success }]}>
                {incomeVariation}
              </Text>
            </View>
          </View>

          {/* Séparateur vertical */}
          <View style={styles.divider} />

          {/* Dépenses */}
          <View style={styles.statContainer}>
            <View style={styles.statHeader}>
              <View style={[styles.indicator, { backgroundColor: colors.danger }]} />
              <Text style={styles.statLabel}>DÉPENSES</Text>
            </View>
            <Text style={[styles.statAmount, { color: colors.danger }]}>
              {format(expense)}
            </Text>
            <View style={styles.variationContainer}>
              <Text style={[styles.variationIcon, { color: colors.danger }]}>↓</Text>
              <Text style={[styles.variationText, { color: colors.danger }]}>
                {expenseVariation}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: -10,
    marginBottom: 10,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    ...colors.shadow.medium,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statContainer: {
    flex: 1,
    gap: 6,
  },
  statHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  statAmount: {
    fontSize: 20,
    fontWeight: "700",
  },
  variationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  variationIcon: {
    fontSize: 12,
    fontWeight: "700",
  },
  variationText: {
    fontSize: 11,
    fontWeight: "600",
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
    marginHorizontal: 20,
  },
});