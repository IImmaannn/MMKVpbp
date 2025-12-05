import { router } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth } from "../firebaseConfig";
import { storageHelper } from "../storage";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    try {
      setLoading(true);
      const user = await signInWithEmailAndPassword(auth, email, password);
      storageHelper.setString("uid", user.user.uid);
      router.replace("/home");
    } catch (err) {
      console.log(err);
      alert("Login gagal! Periksa email dan password Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {/* Kiri: putih dan ilustrasi */}
        <View style={styles.leftColumn}>
          <Image
            source={require('../login-illustration.png')} // ganti sesuai nama file ilustrasi di perangkatmu
            style={styles.image}
            resizeMode="contain"
          />
        </View>

        {/* Kanan: biru dan form login */}
        <View style={styles.rightColumn}>
          <View style={styles.formContainer}>
            <Text style={styles.title}>Selamat Datang</Text>

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor="#ccc"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor="#ccc"
              style={styles.input}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={login}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Masuk</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkContainer}
              onPress={() => router.push("/register")}
            >
              <Text style={styles.linkText}>
                Belum punya akun? <Text style={styles.linkBold}>Daftar sekarang</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  row: {
    flex: 1,
    flexDirection: "row",
  },
  leftColumn: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  rightColumn: {
    flex: 1,
    backgroundColor: "#4B7BE5",
    justifyContent: "center", // vertikal tengah
    alignItems: "center",     // horizontal tengah
    padding: 20,
  },
  image: {
    width: "80%",
    height: "80%",
  },
  formContainer: {
    width: 300,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fff",
    padding: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#fff",
    marginBottom: 15,
    width: "100%",
  },
  button: {
    backgroundColor: "#fff",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    width: "100%",
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
  },
  buttonText: {
    color: "#4B7BE5",
    fontSize: 16,
    fontWeight: "700",
  },
  linkContainer: {
    marginTop: 15,
    alignItems: "center",
  },
  linkText: {
    color: "#e0e0e0",
    fontSize: 14,
  },
  linkBold: {
    color: "#fff",
    fontWeight: "700",
  },
});
