import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { login, register } from "../services/api";
import colors from "../theme/colors";

export default function AuthScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState("login"); // "login" ou "register"
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // States pour Login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // States pour Register
  const [registerFirstName, setRegisterFirstName] = useState("");
  const [registerLastName, setRegisterLastName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");

  const handleLogin = async () => {
    if (!loginEmail || !loginPassword) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);

    try {
      console.log("🔐 [LOGIN] Tentative de connexion...");
      const response = await login(loginEmail, loginPassword);

      await AsyncStorage.setItem("token", response.token);
      await AsyncStorage.setItem("userId", response.userId.toString());
      await AsyncStorage.setItem(
        "userName",
        `${response.firstName} ${response.lastName}`
      );

      navigation.replace("Dashboard");
    } catch (error) {
      console.error("❌ [LOGIN] Erreur:", error);
      alert("Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (
      !registerFirstName ||
      !registerLastName ||
      !registerEmail ||
      !registerPhone ||
      !registerPassword
    ) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);

    try {
      await register({
      firstName: registerFirstName,
      lastName: registerLastName,
      email: registerEmail,
      phone: registerPhone,
      password: registerPassword,
    });

    alert("Inscription réussie. Connectez-vous.");
    setActiveTab("login");
  } catch (e) {
    alert("Erreur lors de l'inscription");
  } finally {
    setLoading(false);
  }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header avec logo */}
          <View style={styles.header}>
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              style={styles.logoContainer}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.logoText}>B</Text>
            </LinearGradient>

            <Text style={styles.appName}>BudgetApp</Text>
            <Text style={styles.tagline}>
              Gérez vos finances intelligemment
            </Text>
          </View>

          {/* Card avec tabs */}
          <View style={styles.card}>
            {/* Tabs (Login / Inscription) */}
            <View style={styles.tabsContainer}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "login" && styles.tabActive,
                ]}
                onPress={() => setActiveTab("login")}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === "login" && styles.tabTextActive,
                  ]}
                >
                  Connexion
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "register" && styles.tabActive,
                ]}
                onPress={() => setActiveTab("register")}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === "register" && styles.tabTextActive,
                  ]}
                >
                  Inscription
                </Text>
              </TouchableOpacity>
            </View>

            {/* Formulaire Login */}
            {activeTab === "login" && (
              <View style={styles.formContainer}>
                {/* Email */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>E-MAIL</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputIcon}>✉️</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="votre@email.com"
                      placeholderTextColor={colors.textMuted}
                      value={loginEmail}
                      onChangeText={setLoginEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>

                {/* Mot de passe */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>MOT DE PASSE</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputIcon}>🔒</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textMuted}
                      value={loginPassword}
                      onChangeText={setLoginPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeIcon}
                    >
                      <Text>{showPassword ? "👁️" : "👁️‍🗨️"}</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Lien mot de passe oublié */}
                <TouchableOpacity style={styles.forgotPassword}>
                  <Text style={styles.forgotPasswordText}>
                    Mot de passe oublié ?
                  </Text>
                </TouchableOpacity>

                {/* Bouton Connexion */}
                <TouchableOpacity
                  style={styles.submitButtonWrapper}
                  onPress={handleLogin}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={[colors.gradientStart, colors.gradientEnd]}
                    style={styles.submitButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {loading ? (
                      <ActivityIndicator color={colors.textLight} />
                    ) : (
                      <Text style={styles.submitButtonText}>Se connecter</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>Ou continuez avec</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Boutons sociaux */}
                <View style={styles.socialButtons}>
                  <TouchableOpacity style={styles.socialButton}>
                    <Text style={styles.socialIcon}>G</Text>
                    <Text style={styles.socialText}>Google</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.socialButton}>
                    <Text style={styles.socialIcon}>🍎</Text>
                    <Text style={styles.socialText}>Apple</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Formulaire Register */}
            {activeTab === "register" && (
              <View style={styles.formContainer}>
                {/* Prénom */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>PRÉNOM</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputIcon}>👤</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Jean"
                      placeholderTextColor={colors.textMuted}
                      value={registerFirstName}
                      onChangeText={setRegisterFirstName}
                    />
                  </View>
                </View>

                {/* Nom */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>NOM</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputIcon}>👤</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Dupont"
                      placeholderTextColor={colors.textMuted}
                      value={registerLastName}
                      onChangeText={setRegisterLastName}
                    />
                  </View>
                </View>

                {/* Email */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>E-MAIL</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputIcon}>✉️</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="votre@email.com"
                      placeholderTextColor={colors.textMuted}
                      value={registerEmail}
                      onChangeText={setRegisterEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                {/* Téléphone */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>TÉLÉPHONE</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputIcon}>📱</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="+221 77 123 45 67"
                      placeholderTextColor={colors.textMuted}
                      value={registerPhone}
                      onChangeText={setRegisterPhone}
                      keyboardType="phone-pad"
                    />
                  </View>
                </View>

                {/* Mot de passe */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>MOT DE PASSE</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputIcon}>🔒</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textMuted}
                      value={registerPassword}
                      onChangeText={setRegisterPassword}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeIcon}
                    >
                      <Text>{showPassword ? "👁️" : "👁️‍🗨️"}</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Bouton Inscription */}
                <TouchableOpacity
                  style={styles.submitButtonWrapper}
                  onPress={handleRegister}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={[colors.gradientStart, colors.gradientEnd]}
                    style={styles.submitButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {loading ? (
                      <ActivityIndicator color={colors.textLight} />
                    ) : (
                      <Text style={styles.submitButtonText}>S'inscrire</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* CGU */}
                <Text style={styles.termsText}>
                  En continuant, vous acceptez nos{" "}
                  <Text style={styles.termsLink}>Conditions d'utilisation</Text>{" "}
                  et notre{" "}
                  <Text style={styles.termsLink}>Politique de confidentialité</Text>
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  keyboardView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },

  header: {
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 30,
  },

  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },

  logoText: {
    fontSize: 40,
    fontWeight: "bold",
    color: colors.textLight,
  },

  appName: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },

  tagline: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  card: {
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },

  tabsContainer: {
    flexDirection: "row",
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 4,
    marginBottom: 24,
  },

  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
  },

  tabActive: {
    backgroundColor: colors.surface,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },

  tabText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textMuted,
  },

  tabTextActive: {
    color: colors.text,
  },

  formContainer: {
    gap: 16,
  },

  inputGroup: {
    marginBottom: 4,
  },

  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 8,
    letterSpacing: 0.5,
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
  },

  inputIcon: {
    fontSize: 18,
    marginRight: 12,
  },

  input: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },

  eyeIcon: {
    padding: 4,
  },

  forgotPassword: {
    alignItems: "flex-end",
    marginTop: -8,
    marginBottom: 8,
  },

  forgotPasswordText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: "600",
  },

  submitButtonWrapper: {
    height: 52,
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },

  submitButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  submitButtonText: {
    color: colors.textLight,
    fontSize: 16,
    fontWeight: "bold",
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },

  dividerText: {
    marginHorizontal: 16,
    fontSize: 13,
    color: colors.textMuted,
  },

  socialButtons: {
    flexDirection: "row",
    gap: 12,
  },

  socialButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },

  socialIcon: {
    fontSize: 18,
    marginRight: 8,
  },

  socialText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },

  termsText: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 12,
  },

  termsLink: {
    color: colors.primary,
    fontWeight: "600",
  },
});