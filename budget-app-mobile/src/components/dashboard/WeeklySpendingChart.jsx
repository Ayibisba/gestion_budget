// components/dashboard/WeeklySpendingChart.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../../theme/colors";

export default function WeeklySpendingChart({ data = [280, 320, 290, 410, 380, 350, 400] }) {
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const maxValue = Math.max(...data);
  const average = Math.round(data.reduce((a, b) => a + b, 0) / data.length);
  const total = data.reduce((a, b) => a + b, 0);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.surface, colors.surfaceVariant]}
        style={styles.card}
      >
        <Text style={styles.title}># Dépenses</Text>
        <Text style={styles.subtitle}>Cette semaine</Text>

        {/* Graphique à barres */}
        <View style={styles.chartContainer}>
          {data.map((value, index) => {
            const height = (value / maxValue) * 100;
            return (
              <View key={index} style={styles.barWrapper}>
                <View style={[styles.bar, { height: height }]}>
                  <LinearGradient
                    colors={[colors.primary, colors.secondary]}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 1 }}
                    end={{ x: 0, y: 0 }}
                  />
                </View>
                <Text style={styles.dayLabel}>{days[index]}</Text>
              </View>
            );
          })}
        </View>

        {/* Statistiques */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{average} €</Text>
            <Text style={styles.statLabel}>MOYENNE/JOUR</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{total} €</Text>
            <Text style={styles.statLabel}>TOTAL SEMAINE</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  card: {
    borderRadius: 24,
    padding: 20,
    ...colors.shadow.medium,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 120,
    marginBottom: 24,
  },
  barWrapper: {
    alignItems: "center",
    flex: 1,
  },
  bar: {
    width: 20,
    backgroundColor: colors.borderLight,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 8,
  },
  dayLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "500",
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 16,
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: "600",
  },
});