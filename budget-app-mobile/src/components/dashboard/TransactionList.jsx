import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import colors from "../../theme/colors";
import { categories } from "../../constants/categories";

const getStyle = (transaction) => {
  const catName = transaction.categoryName?.toLowerCase() || "";
  const desc = transaction.description?.toLowerCase() || "";
  
  const found = categories.find(c => 
    catName.includes(c.name.toLowerCase()) || 
    (c.name === "Alimentation" && desc.includes("restaurant")) ||
    (c.name === "Transport" && desc.includes("taxi"))
  );
  
  return found || categories.find(c => c.name === "Autres");
};

export default function TransactionList({ data = [] }) {

  if (!data || data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Aucune transaction récente</Text>
      </View>
    );
  }

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("fr-FR").format(amount || 0);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "numeric", month: "short",
    });
  };

  return (
    <View style={styles.container}>
      {data.slice(0, 6).map((transaction, index) => {
        const style    = getStyle(transaction);
        const isRevenu = transaction.type === "REVENU";

        return (
          <TouchableOpacity
            key={transaction.id || index}
            style={styles.card}
            activeOpacity={0.7}
          >
            <View style={[styles.iconBox, { backgroundColor: style.bg }]}>
              <Text style={styles.icon}>{style.emoji}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={1}>
                {transaction.description || "Transaction"}
              </Text>
              <Text style={styles.category}>
                {transaction.categoryName || "Autres"}
              </Text>
            </View>
            <View style={styles.right}>
              <Text style={[styles.amount, {
                color: isRevenu ? colors.success : colors.danger
              }]}>
                {isRevenu ? "+" : "-"}{formatCurrency(transaction.amount)}
              </Text>
              <Text style={styles.date}>
                {formatDate(transaction.createdAt || transaction.date)}
              </Text>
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
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    ...colors.shadow.small,
  },
  iconBox: {
    width: 44, height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    flexShrink: 0,
  },
  icon: { fontSize: 20 },
  info: { flex: 1, marginRight: 8 },
  title: { fontSize: 14, fontWeight: "700", color: colors.text.light, marginBottom: 2 },
  category: { fontSize: 12, color: colors.textSecondary },
  right: { alignItems: "flex-end" },
  amount: { fontSize: 15, fontWeight: "800", marginBottom: 2 },
  date: { fontSize: 11, color: colors.textSecondary },
  emptyContainer: { paddingVertical: 32, alignItems: "center" },
  emptyText: { fontSize: 14, color: colors.textSecondary },
});