import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import colors from "../theme/colors";

export default function BottomTabBar({ navigation, activeRoute = "Dashboard" }) {
  const tabs = [
    { icon: "🏠", label: "Accueil", route: "Dashboard" },
    { icon: "💰", label: "Soldes", route: "Balances" },
    { icon: "📊", label: "Stats", route: "Statistics" },
    { icon: "📱", label: "Mobile", route: "MobileMoney" },
    { icon: "⋯", label: "Plus", route: "More" },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab, index) => {
        const isActive = activeRoute === tab.route;

        return (
          <TouchableOpacity
            key={index}
            style={styles.tab}
            onPress={() => {
              if (navigation && tab.route !== activeRoute) {
                // navigation.navigate(tab.route);
                console.log("Navigate to:", tab.route);
              }
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, isActive && styles.iconActive]}>
              <Text style={[styles.icon, isActive && styles.iconActiveText]}>
                {tab.icon}
              </Text>
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...colors.shadow.small,
  },

  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },

  iconActive: {
    backgroundColor: colors.primaryLight,
  },

  icon: {
    fontSize: 20,
  },

  iconActiveText: {
    // Optionnel : changer la couleur de l'emoji actif
  },

  label: {
    fontSize: 11,
    fontWeight: "500",
    color: colors.textMuted,
  },

  labelActive: {
    color: colors.primary,
    fontWeight: "600",
  },
});