import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import colors from "../../theme/colors";

export default function CustomDrawer({ navigation }) {

  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  // ✅ Lit les infos depuis AsyncStorage directement
  useEffect(() => {
    const loadUser = async () => {
      const name  = await AsyncStorage.getItem("userName");
      const email = await AsyncStorage.getItem("userEmail") || "";
      setUserName(name || "Utilisateur");
      setUserEmail(email);
    };
    loadUser();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.clear();
    // ✅ Utilise reset pour sortir proprement du Drawer + Stack
    navigation.reset({
      index: 0,
      routes: [{ name: "Auth" }],
    });
  };

  const firstLetter = userName?.charAt(0)?.toUpperCase() || "U";
  const firstName   = userName?.split(" ")[0] || "Utilisateur";

  return (
    <DrawerContentScrollView
      contentContainerStyle={styles.container}
      scrollEnabled={false}
    >
      {/* EN-TÊTE */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>{firstLetter}</Text>
        </View>
        <Text style={styles.userName}>{userName}</Text>
        {userEmail ? (
          <Text style={styles.userEmail}>{userEmail}</Text>
        ) : null}
      </View>

      {/* MENU */}
      <View style={styles.menuSection}>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate("Profile");
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.menuIcon}>👤</Text>
          <Text style={styles.menuItemText}>Mon Profil</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate("Settings");
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.menuIcon}>⚙️</Text>
          <Text style={styles.menuItemText}>Paramètres</Text>
        </TouchableOpacity>

      </View>

      {/* DÉCONNEXION */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.menuIcon}>🚪</Text>
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>
      </View>

    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },

  header: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    marginBottom: 16,
  },

  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  avatarText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  userName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A2E",
  },

  userEmail: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },

  menuSection: {
    paddingHorizontal: 12,
    flex: 1,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 4,
  },

  menuIcon: {
    fontSize: 22,
    marginRight: 16,
  },

  menuItemText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1A1A2E",
  },

  footer: {
    padding: 20,
    paddingBottom: 40,
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "rgba(239, 68, 68, 0.1)",
  },

  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#EF4444",
  },
});