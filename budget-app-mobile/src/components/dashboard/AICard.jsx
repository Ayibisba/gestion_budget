import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../../theme/colors";

export default function AICard({ taux = 0, count = 0 }) {
  // Calculer le cercle de progression
  const circumference = 2 * Math.PI * 35; // rayon 35
  const progress = (taux / 100) * circumference;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.gradientCard1, colors.gradientCard2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {/* Décor */}
        <View style={styles.decorCircle} />

        <View style={styles.content}>
          {/* Texte */}
          <View style={styles.textSection}>
            <View style={styles.header}>
              <Text style={styles.icon}>🤖</Text>
              <Text style={styles.title}>IA Active</Text>
            </View>
            
            <Text style={styles.description}>
              L'IA a automatiquement classifié{" "}
              <Text style={styles.bold}>{count} transactions</Text>
            </Text>

            <View style={styles.stats}>
              <View style={styles.statBadge}>
                <Text style={styles.statLabel}>Gain de temps</Text>
                <Text style={styles.statValue}>~{Math.round(count * 0.5)} min</Text>
              </View>
            </View>
          </View>

          {/* Graphique circulaire */}
          <View style={styles.chartSection}>
            <View style={styles.circleContainer}>
              {/* Cercle de fond */}
              <View style={styles.circleBackground} />
              
              {/* Texte au centre */}
              <View style={styles.circleCenter}>
                <Text style={styles.percentage}>{taux}%</Text>
                <Text style={styles.percentageLabel}>Auto</Text>
              </View>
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
    marginBottom: 16,
  },

  card: {
    borderRadius: 20,
    padding: 20,
    overflow: "hidden",
    ...colors.shadow.medium,
  },

  decorCircle: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    top: -50,
    right: -40,
  },

  content: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  textSection: {
    flex: 1,
    marginRight: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  icon: {
    fontSize: 24,
    marginRight: 8,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textLight,
  },

  description: {
    fontSize: 14,
    color: colors.textLight,
    opacity: 0.9,
    lineHeight: 20,
    marginBottom: 12,
  },

  bold: {
    fontWeight: "700",
  },

  stats: {
    flexDirection: "row",
  },

  statBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },

  statLabel: {
    fontSize: 11,
    color: colors.textLight,
    opacity: 0.8,
    marginBottom: 2,
  },

  statValue: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textLight,
  },

  chartSection: {
    justifyContent: "center",
    alignItems: "center",
  },

  circleContainer: {
    position: "relative",
    width: 90,
    height: 90,
    justifyContent: "center",
    alignItems: "center",
  },

  circleBackground: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderWidth: 8,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },

  circleCenter: {
    justifyContent: "center",
    alignItems: "center",
  },

  percentage: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.textLight,
    marginBottom: 2,
  },

  percentageLabel: {
    fontSize: 11,
    color: colors.textLight,
    opacity: 0.8,
    fontWeight: "600",
  },
});