import { router } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { addDoc, collection } from "firebase/firestore";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { auth, db } from "../firebaseConfig";
import { storageHelper } from "../storage";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Data Mahasiswa
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [angkatan, setAngkatan] = useState("");
  
  const [loading, setLoading] = useState(false);

  const register = async () => {
    try {
      // Validasi
      if (!email || !password || !nama || !nim || !jurusan || !angkatan) {
        alert("Semua field harus diisi!");
        return;
      }

      if (password !== confirmPassword) {
        alert("Password dan konfirmasi password tidak sama!");
        return;
      }

      if (password.length < 6) {
        alert("Password minimal 6 karakter!");
        return;
      }

      console.log("Starting registration...");
      const totalStart = Date.now();
      setLoading(true);

      // 1. Buat akun Firebase Auth
      console.log("Creating Firebase Auth account...");
      const authStart = Date.now();
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const userId = userCredential.user.uid;
      const authTime = Date.now() - authStart;
      console.log(`User created with ID: ${userId} (took ${authTime}ms)`);

      // 2. Simpan data mahasiswa ke Firestore
      console.log("Saving data to Firestore...");
      const firestoreStart = Date.now();
      const mahasiswaData = {
        userId: userId,
        email: email,
        Nama: nama,
        NIM: nim,
        Jurusan: jurusan,
        Angkatan: angkatan,
        createdAt: new Date().toISOString(),
      };
      console.log("Data to save:", JSON.stringify(mahasiswaData, null, 2));
      
      const docRef = await addDoc(collection(db, "mahasiswa"), mahasiswaData);
      const firestoreTime = Date.now() - firestoreStart;
      console.log(`Mahasiswa data saved with Doc ID: ${docRef.id} (took ${firestoreTime}ms)`);
      console.log(`Saved with userId: ${userId}`);
      console.log(`You can verify in Firestore Console: mahasiswa/${docRef.id}`);

      // 3. Simpan UID ke storage
      console.log("Saving to MMKV storage...");
      const mmkvStart = Date.now();
      storageHelper.setString("uid", userId);
      const mmkvTime = Date.now() - mmkvStart;
      console.log(`MMKV saved (took ${mmkvTime}ms)`);

      const totalTime = Date.now() - totalStart;
      console.log(`Total registration time: ${totalTime}ms`);
      console.log(`Breakdown: Auth=${authTime}ms, Firestore=${firestoreTime}ms, MMKV=${mmkvTime}ms`);

      alert("Registrasi berhasil!");
      router.replace("/home");
      
    } catch (err: any) {
      console.error("Registration error:", err);
      
      let errorMessage = "Registrasi gagal!";
      if (err.code === "auth/email-already-in-use") {
        errorMessage = "Email sudah terdaftar!";
      } else if (err.code === "auth/invalid-email") {
        errorMessage = "Format email tidak valid!";
      }
      
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Registrasi Akun Mahasiswa</Text>

      {/* Account Information */}
      <Text style={styles.sectionTitle}>Informasi Akun</Text>
      
      <Text style={styles.label}>Email:</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="contoh@email.com"
        placeholderTextColor="rgba(0, 0, 0, 0.5)"
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />

      <Text style={styles.label}>Password:</Text>
      <TextInput
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        placeholder="Minimal 6 karakter"
        placeholderTextColor="rgba(0, 0, 0, 0.5)"
        style={styles.input}
      />

      <Text style={styles.label}>Konfirmasi Password:</Text>
      <TextInput
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Ulangi password"
        placeholderTextColor="rgba(0, 0, 0, 0.5)"
        style={styles.input}
      />

      {/* Student Information */}
      <Text style={styles.sectionTitle}>Data Mahasiswa</Text>

      <Text style={styles.label}>Nama Lengkap:</Text>
      <TextInput
        value={nama}
        onChangeText={setNama}
        placeholder="Nama lengkap mahasiswa"
        placeholderTextColor="rgba(0, 0, 0, 0.5)"
        style={styles.input}
      />

      <Text style={styles.label}>NIM:</Text>
      <TextInput
        value={nim}
        onChangeText={setNim}
        placeholder="Nomor Induk Mahasiswa"
        placeholderTextColor="rgba(0, 0, 0, 0.5)"
        keyboardType="numeric"
        style={styles.input}
      />

      <Text style={styles.label}>Jurusan:</Text>
      <TextInput
        value={jurusan}
        onChangeText={setJurusan}
        placeholder="Contoh: Teknik Informatika"
        placeholderTextColor="rgba(0, 0, 0, 0.5)"
        style={styles.input}
      />

      <Text style={styles.label}>Angkatan:</Text>
      <TextInput
        value={angkatan}
        onChangeText={setAngkatan}
        placeholder="Contoh: 2023"
        placeholderTextColor="rgba(0, 0, 0, 0.5)"
        keyboardType="numeric"
        style={styles.input}
      />

      {/* Register Button */}
      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={register}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Daftar</Text>
        )}
      </TouchableOpacity>

      {/* Login Link */}
      <TouchableOpacity 
        style={styles.linkContainer}
        onPress={() => router.push("/login")}
      >
        <Text style={styles.linkText}>
          Sudah punya akun? <Text style={styles.linkBold}>Login di sini</Text>
        </Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 20,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 12,
    color: "#333",
  },
  label: {
    fontSize: 14,
    marginBottom: 4,
    color: "#555",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  linkContainer: {
    marginTop: 16,
    alignItems: "center",
  },
  linkText: {
    color: "#666",
    fontSize: 14,
  },
  linkBold: {
    color: "#007AFF",
    fontWeight: "600",
  },
});
