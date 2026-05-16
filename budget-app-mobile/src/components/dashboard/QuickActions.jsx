import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import colors from "../../theme/colors";

export default function QuickActions({ navigation }) {
  return (
    <View style={styles.container}>
      
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("SavingGoal")}
        activeOpacity={0.7}
      >
        <Text style={styles.icon}>💰</Text>
        <Text style={styles.label}>Épargne</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("MobileMoney")}
        activeOpacity={0.7}
      >
        <Text style={styles.icon}>💸</Text>
        <Text style={styles.label}>Mobile</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },

  button: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    ...colors.shadow.small,
  },

  icon: {
    fontSize: 18,
    marginRight: 8,
  },

  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
});