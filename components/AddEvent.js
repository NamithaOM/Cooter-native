import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  Platform,
  Modal,
  ScrollView,
  ToastAndroid,
} from "react-native";
import { useColorScheme } from "react-native";

import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import DateTimePicker from "@react-native-community/datetimepicker";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { MaterialIcons } from "@expo/vector-icons";

import { addWork, initDB } from "../database";

export default function AddEvents() {
  const scheme = useColorScheme(); // detects 'dark' or 'light'
  const placeholderColor = scheme === "dark" ? "#ccc" : "#555";

  const [workName, setWorkName] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [address, setAddress] = useState("");
  const [contact, setContact] = useState("");
  const [workDate, setWorkDate] = useState("");
  const [functionDate, setFunctionDate] = useState("");
  const [packupDate, setPackupDate] = useState("");
  const [bookingDate, setBookingDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [totalAmount, setTotalAmount] = useState("");
  const [advAmount, setAdvAmount] = useState("");
  const [workDescription, setWorkDescription] = useState("");
  const [items, setItems] = useState([]);
  const [itemName, setItemName] = useState("");
  const [itemQty, setItemQty] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [editingItemId, setEditingItemId] = useState(null);
  const [images, setImages] = useState([]);
  const [showPicker, setShowPicker] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const [fullImageUri, setFullImageUri] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const navigation = useNavigation();
  initDB();

  // Date picker handler
  const handleDateChange = (event, selectedDate) => {
    setShowPicker(false);
    if (event.type === "dismissed" || !selectedDate) return;
    const formatted = selectedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    switch (activeField) {
      case "booking":
        setBookingDate(formatted);
        break;
      case "work":
        setWorkDate(formatted);
        break;
      case "function":
        setFunctionDate(formatted);
        break;
      case "packup":
        setPackupDate(formatted);
        break;
      default:
        break;
    }
  };

  // Add / Update item
  const handleAddOrUpdateItem = () => {
    if (!itemName.trim()) {
      Alert.alert("Error", "Item Name is mandatory");
      return;
    }

    if (editingItemId) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === editingItemId
            ? { ...it, name: itemName, qty: itemQty, desc: itemDesc }
            : it
        )
      );
      setEditingItemId(null);
    } else {
      const newItem = {
        id: Date.now().toString(),
        name: itemName,
        qty: itemQty,
        desc: itemDesc,
      };
      setItems([newItem, ...items]);
    }

    setItemName("");
    setItemQty("");
    setItemDesc("");
  };

  // Edit & Delete items
  const handleEditItem = (item) => {
    setItemName(item.name);
    setItemQty(item.qty);
    setItemDesc(item.desc);
    setEditingItemId(item.id);
  };
  const handleDeleteItem = (id) =>
    setItems((prev) => prev.filter((i) => i.id !== id));

  // Image picker
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "We need access to your gallery!");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets) {
      const savedFiles = [];
      for (let asset of result.assets) {
        const filename = await saveImageToAppFolder(asset.uri);
        if (filename) savedFiles.push(filename);
      }
      setImages((prev) => [...prev, ...savedFiles]);
    }
  };

  const saveImageToAppFolder = async (uri) => {
    try {
      const folder = `${FileSystem.documentDirectory}work_images/`;
      const folderInfo = await FileSystem.getInfoAsync(folder);
      if (!folderInfo.exists) {
        await FileSystem.makeDirectoryAsync(folder, { intermediates: true });
      }
      const filename = `${Date.now()}.jpg`;
      await FileSystem.copyAsync({ from: uri, to: folder + filename });
      return filename;
    } catch (error) {
      console.log(error);
      return null;
    }
  };

  // Save work
  const handleSave = () => {
    if (!customerName || !workDate || !functionDate || !packupDate) {
      Alert.alert(
        "Error",
        "Customer Name and all dates (work, function, packup) are mandatory"
      );
      return;
    }
    addWork(
      customerName,
      workName,
      address,
      contact,
      bookingDate,
      workDate,
      workDescription,
      functionDate,
      packupDate,
      totalAmount,
      advAmount,
      [...items],
      [...images]
    );
    Platform.OS === "android"
      ? ToastAndroid.show("Saved successfully!", ToastAndroid.SHORT)
      : Alert.alert("Saved!", "Customer work details saved!");

    // Reset form
    setCustomerName("");
    setWorkName("");
    setAddress("");
    setContact("");
    setWorkDate("");
    setFunctionDate("");
    setPackupDate("");
    setBookingDate(new Date().toISOString().split("T")[0]);
    setWorkDescription("");
    setTotalAmount("");
    setAdvAmount("");
    setItems([]);
    setImages([]);
    navigation.navigate("Events");
  };

  return (
    <>
      <View style={styles.headerRow}>
        <Text style={styles.header}>Enter New Work Details</Text>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <MaterialIcons name="save" size={20} color="#fff" />
          <Text style={styles.btnText}>Save</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 15, paddingBottom: 350 }}
        extraScrollHeight={120}
        keyboardShouldPersistTaps="handled"
      >
        {/* Customer & Work Info */}
        <TextInput
          style={styles.input}
          placeholder="Customer Name"
          placeholderTextColor={placeholderColor}
          value={customerName}
          onChangeText={setCustomerName}
        />
        <TextInput
          style={styles.input}
          placeholder="Marriage , Engagement..."
          placeholderTextColor={placeholderColor}
          value={workName}
          onChangeText={setWorkName}
        />
        <TextInput
          style={styles.input}
          placeholder="Address"
          placeholderTextColor={placeholderColor}
          value={address}
          onChangeText={setAddress}
          multiline
        />
        <TextInput
          style={styles.input}
          placeholder="Contact"
          placeholderTextColor={placeholderColor}
          value={contact}
          onChangeText={setContact}
          keyboardType="phone-pad"
        />
        {/* Dates Row */}
        <View style={styles.row}>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => {
              setActiveField("work");
              setShowPicker(true);
            }}
          >
            <Text>Work Date: {workDate || "Select"}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => {
              setActiveField("function");
              setShowPicker(true);
            }}
          >
            <Text style={{ color: "red" }}>
              Function Date: {functionDate || "Select"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => {
              setActiveField("packup");
              setShowPicker(true);
            }}
          >
            <Text>Packup Date: {packupDate || "Select"}</Text>
          </TouchableOpacity>
        </View>
        {showPicker && (
          <DateTimePicker
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            value={new Date()}
            minimumDate={new Date()} // hides past days
            onChange={handleDateChange}
          />
        )}
        <TextInput
          style={[styles.input, { minHeight: 60 }]}
          placeholder="Work Description"
          placeholderTextColor={placeholderColor}
          value={workDescription}
          onChangeText={setWorkDescription}
          multiline
        />
        {/* Amounts */}
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1, marginRight: 5 }]}
            placeholder="Total Amount"
            placeholderTextColor={placeholderColor}
            value={totalAmount}
            onChangeText={setTotalAmount}
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Advance Amount"
            placeholderTextColor={placeholderColor}
            value={advAmount}
            onChangeText={setAdvAmount}
            keyboardType="numeric"
          />
        </View>
        {/* Images */}
        <View style={styles.imagesHeaderRow}>
          <Text style={styles.subHeader}>Images</Text>
          <TouchableOpacity style={styles.addImageBtn} onPress={pickImage}>
            <MaterialIcons name="add-photo-alternate" size={20} color="#fff" />
            <Text style={styles.addImageBtnText}>Add Image</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.imageGrid}>
          {images.map((filename, index) => {
            const uri =
              FileSystem.documentDirectory + "work_images/" + filename;
            return (
              <View key={index} style={styles.imageWrapper}>
                <TouchableOpacity
                  onPress={() => {
                    setFullImageUri(uri);
                    setIsModalVisible(true);
                  }}
                >
                  <Image source={{ uri }} style={styles.imageThumb} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteImageBtn}
                  onPress={() =>
                    setImages((prev) => prev.filter((_, i) => i !== index))
                  }
                >
                  <MaterialIcons name="close" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
        {/* Work Items */}
        <Text style={styles.subHeader}>Work Items</Text>
        <View style={{ flexDirection: "row", marginBottom: 10 }}>
          <View style={{ flex: 2, marginRight: 5 }}>
            <TextInput
              style={styles.input}
              placeholder="Item Name *"
              placeholderTextColor={placeholderColor}
              value={itemName}
              onChangeText={setItemName}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextInput
              style={styles.input}
              placeholder="Qty (optional)"
              placeholderTextColor={placeholderColor}
              value={itemQty}
              onChangeText={setItemQty}
              keyboardType="numeric"
            />
          </View>
        </View>

        <TextInput
          style={[styles.input, { minHeight: 40 }]}
          placeholder="Description (optional)"
          placeholderTextColor={placeholderColor}
          value={itemDesc}
          onChangeText={setItemDesc}
          multiline
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAddOrUpdateItem}>
          <MaterialIcons
            name={editingItemId ? "edit" : "add"}
            size={20}
            color="#fff"
          />
          <Text style={styles.btnText}>
            {editingItemId ? "Update Item" : "Add Item"}
          </Text>
        </TouchableOpacity>
        {items.map((item) => (
          <View key={item.id} style={styles.itemCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}</Text>
              {item.qty ? (
                <View style={styles.itemDetailRow}>
                  <MaterialIcons
                    name="format-list-numbered"
                    size={16}
                    color="#555"
                  />
                  <Text style={styles.itemDetailText}> Qty: {item.qty}</Text>
                </View>
              ) : null}
              {item.desc ? (
                <View style={styles.itemDetailRow}>
                  <MaterialIcons name="description" size={16} color="#555" />
                  <Text style={styles.itemDetailText}> {item.desc}</Text>
                </View>
              ) : null}
            </View>
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: "#FFA500" }]}
                onPress={() => handleEditItem(item)}
              >
                <MaterialIcons name="edit" size={20} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: "#FF4C4C" }]}
                onPress={() => handleDeleteItem(item.id)}
              >
                <MaterialIcons name="delete" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Full Image Modal */}
        <Modal visible={isModalVisible} transparent animationType="fade">
          <View style={styles.fullImageContainer}>
            {fullImageUri && (
              <>
                <Image
                  source={{ uri: fullImageUri }}
                  style={styles.fullImage}
                />
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setIsModalVisible(false)}
                >
                  <MaterialIcons
                    name="close"
                    size={38}
                    color="#fff"
                    backgroundColor="#f80e21ff"
                  />
                </TouchableOpacity>
              </>
            )}
          </View>
        </Modal>
      </KeyboardAwareScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#fff" },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "#f2f2f2",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  stickySaveBtn: {
    position: "absolute",
    top: 15,
    right: 15,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "green",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    zIndex: 100,
  },

  header: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },

  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "green",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },

  btnText: { color: "#fff", fontWeight: "bold", marginLeft: 5 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#fafafa",
    marginBottom: 10,
  },
  row: { flexDirection: "row", marginBottom: 10 },
  dateInput: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginRight: 5,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "blue",
    padding: 10,
    borderRadius: 8,
    justifyContent: "center",
    marginBottom: 10,
  },
  subHeader: { fontSize: 18, fontWeight: "bold", marginBottom: 5 },
  imageGrid: { flexDirection: "row", flexWrap: "wrap" },
  imageThumb: { width: 90, height: 90, borderRadius: 8, margin: 5 },
  imageWrapper: { position: "relative" },
  deleteImageBtn: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "red",
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // Android shadow
  },

  itemDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },

  itemDetailText: {
    marginLeft: 5,
    color: "#555",
    fontSize: 14,
  },

  itemName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
  },

  actionBtn: {
    padding: 8,
    borderRadius: 8,
    marginLeft: 6,
    justifyContent: "center",
    alignItems: "center",
  },

  fullImageContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: { width: "90%", height: "80%", borderRadius: 10 },
  closeBtn: {
    position: "absolute",
    top: 40,
    right: 20,
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 10,
    borderRadius: 8,
  },
  imagesHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 5,
  },

  addImageBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007BFF", // nice blue
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    elevation: 2, // adds subtle shadow on Android
  },

  addImageBtnText: {
    color: "#fff",
    fontWeight: "bold",
    marginLeft: 5,
    fontSize: 14,
  },
});
