const colors = {
  // ========== GRADIENTS SIGNATURE ==========
  gradientPrimary: ['#6366F1', '#8B5CF6', '#EC4899'], // Violet → Violet-rose → Rose
  gradientStart: "#667EEA",    // Violet (header)
  gradientMiddle: "#764BA2",   // Violet-rose
  gradientEnd: "#F093FB",      // Rose clair
  
  // Alternative pour cartes
  gradientCard1: "#4FACFE",
  gradientCard2: "#00F2FE",
  
  // ========== BACKGROUNDS ==========
  background: "#F5F7FA",       // Fond général (gris très clair)
  surface:        "#FFFFFF",
  surfaceGlass:   "rgba(255, 255, 255, 0.7)",
  cardBlack:      '#1A1A2E',

  card: {
    light: '#FFFFFF',          // Cards blanches
    dark: '#1A1A24',           // Cards noires (revenus/dépenses)
  },
  
  
  
  cardBlack: '#1A1A2E',        // Card noire pour revenus/dépenses
  headerDark: "#1A1A2E",
  
  // ========== COULEURS PRINCIPALES ==========
  primary: "#6366F1",          // Violet principal
  primaryLight: "#A0AFF5",
  primaryDark: "#4D5FBD",
  secondary: "#8B5CF6",        // Violet-rose
  accent: "#EC4899",           // Rose
  accentSoft: "#FFB3D9",
  accentOrange: "#FF8C42",
  
  // ========== STATUS ==========
  success: "#10B981",          // Vert (revenus)
  successLight: "#B3F5E8",
  error: "#EF4444",            // Rouge (dépenses)
  danger: "#FF5E78",
  dangerLight: "#FFD0D9",
  warning: "#F59E0B",          // Orange
  warningLight: "#FFE4B8",
  info: "#4FC3F7",             // Bleu
  infoLight: "#D1F2FF",
  
  // ========== TEXTE ==========
  text: {
    light: '#1A1A2E',          // Texte principal (mode clair)
    dark: '#F9FAFB',           // Texte principal (mode sombre)
  },
  textSecondary: "#636E72",
  textMuted: {
    light: '#6B7280',
    dark: '#9CA3AF',
  },
  textLight: "#FFFFFF",
  textOnPrimary: "#FFFFFF",
  
  // ========== BORDURES ==========
  border: "#E8EAED",
  borderLight: "#F1F3F5",
  divider: "#DFE6E9",
  
 
  
  // ========== OMBRES ==========
  shadow: {
    small: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    medium: {
      shadowColor: "#667EEA",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 4,
    },
    large: {
      shadowColor: "#667EEA",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
    },
  },
};
export default colors;