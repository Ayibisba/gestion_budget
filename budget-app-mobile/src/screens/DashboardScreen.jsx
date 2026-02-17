import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaViewBase
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getDashboard } from "../services/api";
import colors from "../theme/colors";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import BalanceCard from "../components/dashboard/BalanceCard";
import QuickActions from "../components/dashboard/QuickActions";
import AICard from "../components/dashboard/AICard";
import CategoryList from "../components/dashboard/CategoryList";
import TransactionList from "../components/dashboard/TransactionList";
import BottomTabBar from "../components/BottomTabBar";
import WeeklySpendingChart from "../components/dashboard/WeeklySpendingChart";


export default function DashboardScreen({ navigation }) {
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  
  useEffect(() => {
    const init = async () => {
      const id = await AsyncStorage.getItem("userId");
      const name = await AsyncStorage.getItem("userName");
     
      if (id) {
        loadDashboard(id);
      }
    };

    init();
  }, []);

  const loadDashboard = async (userId) => {
    try {
      const name = await AsyncStorage.getItem("userName");
      const token = await AsyncStorage.getItem("token");
      setUserName(name || "Utilisateur");

      if (userId) {
        console.log("📡 [DASHBOARD] Appel API avec userId:", userId);
        const data = await getDashboard(userId);
        console.log("✅ [DASHBOARD] Données reçues:", data);
        setDashboardData(data);
      }
    } catch (error) {
      console.error("❌ [DASHBOARD] Erreur:", error);
      console.error("❌ [DASHBOARD] Détails:", error.response?.data);

      if (error.response?.status === 401 || error.response?.status === 403) {
        await AsyncStorage.clear();
        navigation.replace("Auth");
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    const userId = await AsyncStorage.getItem("userId");
    if (userId) {
      await loadDashboard(userId);
    }
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    navigation.replace("Auth");
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.gradientStart} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header compact avec solde */}
        <DashboardHeader
          userName={userName}
          totalBalance={dashboardData?.totalBalance}
          onLogout={handleLogout}
        />

        {/* Cartes Revenus/Dépenses */}
        <BalanceCard
          income={dashboardData?.totalRevenu}
          expense={dashboardData?.totalDepense}
        />

        {/* Actions rapides */}
        <QuickActions navigation={navigation} />

        {/* Performance IA */}
        <AICard
          taux={dashboardData?.tauxAutomatisationIA || 0}
          count={dashboardData?.nombreTransactionsClassifiees || 0}
        />

        {/* Dépenses par catégorie */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dépenses par catégorie</Text>
            <TouchableOpacity onPress={() => console.log("Voir toutes les catégories")}>
              <Text style={styles.sectionLink}>Voir tout</Text>
            </TouchableOpacity>
          </View>
          <CategoryList
            data={dashboardData?.depensesParCategorie || []}
            total={dashboardData?.totalDepense || 0}
          />
        </View>

        {/* Transactions récentes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transactions récentes</Text>
            <TouchableOpacity onPress={() => console.log("Voir toutes les transactions")}>
              <Text style={styles.sectionLink}>Voir tout</Text>
            </TouchableOpacity>
          </View>
          <TransactionList data={dashboardData?.dernieresTransactions || []} />
        </View>

        {/* Espace pour la bottom bar */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Bottom Tab Bar */}
      <BottomTabBar navigation={navigation} activeRoute="Dashboard" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    paddingBottom: 20,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },

  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },

  sectionLink: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
});