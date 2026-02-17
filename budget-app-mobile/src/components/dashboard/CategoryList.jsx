// components/dashboard/CategoryList.js
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../../theme/colors";

export default function CategoryList({ data = [], total }) {
  if (!data || data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.empty}>Aucune catégorie</Text>
      </View>
    );
  }

  const formatCurrency = (amount) => {
    return `${amount?.toLocaleString("fr-FR") || 0} €`;
  };

  const getCategoryStyle = (categoryName) => {
    const name = categoryName?.toLowerCase() || "";
    
    if (name.includes("alimentation")) {
      return { emoji: "🍔", ...colors.categories.alimentation };
    }
    if (name.includes("transport")) {
      return { emoji: "🚗", ...colors.categories.transport };
    }
    if (name.includes("loisir")) {
      return { emoji: "🎮", ...colors.categories.loisirs };
    }
    if (name.includes("achat") || name.includes("shopping")) {
      return { emoji: "🛍️", ...colors.categories.shopping };
    }
    return { emoji: "📦", ...colors.categories.autres };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}># Catégories</Text>
        <Text style={styles.subtitle}>Répartition</Text>
      </View>

      <View style={styles.totalContainer}>
        <Text style={styles.totalAmount}>{formatCurrency(total)}</Text>
        <Text style={styles.totalLabel}>total</Text>
      </View>

      {data.slice(0, 4).map((category, index) => {
        const percentage = total > 0 ? (category.totalAmount / total) * 100 : 0;
        const style = getCategoryStyle(category.categoryName);

        return (
          <TouchableOpacity key={index} style={styles.categoryRow}>
            <View style={styles.categoryInfo}>
              <LinearGradient
                colors={style.gradient}
                style={styles.iconContainer}
              >
                <Text style={styles.icon}>{style.emoji}</Text>
              </LinearGradient>
              <View style={styles.categoryText}>
                <Text style={styles.categoryName}>{category.categoryName}</Text>
                <Text style={styles.categoryPercentage}>
                  {percentage.toFixed(0)}%
                </Text>
              </View>
            </View>
            <Text style={styles.categoryAmount}>
              {formatCurrency(category.totalAmount)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    ...colors.shadow.medium,
  },
  header: {
    marginBottom: 16,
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
  },
  totalContainer: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    alignItems: "center",
  },
  totalAmount: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 4,
  },
  totalLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "600",
  },
  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  categoryInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    fontSize: 22,
  },
  categoryText: {
    gap: 4,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  categoryPercentage: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: "500",
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
});