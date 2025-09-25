// import React, { useState, useEffect } from "react";
// import Icon from "react-native-vector-icons/MaterialCommunityIcons";

// import {
//   View,
//   Text,
//   FlatList,
//   StyleSheet,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   Alert,
// } from "react-native";
// import { initDB, getItems, addItem, updateItem, deleteItem } from "../database";

// export default function Items({navigation}) {
//   const [items, setItems] = useState([]);
//   const [modalVisible, setModalVisible] = useState(false);
//   const [editingItem, setEditingItem] = useState(null);
//   const [name, setName] = useState("");
//   const [stock, setStock] = useState("");
//   const [description, setDescription] = useState("");

//   useEffect(() => {
//     initDB();
//     setItems(getItems());
//   }, []);

//   const fetchItems = () => {
//     getItems((rows) => setItems(rows));
//   };

//   const openModal = (item = null) => {
//     if (item) {
//       setEditingItem(item);
//       setName(item.name);
//       setStock(item.stock.toString());
//       setDescription(item.description);
//     } else {
//       setEditingItem(null);
//       setName("");
//       setStock("");
//       setDescription("");
//     }
//     setModalVisible(true);
//   };

//   const saveItem = () => {
//     if (!name || !stock) {
//       Alert.alert("Error", "Please fill all fields");
//       return;
//     }

//     const descValue =
//       description && description.trim !== "" ? description : null;

//     let updatedItems;
//     if (editingItem) {
//       updatedItems = updateItem(
//         editingItem.id,
//         name,
//         parseInt(stock),
//         descValue,
//         fetchItems
//       );
//     } else {
//       updatedItems = addItem(name, parseInt(stock), descValue, fetchItems);
//     }
//     setItems(updatedItems);
//     setModalVisible(false);
//   };

//   const removeItem = (id) => {
//     Alert.alert("Confirm Delete", "Are you sure?", [
//       { text: "Cancel" },
//       {
//         text: "Delete",
//         onPress: () => {
//           const updatedItems = deleteItem(id);
//           setItems(updatedItems);
//         },
//       },
//     ]);
//   };

//   const renderItem = ({ item }) => (
//     <View style={styles.card}>
//       <View style={styles.row}>
//         {/* Left side: Item details */}
//         <View style={{ flex: 1 }}>
//           <Text style={styles.title}>{item.name}</Text>
//           <Text style={styles.desc}>
//             {item.description ? item.description : "No Description"}
//           </Text>
//           <Text style={styles.stock}>Qty: {item.stock}</Text>
//         </View>

//         {/* Right side: Actions */}
//         <View style={styles.actions}>
//           <TouchableOpacity onPress={() => openModal(item)}>
//             <Icon name="pencil" size={24} color="blue" />
//           </TouchableOpacity>
//           <TouchableOpacity
//             onPress={() => removeItem(item.id)}
//             style={{ marginLeft: 15 }}
//           >
//             <Icon name="trash-can" size={24} color="red" />
//           </TouchableOpacity>
//         </View>
//       </View>
//     </View>
//   );

//   return (
//     <View style={styles.container}>
//       <View style={styles.headerRow}>
//         <TouchableOpacity
//           style={styles.backBtn}
//           onPress={() => navigation.goBack()}
//         >
//           <Icon name="arrow-left" size={24} color="white" />
//         </TouchableOpacity>
//         <Text style={styles.header}>Stock List</Text>
//         <TouchableOpacity style={styles.addBtn} onPress={() => openModal()}>
//           <Text style={styles.btnText}>+ Add</Text>
//         </TouchableOpacity>
//       </View>

//       <FlatList
//         data={items}
//         keyExtractor={(item) => item.id.toString()}
//         renderItem={renderItem}
//         ListEmptyComponent={
//           <View style={{ alignItems: "center", marginTop: 50 }}>
//             <Text style={{ fontSize: 18, color: "gray", marginBottom: 10 }}>
//               Stock list is empty
//             </Text>
//             <TouchableOpacity style={styles.addBtn} onPress={() => openModal()}>
//               <Text style={styles.btnText}>+ Add Items</Text>
//             </TouchableOpacity>
//           </View>
//         }
//       />

//       {/* Modal */}
//       <Modal visible={modalVisible} animationType="slide" transparent={true}>
//         <View style={styles.modalBg}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalHeader}>
//               {editingItem ? "Edit Item" : "Add Item"}
//             </Text>
//             <TextInput
//               style={styles.input}
//               placeholder="Item Name"
//               value={name}
//               onChangeText={setName}
//             />
//             <TextInput
//               style={styles.input}
//               placeholder="Stock"
//               keyboardType="numeric"
//               value={stock}
//               onChangeText={setStock}
//             />
//             <TextInput
//               style={styles.input}
//               placeholder="Description"
//               value={description}
//               onChangeText={setDescription}
//             />

//             <View style={styles.modalActions}>
//               <TouchableOpacity style={styles.saveBtn} onPress={saveItem}>
//                 <Text style={styles.btnText}>
//                   {editingItem ? "Update" : "Save"}
//                 </Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={styles.cancelBtn}
//                 onPress={() => setModalVisible(false)}
//               >
//                 <Text style={styles.btnText}>Cancel</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// }

// // Keep the same styles as your version...
// const styles = StyleSheet.create({
//   container: { flex: 1, padding: 20, backgroundColor: "#fff" },
//   headerRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 15,
//   },
//   header: { fontSize: 22, fontWeight: "bold" },
//   addBtn: {
//     backgroundColor: "green",
//     paddingVertical: 6,
//     paddingHorizontal: 12,
//     borderRadius: 6,
//   },
//   backBtn: {
//     backgroundColor: "gray",
//     padding: 6,
//     borderRadius: 6,
//     marginRight: 10,
//   },

//   card: {
//     padding: 15,
//     marginBottom: 12,
//     backgroundColor: "#f9f9f9",
//     borderRadius: 8,
//     elevation: 2, // Android shadow
//     shadowColor: "#000", // iOS shadow
//     shadowOpacity: 0.1,
//     shadowOffset: { width: 0, height: 2 },
//     shadowRadius: 4,
//   },

//   row: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },

//   title: { fontSize: 18, fontWeight: "bold" },
//   stock: { fontSize: 16, color: "green", marginTop: 4 },
//   desc: { fontSize: 14, color: "gray", marginTop: 2 },
//   actions: { flexDirection: "row", marginTop: 10 },

//   deleteBtn: { backgroundColor: "red", padding: 6, borderRadius: 6 },
//   btnText: { color: "#fff", fontWeight: "bold" },
//   modalBg: {
//     flex: 1,
//     justifyContent: "center",
//     backgroundColor: "rgba(0,0,0,0.5)",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     margin: 20,
//     borderRadius: 10,
//     padding: 20,
//     elevation: 10,
//   },
//   modalHeader: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     padding: 10,
//     borderRadius: 6,
//     marginBottom: 10,
//   },
//   modalActions: { flexDirection: "row", justifyContent: "space-between" },
//   saveBtn: {
//     backgroundColor: "green",
//     padding: 10,
//     borderRadius: 6,
//     flex: 1,
//     marginRight: 5,
//     alignItems: "center",
//   },
//   cancelBtn: {
//     backgroundColor: "gray",
//     padding: 10,
//     borderRadius: 6,
//     flex: 1,
//     marginLeft: 5,
//     alignItems: "center",
//   },
// });
