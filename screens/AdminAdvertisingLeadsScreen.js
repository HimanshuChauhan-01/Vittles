import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getAdminAdvertisingLeads, updateAdminAdvertisingLeadStatus } from "../api";

const COLORS = {
  bg: "#F4F7FB",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "rgba(15, 23, 42, 0.08)",
  primary: "#1A237E",
  success: "#16A34A",
  warning: "#D97706",
};

const STATUS_COLORS = {
  new: "#DC2626",
  contacted: "#D97706",
  closed: "#16A34A",
};

export default function AdminAdvertisingLeadsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    loadLeads();
  }, []);

  async function loadLeads() {
    try {
      setLoading(true);
      const rows = await getAdminAdvertisingLeads();
      setLeads(Array.isArray(rows) ? rows : []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function onRefresh() {
    setRefreshing(true);
    loadLeads();
  }

  async function handleStatusChange(leadId, status) {
    await updateAdminAdvertisingLeadStatus(leadId, status);
    await loadLeads();
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Advertising Leads</Text>
        <Text style={styles.headerSub}>Shops that want to advertise will appear here for follow-up.</Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
          showsVerticalScrollIndicator={false}
        >
          {leads.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No leads yet</Text>
              <Text style={styles.emptyText}>Advertising requests from shops will show up here.</Text>
            </View>
          ) : (
            leads.map((lead) => (
              <View key={lead.id} style={styles.leadCard}>
                <View style={styles.leadHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.shopName}>{lead.shopName}</Text>
                    <Text style={styles.ownerName}>{lead.ownerName}</Text>
                  </View>
                  <View style={[styles.statusPill, { backgroundColor: (STATUS_COLORS[lead.status] || COLORS.warning) + "20" }]}>
                    <Text style={[styles.statusText, { color: STATUS_COLORS[lead.status] || COLORS.warning }]}>{lead.status}</Text>
                  </View>
                </View>

                <Text style={styles.metaText}>{lead.email}</Text>
                <Text style={styles.metaText}>{lead.phone}{lead.city ? ` · ${lead.city}` : ""}</Text>
                {!!lead.message && <Text style={styles.messageText}>{lead.message}</Text>}

                <View style={styles.actionsRow}>
                  <TouchableOpacity onPress={() => Linking.openURL(`mailto:${lead.email}`)} style={styles.actionButton}>
                    <Ionicons name="mail-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.actionText}>Email</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => Linking.openURL(`tel:${lead.phone}`)} style={styles.actionButton}>
                    <Ionicons name="call-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.actionText}>Call</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.statusRow}>
                  {["new", "contacted", "closed"].map((status) => (
                    <TouchableOpacity
                      key={status}
                      onPress={() => handleStatusChange(lead.id, status)}
                      style={[
                        styles.statusAction,
                        lead.status === status && { backgroundColor: STATUS_COLORS[status] || COLORS.primary },
                      ]}
                    >
                      <Text style={[styles.statusActionText, lead.status === status && { color: "#FFF" }]}>{status}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 56,
    paddingHorizontal: 22,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  headerTitle: { color: "#FFF", fontSize: 27, fontFamily: "Outfit_700Bold" },
  headerSub: { color: "rgba(255,255,255,0.86)", marginTop: 8, lineHeight: 21, fontFamily: "Outfit_400Regular" },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 20 },
  emptyCard: { backgroundColor: COLORS.card, borderRadius: 20, padding: 22 },
  emptyTitle: { color: COLORS.text, fontSize: 18, fontFamily: "Outfit_700Bold", marginBottom: 6 },
  emptyText: { color: COLORS.muted, fontFamily: "Outfit_400Regular" },
  leadCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  leadHeader: { flexDirection: "row", alignItems: "flex-start", marginBottom: 10 },
  shopName: { color: COLORS.text, fontSize: 18, fontFamily: "Outfit_700Bold", marginBottom: 4 },
  ownerName: { color: COLORS.muted, fontFamily: "Outfit_500Medium" },
  statusPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  statusText: { fontFamily: "Outfit_700Bold", textTransform: "capitalize", fontSize: 12 },
  metaText: { color: COLORS.muted, fontFamily: "Outfit_400Regular", marginBottom: 4 },
  messageText: { color: COLORS.text, fontFamily: "Outfit_400Regular", lineHeight: 20, marginTop: 8, marginBottom: 12 },
  actionsRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  actionText: { color: COLORS.primary, fontFamily: "Outfit_700Bold", marginLeft: 6 },
  statusRow: { flexDirection: "row", gap: 8 },
  statusAction: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
  },
  statusActionText: {
    color: COLORS.text,
    fontFamily: "Outfit_600SemiBold",
    textTransform: "capitalize",
  },
});
