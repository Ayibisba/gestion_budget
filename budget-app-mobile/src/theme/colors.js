const colors = {
  // ===== FONDS =====
  background: "#F8F9FA",    
  surface: "#FFFFFF",
  surfaceGlass: "rgba(255, 255, 255, 0.7)",
  surfaceElevated: "#FFFFFF",
  
  // ===== HEADER PREMIUM =====
  headerDark: "#1A1A2E", 

  // ===== GRADIENTS SIGNATURE =====
  gradientStart: "#667EEA",   
  gradientMiddle: "#764BA2",    
  gradientEnd: "#F093FB",      
  
  // Alternative gradient (pour cartes)
  gradientCard1: "#4FACFE",
  gradientCard2: "#00F2FE",
  
  // ===== COULEURS PRINCIPALES =====
  primary: "#667EEA",          
  primaryLight: "#A0AFF5",
  primaryDark: "#4D5FBD",
  
  accent: "#FF6B9D",           
  accentSoft: "#FFB3D9",
  accentOrange: "#FF8C42",      
  
  // ===== STATUTS AVEC PERSONNALITÉ =====
  success: "#00D9A5",           
  successLight: "#B3F5E8",
  
  danger: "#FF5E78",           
  dangerLight: "#FFD0D9",
  
  warning: "#FFB74D",           
  warningLight: "#FFE4B8",
  
  info: "#4FC3F7",              
  infoLight: "#D1F2FF",
  
  // ===== TEXTE =====
  text: "#2D3436",             
  textSecondary: "#636E72",
  textMuted: "#B2BEC3",
  textLight: "#FFFFFF",
  textOnPrimary: "#FFFFFF",
  
  // ===== BORDURES & SÉPARATEURS =====
  border: "#E8EAED",
  borderLight: "#F1F3F5",
  divider: "#DFE6E9",
  
  // ===== ICÔNES PAR CATÉGORIE =====
  categories: {
    alimentation: {
      bg: "#FFE4E1",
      color: "#FF6B9D",
      gradient: ["#FF9A9E", "#FECFEF"],
    },
    transport: {
      bg: "#E0F2FE",
      color: "#4FC3F7",
      gradient: ["#4FC3F7", "#667EEA"],
    },
    loisirs: {
      bg: "#FFF3E0",
      color: "#FFB74D",
      gradient: ["#FFB74D", "#FF8C42"],
    },
    sante: {
      bg: "#F3E5F5",
      color: "#BA68C8",
      gradient: ["#BA68C8", "#9C27B0"],
    },
    logement: {
      bg: "#E8F5E9",
      color: "#66BB6A",
      gradient: ["#66BB6A", "#43A047"],
    },
    shopping: {
      bg: "#FFF9C4",
      color: "#FFD54F",
      gradient: ["#FFD54F", "#FFC107"],
    },
    education: {
      bg: "#E3F2FD",
      color: "#42A5F5",
      gradient: ["#42A5F5", "#1E88E5"],
    },
    autres: {
      bg: "#F5F5F5",
      color: "#9E9E9E",
      gradient: ["#BDBDBD", "#757575"],
    },
  },
  
  // ===== OMBRES =====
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