import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { clearAuthData, getStoredToken, getStoredUser, setAuthData } from "../../utils/authStorage";
import { fetchCurrentUser, loginUser, logoutUser, registerUser, updatePassword, updateUserProfile } from "./authService";

const reject = (error, thunkApi) => thunkApi.rejectWithValue(error.response?.data?.message || error.message || "Something went wrong");
export const register = createAsyncThunk("auth/register", async (values, api) => { try { return await registerUser(values); } catch (e) { return reject(e, api); } });
export const login = createAsyncThunk("auth/login", async (values, api) => { try { return await loginUser(values); } catch (e) { return reject(e, api); } });
export const getCurrentUser = createAsyncThunk("auth/me", async (_, api) => { try { return await fetchCurrentUser(); } catch (e) { return reject(e, api); } });
export const logout = createAsyncThunk("auth/logout", async (_, api) => { try { await logoutUser(); } catch (e) { if (e.response?.status !== 401) return reject(e, api); } return null; });
export const updateProfile = createAsyncThunk("auth/updateProfile", async (values, api) => { try { return await updateUserProfile(values); } catch (e) { return reject(e, api); } });
export const changePassword = createAsyncThunk("auth/changePassword", async (values, api) => { try { return await updatePassword(values); } catch (e) { return reject(e, api); } });

const storedToken = getStoredToken();
const storedUser = getStoredUser();
const initialState = {
  user: storedUser,
  token: storedToken,
  isAuthenticated: Boolean(storedToken && storedUser),
  isLoading: Boolean(storedToken),
  error: null,
  initialized: !storedToken,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => { state.error = null; },
    restoreSavedAuth: (state) => {
      state.user = getStoredUser(); state.token = getStoredToken();
      state.isAuthenticated = Boolean(state.user && state.token);
    },
    clearAuth: (state) => {
      clearAuthData(); state.user = null; state.token = null; state.isAuthenticated = false;
      state.isLoading = false; state.initialized = true; state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => { state.isLoading = true; state.error = null; };
    const failed = (state, action) => { state.isLoading = false; state.error = action.payload; };
    const authenticated = (state, action) => {
      state.user = action.payload.user; state.token = action.payload.token;
      state.isAuthenticated = true; state.isLoading = false; state.initialized = true;
      setAuthData(action.payload.token, action.payload.user);
    };
    builder
      .addCase(register.pending, pending).addCase(register.fulfilled, authenticated).addCase(register.rejected, failed)
      .addCase(login.pending, pending).addCase(login.fulfilled, authenticated).addCase(login.rejected, failed)
      .addCase(getCurrentUser.pending, pending)
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload.user; state.isAuthenticated = true; state.isLoading = false; state.initialized = true;
        setAuthData(state.token, action.payload.user);
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        clearAuthData(); state.user = null; state.token = null; state.isAuthenticated = false;
        state.isLoading = false; state.initialized = true; state.error = action.payload;
      })
      .addCase(logout.pending, pending).addCase(logout.fulfilled, (state) => {
        clearAuthData(); state.user = null; state.token = null; state.isAuthenticated = false;
        state.isLoading = false; state.initialized = true; state.error = null;
      }).addCase(logout.rejected, failed)
      .addCase(updateProfile.pending, pending).addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload.user; state.isLoading = false; setAuthData(state.token, state.user);
      }).addCase(updateProfile.rejected, failed)
      .addCase(changePassword.pending, pending).addCase(changePassword.fulfilled, (state) => { state.isLoading = false; }).addCase(changePassword.rejected, failed);
  },
});

export const { clearError, restoreSavedAuth, clearAuth } = authSlice.actions;
export default authSlice.reducer;
