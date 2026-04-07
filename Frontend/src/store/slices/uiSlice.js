import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  sidebarOpen: true,
  theme: "light",
  notifications: [],
  modal: {
    isOpen: false,
    type: null,
    data: null,
  },
  toast: {
    show: false,
    message: "",
    type: "info",
  },
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    addNotification: (state, action) => {
      state.notifications.push(action.payload);
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (n) => n.id !== action.payload
      );
    },
    openModal: (state, action) => {
      state.modal = { isOpen: true, ...action.payload };
    },
    closeModal: (state) => {
      state.modal = { isOpen: false, type: null, data: null };
    },
    showToast: (state, action) => {
      state.toast = { show: true, ...action.payload };
    },
    hideToast: (state) => {
      state.toast = { show: false, message: "", type: "info" };
    },
  },
});

export const {
  toggleSidebar,
  setTheme,
  addNotification,
  removeNotification,
  openModal,
  closeModal,
  showToast,
  hideToast,
} = uiSlice.actions;
export default uiSlice.reducer;
