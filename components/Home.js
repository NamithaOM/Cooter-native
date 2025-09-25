import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function Home({ navigation }) {
  return (
    <View style={styles.container}>
      {/* Cooter Events - Big Green Text */}
      <Text style={styles.header}>COOTER EVENTS</Text>
      <Text style={styles.subTitle}>🏠 Home Page</Text>


      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate("Events")}
      >
        <Text style={styles.btnText}>📅 Events</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#4CAF50", // green color
    marginBottom: 20,
    textTransform: "uppercase", // make all letters uppercase
  },
  subTitle: {
    fontSize: 20,
    marginBottom: 30,
  },
  btn: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    width: 220,
    alignItems: "center",
    marginVertical: 10,
  },
  btnText: { color: "#fff", fontSize: 18, fontWeight: "600" },
});
