import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { categories } from "../../constants/categories";
import colors from "../../theme/colors";


const getCategoryStyle = (categoryName) => {
  const name = categoryName?.toLowerCase() || "";
  const found = categories.find(c => 
    name.includes(c.name.toLowerCase()) ||
    (c.name === "Alimentation" && name.includes("restaurant"))
  );
  
  return found || categories.find(c => c.name === "Autres");
};


export default function CategoryList({ data = [], total }) {

  if (!data || data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Aucune dépense ce mois</Text>
      </View>
    );
  }

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("fr-FR").format(amount || 0);

  return (
    <View style={styles.container}>
      {data.slice(0, 4).map((category, index) => {
        const percentage = total > 0
          ? Math.round((category.totalAmount / total) * 100)
          : 0;
        const style = getCategoryStyle(category.categoryName);

        return (
          <TouchableOpacity key={index} style={styles.card} activeOpacity={0.7}>
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: style.bg }]}>
                <Text style={styles.icon}>{style.emoji}</Text>
              </View>
              <View style={styles.info}>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{category.categoryName}</Text>
                  <Text style={styles.amount}>{formatCurrency(category.totalAmount)}</Text>
                </View>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, {
                    width: `${Math.min(percentage, 100)}%`,
                    backgroundColor: style.color,
                  }]} />
                </View>
                <Text style={styles.pct}>{percentage}% du total</Text>
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    ...colors.shadow.small,
  },
  row: { flexDirection: "row", alignItems: "center" },
  iconBox: {
    width: 44, height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    flexShrink: 0,
  },
  icon: { fontSize: 20 },
  info: { flex: 1 },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  name: { fontSize: 14, fontWeight: "700", color: colors.text.light },
  amount: { fontSize: 15, fontWeight: "800", color: colors.text.light },
  barBg: {
    height: 5,
    backgroundColor: colors.borderLight,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 4,
  },
  barFill: { height: "100%", borderRadius: 3 },
  pct: { fontSize: 11, color: colors.textSecondary },
  emptyContainer: { paddingVertical: 32, alignItems: "center" },
  emptyText: { fontSize: 14, color: colors.textSecondary },
});