import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../../theme/colors";

export default function QuickActions({ onAdd, onStats, onMobileMoney, onHistory }) {
  const actions = [
    {
      icon: "➕",
      label: "Ajouter",
      gradient: [colors.gradientStart, colors.gradientMiddle],
      onPress: onAdd,
    },
    {
      icon: "📊",
      label: "Statistiques",
      gradient: [colors.accentOrange, "#FF6B35"],
      onPress: onStats,
    },
    {
      icon: "💸",
      label: "Transfert",
      gradient: [colors.success, "#00C48C"],
      onPress: onMobileMoney,
    },
    {
      icon: "📝",
      label: "Historique",
      gradient: [colors.info, "#3B82F6"],
      onPress: onHistory,
    },
  ];

  return (
    <View style={styles.container}>
      {actions.map((action, index) => (
        <TouchableOpacity
          key={index}
          style={styles.actionWrapper}
          onPress={action.onPress}
          activeOpacity={0.7}
        >
          {/* Bouton avec gradient */}
          <LinearGradient
            colors={action.gradient}
            style={styles.iconButton}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.icon}>{action.icon}</Text>
          </LinearGradient>
          
          {/* Label */}
          <Text style={styles.label} numberOfLines={1}>
            {action.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },

  actionWrapper: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 6,
  },

  iconButton: {
    width: 60,
    height: 60,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    ...colors.shadow.medium,
  },

  icon: {
    fontSize: 26,
  },

  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    textAlign: "center",
  },
});