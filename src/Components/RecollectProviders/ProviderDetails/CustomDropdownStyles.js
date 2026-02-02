import { StyleSheet } from "react-native";

export const dropdownStyles = StyleSheet.create({
  container: {
    marginTop: 4,
  },

  /* Trigger */
  trigger: {
    borderWidth: 1,
    borderColor: "#cfcfcf",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  /* When dropdown is open */
  triggerOpen: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },

  valueText: {
    fontSize: 14,
    color: "#000",
  },

  placeholder: {
    fontSize: 14,
    color: "#999",
    fontStyle: "italic",
  },

  arrow: {
    fontSize: 12,
    color: "#555",
  },

  /* Dropdown list ATTACHED */
  dropdown: {
    borderWidth: 1,
    borderTopWidth: 0, // 🔥 removes double border
    borderColor: "#cfcfcf",
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: "#fff",
    maxHeight: 200,
  },


  categoryHeader: {
  fontWeight: "700",
  paddingVertical: 8,
  paddingHorizontal: 10,
  backgroundColor: "#f2f2f2",
  color: "#333",
},

item: {
  paddingVertical: 10,
  paddingLeft: 24, // 👈 indent under category
},

itemText: {
  fontSize: 14,
  color: "#000",
},

});
