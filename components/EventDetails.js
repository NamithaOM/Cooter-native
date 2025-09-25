// EventDetails.js
import React, { useEffect, useState } from "react";
import * as FileSystem from "expo-file-system/legacy";
import DateTimePicker from "@react-native-community/datetimepicker";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useColorScheme } from "react-native";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { getWork, getWorkItems, getWorkImages, updateWork } from "../database";

export default function EventDetails({ route }) {
  const scheme = useColorScheme(); // 'dark' or 'light'
  const placeholderColor = scheme === "dark" ? "#ccc" : "#555";

  const { eventId } = route.params;
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentDateKey, setCurrentDateKey] = useState(null);
  const [event, setEvent] = useState(null);
  const [items, setItems] = useState([]);
  const [images, setImages] = useState([]);
  const [editing, setEditing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [fullImage, setFullImage] = useState(null);

  useEffect(() => {
    const ev = getWork().find((w) => w.id === eventId);
    if (ev) setEvent({ ...ev });
    setItems(getWorkItems(eventId));
    const existingImages = getWorkImages(eventId).map((img) => ({
      id: img.id,
      uri: FileSystem.documentDirectory + "work_images/" + img.uri,
      isNew: false,
    }));
    setImages(existingImages);
  }, [eventId]);

  if (!event) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Event not found</Text>
      </View>
    );
  }

  const openDatePicker = (key) => {
    setCurrentDateKey(key);
    setShowDatePicker(true);
  };

  const handleDateChange = (eventParam, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate && eventParam.type !== "dismissed") {
      const d = selectedDate.getDate().toString().padStart(2, "0");
      const m = (selectedDate.getMonth() + 1).toString().padStart(2, "0");
      const y = selectedDate.getFullYear();
      setEvent({ ...event, [currentDateKey]: `${d}/${m}/${y}` });
    }
  };

  const getDefaultDate = (key) => {
    if (key === "bookingDate") {
      if (!event[key]) return new Date();
      const [d, m, y] = event[key].split("/");
      return new Date(y, m - 1, d);
    } else {
      return new Date();
    }
  };

  const openImage = (uri) => {
    setFullImage(uri);
    setModalVisible(true);
  };

  const removeImage = (id) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const addImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "We need access to your gallery!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 0,
      quality: 0.7,
    });

    if (result.canceled) return;

    const newImages = result.assets.map((asset) => ({
      id: Date.now() + Math.random(),
      uri: asset.uri,
      isNew: true,
    }));

    setImages((prev) => [...prev, ...newImages]);
  };

  const addNewItem = () => {
    const newItem = {
      id: Date.now() + Math.random(),
      itemName: "",
      qty: "",
      description: "",
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleSave = async () => {
    try {
      const dir = FileSystem.documentDirectory + "work_images/";
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      }

      const processedImages = [];
      for (const img of images) {
        if (img.isNew) {
          const filename = img.uri.split("/").pop();
          const dest = dir + filename;
          await FileSystem.copyAsync({ from: img.uri, to: dest });
          processedImages.push({
            id: Date.now() + Math.random(),
            uri: filename,
          });
        } else {
          const filename = img.uri.includes(dir)
            ? img.uri.replace(dir, "")
            : img.uri;
          processedImages.push({ id: img.id, uri: filename });
        }
      }

      updateWork(
        event.id,
        event.customerName,
        event.workName,
        event.address,
        event.contact,
        event.bookingDate,
        event.workDate,
        event.workDescription,
        event.functionDate,
        event.packupDate,
        event.totalAmount,
        event.advAmount,
        items,
        processedImages
      );

      Alert.alert("Success", "Event updated successfully!");
      setEditing(false);

      const refreshedImages = getWorkImages(event.id).map((img) => ({
        id: img.id,
        uri: FileSystem.documentDirectory + "work_images/" + img.uri,
        isNew: false,
      }));
      setImages(refreshedImages);
    } catch (err) {
      Alert.alert("Error", "Failed to update event.");
      console.log(err);
    }
  };

  return (
    <>
      <View style={{ alignItems: "flex-end", marginBottom: 10 }}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => (editing ? handleSave() : setEditing(true))}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            {editing ? "Save" : "Edit"}
          </Text>
        </TouchableOpacity>
      </View>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 15, paddingBottom: 350 }}
        extraScrollHeight={120}
        keyboardShouldPersistTaps="handled"
      >
        <ScrollView style={styles.container}>
          {/* Customer & Work Info */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>Customer & Work Info</Text>
            {[
              { label: "Customer Name", key: "customerName" },
              { label: "Work Name", key: "workName" },
              { label: "Address", key: "address" },
              { label: "Contact", key: "contact" },
              { label: "Booking Date", key: "bookingDate" },
              { label: "Work Date", key: "workDate" },
              { label: "Function Date", key: "functionDate" },
              { label: "Packup Date", key: "packupDate" },
              { label: "Work Description", key: "workDescription" },
              { label: "Total Amount", key: "totalAmount" },
              { label: "Advance Amount", key: "advAmount" },
            ].map((field) => (
              <View key={field.key} style={styles.fieldRow}>
                <Text style={styles.fieldLabel}>{field.label}</Text>

                {editing ? (
                  field.key === "bookingDate" ? (
                    <View style={[styles.fieldValueContainer]}>
                      <Text>{event[field.key] || "-"}</Text>
                    </View>
                  ) : ["workDate", "functionDate", "packupDate"].includes(
                      field.key
                    ) ? (
                    <TouchableOpacity
                      style={[styles.fieldValueContainer]}
                      onPress={() => openDatePicker(field.key)}
                    >
                      <Text>{event[field.key] || "-"}</Text>
                      {showDatePicker && currentDateKey === field.key && (
                        <DateTimePicker
                          value={getDefaultDate(currentDateKey)}
                          mode="date"
                          display="default"
                          onChange={handleDateChange}
                        />
                      )}
                    </TouchableOpacity>
                  ) : (
                    <TextInput
                      style={[styles.fieldValueContainer, { minHeight: 40 }]}
                      value={String(event[field.key] || "")}
                      onChangeText={(text) =>
                        setEvent({ ...event, [field.key]: text })
                      }
                      multiline
                    />
                  )
                ) : (
                  <View style={styles.fieldValueContainer}>
                    <Text>
                      {field.key.includes("Amount") ? "₹" : ""}
                      {event[field.key] || "-"}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Work Items */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>Work Items</Text>

            {editing && (
              <TouchableOpacity
                style={[
                  styles.editButton,
                  { marginBottom: 10, alignSelf: "flex-start" },
                ]}
                onPress={addNewItem}
              >
                <Text style={{ color: "#fff", fontWeight: "bold" }}>
                  Add Item
                </Text>
              </TouchableOpacity>
            )}

            {items.length === 0 ? (
              <Text style={styles.emptyText}>No items added</Text>
            ) : (
              items.map((item, index) => (
                <View key={item.id} style={styles.itemRow}>
                  {editing ? (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <TextInput
                        style={[styles.input, { flex: 2 }]}
                        placeholder="Item Name"
                        placeholderTextColor={placeholderColor} // <--- ADD THIS
                        value={item.itemName}
                        onChangeText={(text) => {
                          const newItems = [...items];
                          newItems[index].itemName = text;
                          setItems(newItems);
                        }}
                      />
                      <TextInput
                        style={[styles.input, { flex: 1 }]}
                        placeholder="Qty"
                        placeholderTextColor={placeholderColor} // <--- ADD THIS
                        keyboardType="numeric"
                        value={String(item.qty || "")}
                        onChangeText={(text) => {
                          const newItems = [...items];
                          newItems[index].qty = Number(text);
                          setItems(newItems);
                        }}
                      />
                      <TextInput
                        style={[styles.input, { flex: 2 }]}
                        placeholder="Description"
                        placeholderTextColor={placeholderColor} // <--- ADD THIS
                        value={item.description || ""}
                        onChangeText={(text) => {
                          const newItems = [...items];
                          newItems[index].description = text;
                          setItems(newItems);
                        }}
                      />
                      <TouchableOpacity
                        onPress={() => {
                          const newItems = items.filter(
                            (it) => it.id !== item.id
                          );
                          setItems(newItems);
                        }}
                        style={{
                          backgroundColor: "red",
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 6,
                        }}
                      >
                        <Text style={{ color: "#fff", fontWeight: "bold" }}>
                          X
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={{ flexDirection: "row", gap: 6 }}>
                      <Text style={[styles.itemName, { flex: 2 }]}>
                        {item.itemName}
                      </Text>
                      {item.qty ? (
                        <Text style={[styles.itemDetail, { flex: 1 }]}>
                          {item.qty}
                        </Text>
                      ) : null}
                      {item.description ? (
                        <Text style={[styles.itemDetail, { flex: 3 }]}>
                          {item.description}
                        </Text>
                      ) : null}
                    </View>
                  )}
                </View>
              ))
            )}
          </View>

          {/* Work Images */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>Images</Text>
            {editing && (
              <TouchableOpacity
                style={[
                  styles.editButton,
                  { marginBottom: 10, alignSelf: "flex-start" },
                ]}
                onPress={addImages}
              >
                <Text style={{ color: "#fff", fontWeight: "bold" }}>
                  Add Images
                </Text>
              </TouchableOpacity>
            )}
            {images.length === 0 ? (
              <Text style={styles.emptyText}>No images added</Text>
            ) : (
              <FlatList
                data={images}
                horizontal
                keyExtractor={(item) => item.id.toString()}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={{ marginRight: 10 }}>
                    <TouchableOpacity onPress={() => openImage(item.uri)}>
                      <Image
                        source={{ uri: item.uri }}
                        style={styles.imageThumb}
                      />
                    </TouchableOpacity>
                    {editing && (
                      <TouchableOpacity
                        style={{
                          position: "absolute",
                          top: 5,
                          right: 5,
                          backgroundColor: "rgba(255,0,0,0.7)",
                          borderRadius: 12,
                          padding: 2,
                        }}
                        onPress={() => removeImage(item.id)}
                      >
                        <Text style={{ color: "#fff", fontWeight: "bold" }}>
                          X
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              />
            )}
          </View>

          {/* Full Image Modal */}
          <Modal visible={modalVisible} transparent={true} animationType="fade">
            <View style={styles.modalContainer}>
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setModalVisible(false)}
              >
                <Text
                  style={{ color: "#fff", fontWeight: "bold", fontSize: 18 }}
                >
                  Close
                </Text>
              </TouchableOpacity>
              {fullImage && (
                <Image source={{ uri: fullImage }} style={styles.fullImage} />
              )}
            </View>
          </Modal>
        </ScrollView>
      </KeyboardAwareScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f2f5", padding: 10 },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 15,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  value: { fontSize: 15, color: "#222", marginLeft: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 6,
    flex: 1,
    marginLeft: 6,
  },
  itemRow: {
    marginBottom: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#ccc",
    paddingBottom: 6,
  },
  itemName: { fontWeight: "600", fontSize: 16, color: "#333" },
  itemDetail: { fontSize: 14, color: "#555", marginLeft: 6 },
  imageThumb: { width: 100, height: 100, marginRight: 12, borderRadius: 8 },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: { width: "100%", height: "100%", resizeMode: "contain" },
  modalClose: { position: "absolute", top: 50, right: 20, zIndex: 10 },
  emptyText: { color: "#888", textAlign: "center", marginVertical: 10 },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  editButton: { backgroundColor: "#007bff", padding: 8, borderRadius: 6 },
  fieldRow: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "flex-start",
  },
  fieldLabel: {
    flex: 1,
    fontWeight: "600",
    fontSize: 15,
    color: "#333",
    paddingRight: 10,
  },
  fieldValueContainer: {
    flex: 2,
    backgroundColor: "#f7f7f7",
    borderRadius: 6,
    padding: 8,
    minHeight: 30,
    justifyContent: "center",
  },
});
