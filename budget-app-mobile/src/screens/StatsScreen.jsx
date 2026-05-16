import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  StatusBar, TouchableOpacity, ActivityIndicator,
  Dimensions, RefreshControl,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getTransactionsByPeriod } from "../services/api";
import colors from "../theme/colors";
import { getCategoryByName } from "../constants/categories";
import { LineChart, BarChart, PieChart } from "react-native-chart-kit";

const SCREEN_WIDTH = Dimensions.get("window").width;
const CHART_WIDTH  = SCREEN_WIDTH - 48;

// ─── Mois en français ─────────────────────────────────────────────────────────
const MOIS = ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];

// ─── Périodes ─────────────────────────────────────────────────────────────────
const PERIODS = [
  { label: "Ce mois", value: "month"   },
  { label: "3 mois",  value: "3months" },
  { label: "6 mois",  value: "6months" },
  { label: "1 an",    value: "year"    },
];

const PERIOD_DESC = {
  month:    "du mois en cours",
  "3months":"des 3 derniers mois",
  "6months":"des 6 derniers mois",
  year:     "de cette année",
};

const getStartDate = (period) => {
  const now = new Date();
  switch (period) {
    case "month":   return new Date(now.getFullYear(), now.getMonth(), 1);
    case "3months": return new Date(now.getFullYear(), now.getMonth() - 2, 1);
    case "6months": return new Date(now.getFullYear(), now.getMonth() - 5, 1);
    case "year":    return new Date(now.getFullYear(), 0, 1);
    default:        return new Date(now.getFullYear(), now.getMonth(), 1);
  }
};

const toDateStr = (d) => d.toISOString().split("T")[0];

// ─── Formater montant court : 46500 → "46.5k" ou "450" ───────────────────────
const fmtShort = (n) => {
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(".0","") + "M";
  if (n >= 1000)    return (n / 1000).toFixed(1).replace(".0","") + "k";
  return String(Math.round(n));
};

// ─── Formater montant long : 46500 → "46 500" ────────────────────────────────
const fmt = (n) => new Intl.NumberFormat("fr-FR").format(Math.round(n));

// ─── Config graphiques ────────────────────────────────────────────────────────
const makeChartConfig = (colorRgb) => ({
  backgroundGradientFrom: "#ffffff",
  backgroundGradientTo:   "#ffffff",
  decimalPlaces: 0,
  color:      (o = 1) => `rgba(${colorRgb},${o})`,
  labelColor: (o = 1) => `rgba(107,114,128,${o})`,
  propsForDots: { r: "4", strokeWidth: "2" },
  propsForBackgroundLines: { strokeDasharray: "", stroke: "rgba(0,0,0,0.04)" },
  formatYLabel: (v) => fmtShort(Number(v)),
});

const configPrimary = makeChartConfig("99,102,241");
const configGreen   = makeChartConfig("16,185,129");
const configRed     = makeChartConfig("239,68,68");

export default function StatsScreen({ navigation }) {
  const [userId, setUserId]         = useState(null);
  const [period, setPeriod]         = useState("month");
  const [transactions, setTx]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { init(); }, []);
  useEffect(() => { if (userId) loadData(userId, period); }, [period]);

  const init = async () => {
    const uid = await AsyncStorage.getItem("userId");
    setUserId(uid);
    if (uid) await loadData(uid, period);
    setLoading(false);
  };

  const loadData = async (uid, p) => {
    try {
      const data = await getTransactionsByPeriod(
        uid,
        toDateStr(getStartDate(p)),
        toDateStr(new Date())
      );
      setTx(data || []);
    } catch (e) { console.error("Stats error:", e); }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData(userId, period);
    setRefreshing(false);
  }, [userId, period]);

  // ─── Calculs de base ─────────────────────────────────────────────────────────
  const depenses   = transactions.filter((t) => t.type === "DEPENSE");
  const revenus    = transactions.filter((t) => t.type === "REVENU");
  const totalDep   = depenses.reduce((s, t) => s + t.amount, 0);
  const totalRev   = revenus.reduce((s,  t) => s + t.amount, 0);
  const solde      = totalRev - totalDep;
  const tauxEpargne = totalRev > 0 ? Math.round((solde / totalRev) * 100) : 0;

  // ─── Données par mois (labels = "Mai 26") ────────────────────────────────────
  const buildMonthly = () => {
    const map = {};
    transactions.forEach((t) => {
      const d   = new Date(t.date);
      // ✅ Label lisible : "Mai 26" au lieu de "5/26"
      const key = `${MOIS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
      if (!map[key]) map[key] = { rev: 0, dep: 0 };
      if (t.type === "REVENU")  map[key].rev += t.amount;
      if (t.type === "DEPENSE") map[key].dep += t.amount;
    });
    const keys = Object.keys(map).slice(-6);
    return {
      labels:   keys.length ? keys : ["—"],
      revenues: keys.map((k) => map[k].rev || 0),
      depenses: keys.map((k) => map[k].dep || 0),
    };
  };

  // ─── Évolution solde cumulé ───────────────────────────────────────────────────
  const buildSolde = () => {
    const map = {};
    transactions.forEach((t) => {
      const d   = new Date(t.date);
      const key = `${MOIS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
      if (!map[key]) map[key] = 0;
      map[key] += t.type === "REVENU" ? t.amount : -t.amount;
    });
    const keys = Object.keys(map).slice(-6);
    let cumul = 0;
    const data = keys.map((k) => {
      cumul += map[k];
      return Math.round(cumul);
    });
    return {
      labels: keys.length ? keys : ["—"],
      data:   data.length  ? data  : [0],
    };
  };

  // ─── Camembert dépenses par catégorie ────────────────────────────────────────
  const buildPie = () => {
    const map = {};
    depenses.forEach((t) => {
      const name = t.category?.name || t.categoryName || "Autre";
      map[name] = (map[name] || 0) + t.amount;
    });
    const COLORS = ["#6366F1","#10B981","#F59E0B","#EF4444","#3B82F6","#EC4899"];
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, amount], i) => ({
        name:  name.length > 10 ? name.slice(0,10)+"…" : name,
        amount,
        color: getCategoryByName(name)?.color || COLORS[i % COLORS.length],
        legendFontColor: "#6B7280",
        legendFontSize:  11,
      }));
  };

  // ─── Top catégories ───────────────────────────────────────────────────────────
  const buildTop = () => {
    const map = {};
    depenses.forEach((t) => {
      const name = t.category?.name || t.categoryName || "Autre";
      map[name] = (map[name] || 0) + t.amount;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
  };

  const monthly = buildMonthly();
  const soldeD  = buildSolde();
  const pieData = buildPie();
  const topCat  = buildTop();
  const isEmpty = transactions.length === 0;

  // ─── Loader ───────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 Statistiques</Text>
        <Text style={styles.headerSub}>Analyse de vos finances</Text>
      </View>

      {/* ── SÉLECTEUR DE PÉRIODE ── */}
      <View style={styles.periodContainer}>
        <View style={styles.periodRow}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p.value}
              style={[styles.periodBtn, period === p.value && styles.periodBtnActive]}
              onPress={() => setPeriod(p.value)}
              activeOpacity={0.7}
            >
              <Text style={[styles.periodText, period === p.value && styles.periodTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {/* ✅ Description claire de la période */}
        <Text style={styles.periodDesc}>
          📌 Données {PERIOD_DESC[period]} — {transactions.length} transaction{transactions.length > 1 ? "s" : ""}
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      >
        {/* ── CARTES RÉSUMÉ ── */}
        <View style={styles.metricsRow}>
          <View style={[styles.metricCard, { borderTopColor: colors.success }]}>
            <Text style={styles.metricEmoji}>↗️</Text>
            <Text style={styles.metricLabel}>Revenus</Text>
            <Text style={[styles.metricValue, { color: colors.success }]}>{fmt(totalRev)}</Text>
            <Text style={styles.metricCurrency}>FCFA</Text>
          </View>
          <View style={[styles.metricCard, { borderTopColor: colors.danger }]}>
            <Text style={styles.metricEmoji}>↘️</Text>
            <Text style={styles.metricLabel}>Dépenses</Text>
            <Text style={[styles.metricValue, { color: colors.danger }]}>{fmt(totalDep)}</Text>
            <Text style={styles.metricCurrency}>FCFA</Text>
          </View>
        </View>

        {/* Solde + taux épargne */}
        <View style={styles.soldeRow}>
          <View style={[styles.soldeCard, { flex: 2 }]}>
            {/* ✅ Explication du solde net */}
            <Text style={styles.metricLabel}>💰 Solde net</Text>
            <Text style={[styles.soldeValue, { color: solde >= 0 ? colors.success : colors.danger }]}>
              {solde >= 0 ? "+" : ""}{fmt(solde)} FCFA
            </Text>
            <Text style={styles.soldeExplain}>= Revenus − Dépenses</Text>
          </View>
          <View style={[styles.soldeCard, { flex: 1, alignItems: "center" }]}>
            <Text style={styles.metricLabel}>🎯 Épargne</Text>
            <Text style={[styles.soldeValue, { color: tauxEpargne >= 20 ? colors.success : tauxEpargne >= 0 ? colors.primary : colors.danger, fontSize: 22 }]}>
              {tauxEpargne}%
            </Text>
            <Text style={styles.soldeExplain}>du revenu</Text>
          </View>
        </View>

        {isEmpty ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyTitle}>Aucune donnée</Text>
            <Text style={styles.emptyText}>Aucune transaction pour cette période</Text>
          </View>
        ) : (
          <>
            {/* ════════════════════════════════════════
                GRAPHIQUE 1 — REVENUS PAR MOIS
            ════════════════════════════════════════ */}
            <View style={styles.chartCard}>
              <View style={styles.chartTitleRow}>
                <Text style={styles.chartTitle}>Revenus & Dépenses par mois</Text>
              </View>
              {/* ✅ Explication claire */}
              <Text style={styles.chartExplain}>
                💡 Chaque barre représente le total d'un mois. "Mai 26" = Mai 2026.
              </Text>

              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: "#10B981" }]} />
                  <Text style={styles.legendText}>Revenus (FCFA)</Text>
                </View>
              </View>
              <BarChart
                data={{ labels: monthly.labels, datasets: [{ data: monthly.revenues.length ? monthly.revenues : [0] }] }}
                width={CHART_WIDTH}
                height={160}
                chartConfig={configGreen}
                style={styles.chart}
                showValuesOnTopOfBars
                fromZero
                withInnerLines={false}
                yAxisLabel=""
                yAxisSuffix=""
              />

              <View style={[styles.legendRow, { marginTop: 8 }]}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: "#EF4444" }]} />
                  <Text style={styles.legendText}>Dépenses (FCFA)</Text>
                </View>
              </View>
              <BarChart
                data={{ labels: monthly.labels, datasets: [{ data: monthly.depenses.length ? monthly.depenses : [0] }] }}
                width={CHART_WIDTH}
                height={160}
                chartConfig={configRed}
                style={styles.chart}
                showValuesOnTopOfBars
                fromZero
                withInnerLines={false}
                yAxisLabel=""
                yAxisSuffix=""
              />
            </View>

            {/* ════════════════════════════════════════
                GRAPHIQUE 2 — ÉVOLUTION DU SOLDE
            ════════════════════════════════════════ */}
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Évolution du solde</Text>
              {/* ✅ Explication claire */}
              <Text style={styles.chartExplain}>
                💡 Ce graphique montre votre solde qui s'accumule mois après mois.
                S'il monte → vous épargnez. S'il descend → vous dépensez plus que vous gagnez.
              </Text>

              {soldeD.labels[0] !== "—" && (
                <LineChart
                  data={{ labels: soldeD.labels, datasets: [{ data: soldeD.data }] }}
                  width={CHART_WIDTH}
                  height={200}
                  chartConfig={configPrimary}
                  style={styles.chart}
                  bezier
                  withInnerLines={false}
                  fromZero={soldeD.data.every((v) => v >= 0)}
                  formatYLabel={(v) => fmtShort(Number(v))}
                />
              )}

              {/* Légende min/max */}
              <View style={styles.soldeStats}>
                <View style={styles.soldeStatItem}>
                  <Text style={styles.soldeStatLabel}>📉 Point bas</Text>
                  <Text style={[styles.soldeStatValue, { color: colors.danger }]}>
                    {fmt(Math.min(...soldeD.data))} FCFA
                  </Text>
                </View>
                <View style={styles.soldeStatItem}>
                  <Text style={styles.soldeStatLabel}>📈 Point haut</Text>
                  <Text style={[styles.soldeStatValue, { color: colors.success }]}>
                    {fmt(Math.max(...soldeD.data))} FCFA
                  </Text>
                </View>
              </View>
            </View>

            {/* ════════════════════════════════════════
                GRAPHIQUE 3 — CAMEMBERT DÉPENSES
            ════════════════════════════════════════ */}
            {pieData.length > 0 && (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Répartition des dépenses</Text>
                <Text style={styles.chartExplain}>
                  💡 Où va votre argent ? Chaque part représente une catégorie de dépense.
                </Text>
                <PieChart
                  data={pieData}
                  width={CHART_WIDTH}
                  height={180}
                  chartConfig={configPrimary}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft="10"
                  style={styles.chart}
                  absolute={false}
                />
                {/* Barres de détail avec vrais montants */}
                {pieData.map((item, i) => {
                  const pct = Math.round((item.amount / totalDep) * 100);
                  return (
                    <View key={i} style={styles.pieRow}>
                      <View style={[styles.pieDot, { backgroundColor: item.color }]} />
                      <Text style={styles.pieName}>{item.name}</Text>
                      <View style={styles.pieTrack}>
                        <View style={[styles.pieFill, { width: `${pct}%`, backgroundColor: item.color }]} />
                      </View>
                      <Text style={styles.piePct}>{pct}%</Text>
                      <Text style={styles.pieAmount}>{fmtShort(item.amount)}</Text>
                    </View>
                  );
                })}
              </View>
            )}

            {/* ════════════════════════════════════════
                GRAPHIQUE 4 — TOP CATÉGORIES
            ════════════════════════════════════════ */}
            {topCat.length > 0 && (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Top catégories de dépenses</Text>
                <Text style={styles.chartExplain}>
                  💡 Classement de vos plus grosses dépenses par catégorie.
                </Text>
                {topCat.map(([name, amount], i) => {
                  const pct   = totalDep > 0 ? (amount / totalDep) * 100 : 0;
                  const local = getCategoryByName(name);
                  const barColor = local?.color || colors.primary;
                  return (
                    <View key={i} style={styles.hbarRow}>
                      <View style={styles.hbarRank}>
                        <Text style={styles.hbarRankText}>#{i + 1}</Text>
                      </View>
                      <Text style={styles.hbarEmoji}>{local?.emoji || "📦"}</Text>
                      <View style={styles.hbarContent}>
                        <View style={styles.hbarHeader}>
                          <Text style={styles.hbarName}>{name}</Text>
                          <Text style={styles.hbarAmount}>{fmt(amount)} FCFA</Text>
                        </View>
                        <View style={styles.hbarTrack}>
                          <View style={[styles.hbarFill, { width: `${Math.round(pct)}%`, backgroundColor: barColor }]} />
                        </View>
                        <Text style={styles.hbarPct}>{Math.round(pct)}% du total des dépenses</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea:    { flex: 1, backgroundColor: colors.background },
  centered:    { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 12, color: colors.textSecondary, fontSize: 14 },

  header:      { paddingHorizontal: 20, paddingVertical: 14, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  headerTitle: { fontSize: 20, fontWeight: "800", color: colors.text },
  headerSub:   { fontSize: 12, color: colors.textSecondary, marginTop: 2 },

  // Période — hauteur fixe 34px pour éviter l'étirement
  periodContainer:  { backgroundColor: colors.surface, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  periodRow:        { flexDirection: "row", gap: 8, height: 34 },
  periodBtn:        { flex: 1, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, borderWidth: 1, borderColor: colors.borderLight },
  periodBtnActive:  { backgroundColor: colors.primary, borderColor: colors.primary },
  periodText:       { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  periodTextActive: { color: "#fff", fontWeight: "700" },
  periodDesc:       { fontSize: 11, color: colors.textSecondary, marginTop: 6, fontStyle: "italic" },

  scroll: { flex: 1 },

  // Métriques
  metricsRow:     { flexDirection: "row", paddingHorizontal: 16, gap: 10, marginTop: 14, marginBottom: 10 },
  metricCard:     { flex: 1, backgroundColor: colors.surface, borderRadius: 14, padding: 14, borderTopWidth: 3 },
  metricEmoji:    { fontSize: 18, marginBottom: 4 },
  metricLabel:    { fontSize: 11, color: colors.textSecondary, fontWeight: "600", marginBottom: 4 },
  metricValue:    { fontSize: 17, fontWeight: "800" },
  metricCurrency: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },

  soldeRow:       { flexDirection: "row", paddingHorizontal: 16, gap: 10, marginBottom: 14 },
  soldeCard:      { backgroundColor: colors.surface, borderRadius: 14, padding: 14 },
  soldeValue:     { fontSize: 18, fontWeight: "800", marginTop: 4 },
  soldeExplain:   { fontSize: 10, color: colors.textSecondary, marginTop: 3, fontStyle: "italic" },

  // Graphiques
  chartCard:      { backgroundColor: colors.surface, borderRadius: 16, marginHorizontal: 16, marginBottom: 14, padding: 16 },
  chartTitleRow:  { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  chartTitle:     { fontSize: 14, fontWeight: "800", color: colors.text, marginBottom: 4 },
  chartExplain:   { fontSize: 11, color: colors.textSecondary, marginBottom: 10, lineHeight: 16, fontStyle: "italic" },
  chart:          { borderRadius: 10, marginTop: 4, marginLeft: -10 },

  legendRow:      { flexDirection: "row", gap: 10, marginBottom: 6 },
  legendItem:     { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot:      { width: 8, height: 8, borderRadius: 2 },
  legendText:     { fontSize: 11, color: colors.textSecondary, fontWeight: "600" },

  // Solde stats
  soldeStats:     { flexDirection: "row", justifyContent: "space-around", marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.borderLight },
  soldeStatItem:  { alignItems: "center" },
  soldeStatLabel: { fontSize: 11, color: colors.textSecondary, marginBottom: 4 },
  soldeStatValue: { fontSize: 13, fontWeight: "700" },

  // Pie
  pieRow:    { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  pieDot:    { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  pieName:   { fontSize: 11, color: colors.text, width: 70 },
  pieTrack:  { flex: 1, height: 5, backgroundColor: colors.borderLight, borderRadius: 3 },
  pieFill:   { height: 5, borderRadius: 3 },
  piePct:    { fontSize: 11, fontWeight: "700", color: colors.text, width: 28, textAlign: "right" },
  pieAmount: { fontSize: 10, color: colors.textSecondary, width: 40, textAlign: "right" },

  // Top catégories
  hbarRow:     { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 14 },
  hbarRank:    { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary + "15", justifyContent: "center", alignItems: "center", marginTop: 2 },
  hbarRankText:{ fontSize: 10, fontWeight: "700", color: colors.primary },
  hbarEmoji:   { fontSize: 20, marginTop: 1 },
  hbarContent: { flex: 1 },
  hbarHeader:  { flexDirection: "row", justifyContent: "space-between", marginBottom: 5 },
  hbarName:    { fontSize: 13, fontWeight: "600", color: colors.text },
  hbarAmount:  { fontSize: 11, color: colors.textSecondary },
  hbarTrack:   { height: 7, backgroundColor: colors.borderLight, borderRadius: 4, overflow: "hidden" },
  hbarFill:    { height: 7, borderRadius: 4 },
  hbarPct:     { fontSize: 10, color: colors.textSecondary, marginTop: 3 },

  // État vide
  emptyState: { alignItems: "center", paddingVertical: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 6 },
  emptyText:  { fontSize: 13, color: colors.textSecondary },
}); 