import React, { useState, useEffect , useCallback} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getDashboard } from "../services/api";
import colors from "../theme/colors";

// Composants
import DashboardHeader from "../components/dashboard/DashboardHeader";
import BalanceCard from "../components/dashboard/BalanceCard";
import QuickActions from "../components/dashboard/QuickActions";
import CategoryList from "../components/dashboard/CategoryList";
import TransactionList from "../components/dashboard/TransactionList";



export default function DashboardScreen({ navigation }) {
  const [userName, setUserName] = useState("");
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    init();
  }, []);

  // Recharger les données à chaque fois que l'écran reçoit le focus
  useFocusEffect(
    useCallback(() => {
      const reloadData = async () => {
        const userId = await AsyncStorage.getItem("userId");
        if (userId) {
          await loadDashboard(userId);
        }
      };
      
      reloadData();
    }, [])
  );

  const init = async () => {
    try {
      const userId = await AsyncStorage.getItem("userId");
      const name = await AsyncStorage.getItem("userName");
      
      setUserName(name || "Utilisateur");
      
      if (userId) {
        await loadDashboard(userId);
      }
    } catch (error) {
      console.error("❌ Erreur init:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadDashboard = async (userId) => {
    try {
      const data = await getDashboard(userId);
      setDashboardData(data);
    } catch (error) {
      console.error("❌ Erreur:", error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        await AsyncStorage.clear();
        navigation.replace("Auth");
      }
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  const totalBalance = (dashboardData?.totalRevenu || 0) - (dashboardData?.totalDepense || 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={colors.gradientStart} />
      
      {/* HEADER */}
      <DashboardHeader
        userName={userName}
        totalBalance={totalBalance}
        onMenuPress={() =>  console.log("Menu")}
      />

      
        {/* BALANCE */}
        <View style={styles.balanceCardWrapper}>
        <BalanceCard
          income={dashboardData?.totalRevenu || 0}
          expense={dashboardData?.totalDepense || 0}
        />
      </View>

        <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >


        {/* QUICK ACTIONS */}
        <QuickActions navigation={navigation} />

        

 
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Dépenses</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Voir tout</Text>
            </TouchableOpacity>
          </View>
          <CategoryList
            data={dashboardData?.depensesParCategorie || []}
            total={dashboardData?.totalDepense || 0}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transactions Récentes</Text>
            <TouchableOpacity onPress={() => navigation.navigate("TransactionHistory")}>
                <Text style={styles.seeAllText}>Voir tout →</Text>
            </TouchableOpacity>
          </View>
          <TransactionList data={dashboardData?.dernieresTransactions || []} />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  balanceCardWrapper: {
    zIndex: 10,
    elevation: 10,
    marginTop: -30,          
    backgroundColor: "transparent",
  },

  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },

   scrollContent: {
    paddingTop: 16,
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
    color: colors.textMuted.light,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text.light,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
});