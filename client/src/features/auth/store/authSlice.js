import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, { payload }) {
      state.user = payload.user;
      state.isAuthenticated = true;
      state.error = null;
    },
    logout: () => initialState,
    setLoading(state, { payload }) {
      state.loading = payload;
    },
    setError(state, { payload }) {
      state.error = payload;
    },
  },
});
export const { setCredentials, logout, setLoading, setError } =
  authSlice.actions;
export default authSlice.reducer;
