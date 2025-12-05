import { router } from "expo-router";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../firebaseConfig";
import { storageHelper } from "../storage";

interface MahasiswaData {
  Nama: string;
  NIM: string;
  Jurusan: string;
  Angkatan: string;
}

export default function Home() {
  const [data, setData] = useState<MahasiswaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      console.log("=== START FETCHING DATA ===");
      setLoading(true);
      setError(null);

      const uid = storageHelper.getString("uid");
      console.log("Current UID from MMKV:", uid);
      console.log("UID Type:", typeof uid);
      console.log("UID is null/undefined?", uid == null);

      if (!uid) {
        throw new Error("User ID not found. Please login first.");
      }

      console.log("Querying Firestore collection: mahasiswa");
      console.log("Query filter: userId ==", uid);
      
      const q = query(
        collection(db, "mahasiswa"),
        where("userId", "==", uid)
      );

      console.log("Executing Firestore query...");
      const snap = await getDocs(q);
      console.log(`Query completed. Documents found: ${snap.size}`);

      if (snap.size === 0) {
        console.log("WARNING: No documents found!");
      }

      const arr: MahasiswaData[] = [];
      snap.forEach((doc) => {
        const docData = doc.data();
        console.log("Document ID:", doc.id);
        console.log("Document Data:", JSON.stringify(docData, null, 2));
        arr.push(docData as MahasiswaData);
      });

      setData(arr);
      console.log("Total data loaded:", arr.length);
      console.log("=== FETCH COMPLETED ===");
    } catch (err) {
      console.error("ERROR during fetch:", err);
      console.error("Error details:", JSON.stringify(err, null, 2));
      setError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const logout = () => {
    console.log("Logging out...");
    console.log("Removing UID from MMKV storage...");
    storageHelper.remove("uid");
    console.log("Session cleared, redirecting to login...");
    router.replace("/login");
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Selamat Datang di Home</Text>
        {/* <Text style={styles.subtitle}>Data Mahasiswa dari Firestore</Text> */}
      </View>

      {/* Loading State */}
      {loading && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Memuat data ...</Text>
        </View>
      )}

      {/* Error State */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error:</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Empty State */}
      {!loading && !error && data.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            Belum ada data mahasiswa.{"\n"}
            Silakan register untuk menambahkan data.
          </Text>
        </View>
      )}

      {/* Data List */}
      {!loading && !error && data.length > 0 && (
        <View style={styles.dataContainer}>
          <Text style={styles.sectionTitle}>
            Data Mahasiswa
          </Text>
          {data.map((mhs, i) => (
            <View key={i} style={styles.card}>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Nama:</Text>
                <Text style={styles.cardValue}>{mhs.Nama || "N/A"}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>NIM:</Text>
                <Text style={styles.cardValue}>{mhs.NIM || "N/A"}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Jurusan:</Text>
                <Text style={styles.cardValue}>{mhs.Jurusan || "N/A"}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Angkatan:</Text>
                <Text style={styles.cardValue}>{mhs.Angkatan || "N/A"}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#fff",
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  centerContainer: {
    padding: 40,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
    fontSize: 16,
  },
  errorContainer: {
    margin: 20,
    padding: 16,
    backgroundColor: "#ffebee",
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#c62828",
  },
  errorTitle: {
    color: "#c62828",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 4,
  },
  errorText: {
    color: "#c62828",
    fontSize: 14,
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    color: "#999",
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
  },
  dataContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
    color: "#333",
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  cardLabel: {
    fontSize: 14,
    color: "#666",
    width: 90,
    fontWeight: "500",
  },
  cardValue: {
    fontSize: 14,
    color: "#333",
    flex: 1,
    fontWeight: "600",
  },
  infoContainer: {
    margin: 20,
    padding: 16,
    backgroundColor: "#e3f2fd",
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#2196f3",
  },
  infoText: {
    color: "#1565c0",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  logoutButton: {
    backgroundColor: "#FF3B30",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 20,
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
