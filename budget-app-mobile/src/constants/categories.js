// src/constants/categories.js
export const categories = [
  // DÉPENSES
  { name: "Alimentation",       emoji: "🥗", color: "#FF6B6B", bg: "#FFF0F0", type: "DEPENSE" },
  { name: "Transport",          emoji: "🚌", color: "#60A5FA", bg: "#EFF6FF", type: "DEPENSE" },
  { name: "Santé",              emoji: "🩺", color: "#A78BFA", bg: "#F5F3FF", type: "DEPENSE" },
  { name: "Logement",           emoji: "🏡", color: "#34D399", bg: "#ECFDF5", type: "DEPENSE" },
  { name: "Télécommunications", emoji: "📱", color: "#22C55E", bg: "#F0FDF4", type: "DEPENSE" },
  { name: "Loisirs",            emoji: "🎵", color: "#FB923C", bg: "#FFF7ED", type: "DEPENSE" },
  { name: "Éducation",          emoji: "📖", color: "#3B82F6", bg: "#EFF6FF", type: "DEPENSE" },
  { name: "Vêtements",          emoji: "🛒", color: "#FBBF24", bg: "#FFFBEB", type: "DEPENSE" },
  { name: "Shopping",           emoji: "🛍️", color: "#EC4899", bg: "#FDF2F8", type: "DEPENSE" },

  
  // REVENUS
  { name: "Salaire",   emoji: "💳", color: "#10B981", bg: "#ECFDF5", type: "REVENU" },
  { name: "Freelance",    emoji: "💼", color: "#3B82F6", bg: "#EFF6FF", type: "REVENU" },
  { name: "Mobile Money",       emoji: "💸", color: "#F59E0B", bg: "#FFFBEB", type: "BOTH"   },
  { name: "Épargne",            emoji: "🏦", color: "#6366F1", bg: "#EEF2FF", type: "BOTH"   },
  // COMMUN
  { name: "Autres", emoji: "📋", color: "#9CA3AF", bg: "#F9FAFB", type: "BOTH" },
];

export const getCategoriesByType = (transactionType) =>
  categories.filter(c => c.type === transactionType || c.type === "BOTH");

export const getCategoryById = (id) =>
  categories.find(c => c.id === id);

export const getCategoryByName = (name) => {
  const n = name?.toLowerCase() || "";
  return categories.find(c => c.name.toLowerCase() === n)
      || categories.find(c => n.includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(n))
      || null;
};