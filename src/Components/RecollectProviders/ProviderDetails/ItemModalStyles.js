import { StyleSheet } from "react-native";

export const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    width: "90%",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    elevation: 6, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },

  /* ---------- Header ---------- */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111",
  },

  close: {
    fontSize: 20,
    fontWeight: "500",
    color: "#555",
  },

  /* ---------- Labels & Inputs ---------- */
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: "#555",
    marginBottom: 6,
    marginTop: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: "#e3e3e3",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color:'#000'
  },
pickerWrapper: {
  borderWidth: 1,
  borderColor: "#e3e3e3",
  borderRadius: 10,
  overflow: "hidden",
  backgroundColor: "#fff",
},

  row: {
    flexDirection: "row",
    marginTop: 4,
  },

  /* ---------- Actions ---------- */
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },

  btnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
    
  },

  /* Edit Mode */
  removeBtn: {
    flex: 1,
    backgroundColor: "#f44336",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 10,
  },

  updateBtn: {
    flex: 1,
    backgroundColor: "#2662D9",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  /* Add Mode */
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 10,
  },

  addBtn: {
    flex: 1,
    backgroundColor: "#2662D9",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
});
