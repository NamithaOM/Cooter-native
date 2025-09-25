// Events.js
import React, { useEffect, useLayoutEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { IconButton } from "react-native-paper";
import { MaterialIcons } from "@expo/vector-icons";
import { getWork, deleteWork } from "../database";

export default function Events({ navigation }) {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("all"); // all | past | today | upcoming

  const handleDelete = (id) => {
    Alert.alert(
      "Delete Event",
      "Are you sure you want to delete this event?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteWork(id);
            refreshEvents();
          },
        },
      ],
      { cancelable: true }
    );
  };

  const refreshEvents = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const data = getWork().map((ev) => {
      const workParts = ev.workDate.split("/"); // DD/MM/YYYY
      const packupParts = ev.packupDate.split("/");

      const workDateObj = new Date(
        +workParts[2],
        workParts[1] - 1,
        +workParts[0]
      );
      const packupDateObj = new Date(
        +packupParts[2],
        packupParts[1] - 1,
        +packupParts[0]
      );

      workDateObj.setHours(0, 0, 0, 0);
      packupDateObj.setHours(0, 0, 0, 0);

      let status = "upcoming";
      if (packupDateObj < today) status = "past";
      else if (workDateObj.getTime() === today.getTime()) status = "today";

      return { ...ev, status, workDateObj };
    });

    // Sort: Today -> Upcoming -> Past
    const order = { today: 0, upcoming: 1, past: 2 };
    data.sort((a, b) => {
      if (order[a.status] !== order[b.status])
        return order[a.status] - order[b.status];
      return a.workDateObj - b.workDateObj; // sort by workDate within same status
    });

    setEvents(data);
  };

  // Header buttons
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: "row" }}>
          <IconButton
            icon="filter-variant"
            size={24}
            onPress={() => {
              Alert.alert(
                "Filter Events",
                "Select a filter",
                [
                  { text: "All", onPress: () => setFilter("all") },
                  { text: "Completed", onPress: () => setFilter("completed") },
                  // { text: "Pending", onPress: () => setFilter("pending") },
                  { text: "Cancel", style: "cancel" },
                ],
                { cancelable: true }
              );
            }}
          />

          <IconButton
            icon="plus"
            size={24}
            onPress={() => navigation.navigate("AddEvents")}
          />
        </View>
      ),
    });
  }, [navigation]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", refreshEvents);
    return unsubscribe;
  }, [navigation]);

  // Filter events based on selected filter
  const filteredEvents = events.filter((ev) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const funcParts = ev.functionDate.split("/"); // DD/MM/YYYY
    const functionDateObj = new Date(
      +funcParts[2],
      funcParts[1] - 1,
      +funcParts[0]
    );
    functionDateObj.setHours(0, 0, 0, 0);

    if (filter === "completed") {
      // functionDate before today
      return functionDateObj.getTime() < today.getTime();
    }
    // if (filter === "pending") {
    //   // functionDate today or after
    //   return functionDateObj.getTime() >= today.getTime();
    // }
    return true; // all
  });

  return (
    <ScrollView style={styles.container}>
      {filteredEvents.length === 0 ? (
        <Text style={styles.emptyText}>No events found.</Text>
      ) : (
        filteredEvents.map((ev) => {
          let cardStyle = styles.card;
          if (ev.status === "today")
            cardStyle = [styles.card, { backgroundColor: "#51bd61ff" }];
          else if (ev.status === "past")
            cardStyle = [styles.card, { backgroundColor: "#e0e0e0" }];

          return (
            <TouchableOpacity
              key={ev.id}
              style={cardStyle}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate("EventDetails", { eventId: ev.id })
              }
            >
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>
                    <MaterialIcons name="person" size={16} /> {ev.customerName}{" "}
                    <Text style={styles.workName}>– {ev.workName}</Text>
                  </Text>
                  <Text style={styles.text}>
                    <MaterialIcons name="location-on" size={14} /> {ev.address}
                  </Text>
                  <Text style={styles.text}>
                    <MaterialIcons name="call" size={14} /> {ev.contact}
                  </Text>
                </View>
                <IconButton
                  icon="delete"
                  size={14}
                  onPress={() => handleDelete(ev.id)}
                  style={{ backgroundColor: "#c71f1f", borderRadius: 6 }}
                  iconColor="#fff"
                />
              </View>

              <View style={styles.dateRow}>
                <Text style={styles.date}>
                  <MaterialIcons name="calendar-today" size={14} />{" "}
                  {ev.workDate}
                </Text>
                <Text style={styles.date}>
                  <MaterialIcons name="event" size={14} /> {ev.functionDate}
                </Text>
                <Text style={styles.date}>
                  <MaterialIcons name="event-available" size={14} />{" "}
                  {ev.packupDate}
                </Text>
              </View>

              <View style={styles.amountRow}>
                <Text style={[styles.amount, { color: "#28a745" }]}>
                  Total: ₹{ev.totalAmount}
                </Text>
                <Text style={[styles.amount, { color: "#ff9800" }]}>
                  Advance: ₹{ev.advAmount}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5", padding: 10 },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "#666",
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  name: { fontSize: 18, fontWeight: "bold", marginBottom: 4, color: "#333" },
  workName: { fontSize: 16, fontWeight: "500", color: "#555" },
  text: { fontSize: 13, color: "#666", marginBottom: 2 },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  date: {
    fontSize: 13,
    color: "#444",
    flexDirection: "row",
    alignItems: "center",
  },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  amount: { fontSize: 15, fontWeight: "700" },
});
