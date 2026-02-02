import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { dropdownStyles } from "./CustomDropdownStyles";

const CustomDropdown = ({
  value,
  options = [],
  placeholder = "Placeholder",
  onSelect,
}) => {
  const [open, setOpen] = useState(false);


  return (
    <View style={dropdownStyles.container}>
      {/* Trigger */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setOpen(!open)}
        style={[
          dropdownStyles.trigger,
          open && dropdownStyles.triggerOpen,
        ]}
      >
        <Text
          style={value ? dropdownStyles.valueText : dropdownStyles.placeholder}
        >
          {value || placeholder}
        </Text>

        <Text style={dropdownStyles.arrow}>{open ? "▲" : "▼"}</Text>
      </TouchableOpacity>

      {/* ATTACHED Dropdown */}
   {open && (
  <View style={dropdownStyles.dropdown}>
    <ScrollView showsVerticalScrollIndicator>
      {options.map(group => (
        <View key={group.categoryId}>
          
          {/* CATEGORY HEADER */}
          <Text style={dropdownStyles.categoryHeader}>
            {group.categoryName}
          </Text>

          {/* CATEGORY ITEMS */}
          {group.items.map(item => (
            <TouchableOpacity
              key={item.id}
              style={dropdownStyles.item}
              onPress={() => {
                onSelect(item);
                setOpen(false);
              }}
            >
              <Text style={dropdownStyles.itemText}>
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}

        </View>
      ))}
    </ScrollView>
  </View>
)}

    </View>
  );
};

export default CustomDropdown;
