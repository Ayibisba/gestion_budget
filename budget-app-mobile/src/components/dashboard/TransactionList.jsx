import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../../theme/colors";

export default function TransactionList({ data = [] }) {
  if (!data.length) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <Text style={styles.emptyEmoji}>💸</Text>
        </View>
        <Text style={styles.empty}>Aucune transaction</Text>
        <Text style={styles.emptySubtitle}>
          Vos transactions récentes s'afficheront ici
        </Text>
      </View>
    );
  }

  const formatCurrency = (amount) => {
    return `${amount?.toLocaleString("fr-FR") || 0} FCFA`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Aujourd'hui";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Hier";
    } else {
      return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    }
  };

  // Obtenir l'icône et le style selon la catégorie
  const getTransactionStyle = (transaction) => {
    const description = transaction.description?.toLowerCase() || "";
    
    if (description.includes("alimentation") || description.includes("supermarché") || description.includes("restaurant")) {
      return { emoji: "🍔", bg: colors.categories.alimentation.bg, color: colors.categories.alimentation.color };
    }
    if (description.includes("salaire") || description.includes("revenu")) {
      return { emoji: "💰", bg: colors.successLight, color: colors.success };
    }
    if (description.includes("transport") || description.includes("taxi") || description.includes("essence")) {
      return { emoji: "🚗", bg: colors.categories.transport.bg, color: colors.categories.transport.color };
    }
    if (description.includes("santé") || description.includes("médical") || description.includes("pharmacie")) {
      return { emoji: "💊", bg: colors.categories.sante.bg, color: colors.categories.sante.color };
    }
    if (description.includes("freelance") || description.includes("projet")) {
      return { emoji: "💼", bg: colors.infoLight, color: colors.info };
    }
    if (description.includes("shopping") || description.includes("achat")) {
      return { emoji: "🛍️", bg: colors.categories.shopping.bg, color: colors.categories.shopping.color };
    }
    
    // Par défaut selon le type
    if (transaction.type === "REVENU") {
      return { emoji: "📈", bg: colors.successLight, color: colors.success };
    } else {
      return { emoji: "📉", bg: colors.dangerLight, color: colors.danger };
    }
  };

  return (
    <View style={styles.container}>
      {data.map((transaction, index) => {
        const style = getTransactionStyle(transaction);
        const isIncome = transaction.type === "REVENU";

        return (
          <TouchableOpacity
            key={index}
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => {
              console.log("Transaction cliquée:", transaction);
            }}
          >
            {/* Icône */}
            <View style={[styles.iconContainer, { backgroundColor: style.bg }]}>
              <Text style={styles.icon}>{style.emoji}</Text>
            </View>

            {/* Info */}
            <View style={styles.info}>
              <Text style={styles.description} numberOfLines={1}>
                {transaction.description}
              </Text>
              <Text style={styles.date}>
                {formatDate(transaction.createdAt || transaction.date)}
              </Text>
            </View>

            {/* Montant */}
            <View style={styles.amountContainer}>
              <Text
                style={[
                  styles.amount,
                  { color: isIncome ? colors.success : colors.danger },
                ]}
              >
                {isIncome ? "+" : "-"}
                {formatCurrency(transaction.amount)}
              </Text>
              
              {/* Badge optionnel */}
              {transaction.categoryName && (
                <View style={[styles.badge, { backgroundColor: style.bg }]}>
                  <Text style={[styles.badgeText, { color: style.color }]}>
                    {transaction.categoryName}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    ...colors.shadow.small,
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  icon: {
    fontSize: 22,
  },

  info: {
    flex: 1,
    marginRight: 12,
  },

  description: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },

  date: {
    fontSize: 12,
    color: colors.textMuted,
  },

  amountContainer: {
    alignItems: "flex-end",
  },

  amount: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },

  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "600",
  },

  // État vide
  emptyContainer: {
    paddingVertical: 48,
    alignItems: "center",
  },

  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.borderLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  emptyEmoji: {
    fontSize: 40,
  },

  empty: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 6,
  },

  emptySubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});