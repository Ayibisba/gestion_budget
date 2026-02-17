import colors from "../theme/colors";

export const OnboardingData = [
  {
    id: "1",
    title: "Bienvenue sur BudgetApp",
    subtitle: "Prenez le contrôle de vos finances en quelques clics. Simple, rapide et sécurisé.",
    icon: "💰",
    gradient: [colors.gradientStart, colors.gradientMiddle],
    features: [
      { icon: "📊", text: "Tableau de bord intuitif" },
      { icon: "🔒", text: "100% sécurisé" },
    ],
  },
  {
    id: "2",
    title: "Classification intelligente",
    subtitle: "Notre IA analyse et catégorise automatiquement vos transactions avec 95% de précision.",
    icon: "🤖",
    gradient: [colors.gradientMiddle, colors.gradientEnd],
    features: [
      { icon: "⚡", text: "Instantané" },
      { icon: "🎯", text: "95% de précision" },
    ],
  },
  {
    id: "3",
    title: "Visualisez vos dépenses",
    subtitle: "Des graphiques clairs et interactifs pour comprendre où va votre argent.",
    icon: "📈",
    gradient: [colors.gradientEnd, "#F97316"],
    features: [
      { icon: "📱", text: "Interface moderne" },
      { icon: "🎨", text: "Graphiques colorés" },
    ],
  },
  {
    id: "4",
    title: "Simulation Mobile Money",
    subtitle: "Testez Wave et Orange Money sans risque dans un environnement 100% sécurisé.",
    icon: "📲",
    gradient: ["#F97316", colors.gradientStart],
    features: [
      { icon: "✅", text: "Sans risque" },
      { icon: "🔐", text: "Données protégées" },
    ],
  },
  
];