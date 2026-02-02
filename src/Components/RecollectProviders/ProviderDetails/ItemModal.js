import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,Alert
} from "react-native";
import { modalStyles } from "./ItemModalStyles"; // or same file
import CustomDropdown from "./CustomDropdown";
import { getBioWasteCategories, getScrapCategories } from "../../../services/Providerauth/auth";


const ItemModal = ({  visible,
  mode,
  item,
  categories = [],
  onClose,
  onAdd,
  onUpdate,
  onRemove, }) => {
  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [weight, setWeight] = useState("");
  const [price, setPrice] = useState("");
const ITEM_OPTIONS = [
  { id: 1, name: "Paper" },
  { id: 2, name: "Plastic" },
  { id: 3, name: "Metal" },
  { id: 4, name: "Glass" },
];
const openAddItemModal = async () => {
  try {
    let list = [];

    if (order.type === "biowaste") {
      list = await getBioWasteCategories();
    } else if (order.type === "scrap") {
      list = await getScrapCategories(null, order.districtId);
    }

    setCategories(list);
    setSelectedItem(null);
    setModalMode("add");
    setItemModalVisible(true);

  } catch (e) {
    Alert.alert("Error", "Failed to load categories");
  }
};
  // 🔥 IMPORTANT: sync data when modal opens
  useEffect(() => {
    if (mode === "edit" && item) {
      setName(item.typeName || "");
      setQty(String(item.quantity || 1));
      setWeight(item.weight || "");
      setPrice(String(item.price || ""));
    } else {
      setName("");
      setQty("1");
      setWeight("");
      setPrice("");
    }
  }, [item, mode, visible]);

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={modalStyles.overlay}>
        <View style={modalStyles.container}>
          
          {/* Header */}
          <View style={modalStyles.header}>
            <Text style={modalStyles.title}>
              {mode === "edit" ? "Edit Item" : "Add New Item"}
            </Text>

            <TouchableOpacity onPress={onClose}>
              <Text style={modalStyles.close}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Inputs */}
      <Text style={modalStyles.label}>Item Name</Text>

{mode === "add" ? (
  <CustomDropdown
    value={name}
    placeholder="Select item"
     options={categories}    // ✅ DYNAMIC OPTIONS
    onSelect={(selectedItem) => {
      setName(selectedItem.name);
    }}
  />
) : (
  <TextInput
    value={name}
    style={modalStyles.input}
    editable={false}
  />
)}



          <View style={modalStyles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={modalStyles.label}>Quantity</Text>
              <TextInput
               placeholderTextColor='#ccc'
                value={qty}
                onChangeText={setQty}
                keyboardType="numeric"
                style={modalStyles.input}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={modalStyles.label}>Weight</Text>
              <TextInput
               placeholderTextColor='#ccc'
                value={weight}
                onChangeText={setWeight}
                style={modalStyles.input}
                placeholder="e.g. 500g"
              />
            </View>
          </View>

          {/* <Text style={modalStyles.label}>Price (₹)</Text>
          <TextInput
           placeholderTextColor='#ccc'
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            style={modalStyles.input}
          /> */}

          {/* Actions */}
          <View style={modalStyles.actions}>
            {mode === "edit" ? (
              <>
                <TouchableOpacity
                  style={modalStyles.removeBtn}
                  onPress={() => onRemove?.(item)}
                >
                  <Text style={modalStyles.btnText}>Remove Item</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={modalStyles.updateBtn}
           onPress={() =>
  onUpdate?.({
    ...item,
    typeName: name,
    quantity: Number(qty) || 1,
    weight: Number(weight), 
    price: Number(price),
  })
}


                >
                  <Text style={modalStyles.btnText}>Update Item</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity style={modalStyles.cancelBtn} onPress={onClose}>
                  <Text>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={modalStyles.addBtn}
               onPress={openAddItemModal}
                >
                  <Text style={modalStyles.btnText}>Add Item</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

        </View>
      </View>
    </Modal>
  );
};

export default ItemModal;
