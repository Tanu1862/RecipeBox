import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { createRecipeRequest, deleteRecipeRequest, getMyRecipesRequest, getRecipeRequest, getRecipesRequest, updateRecipeRequest, updateRecipeStatusRequest } from "./recipeService";

const failure = (error, api) => api.rejectWithValue(error.response?.data?.message || error.message || "Recipe request failed");
export const fetchRecipes = createAsyncThunk("recipes/fetch", async (params, api) => { try { return await getRecipesRequest(params); } catch (e) { return failure(e, api); } });
export const fetchRecipe = createAsyncThunk("recipes/fetchOne", async (id, api) => { try { return await getRecipeRequest(id); } catch (e) { return failure(e, api); } });
export const fetchMyRecipes = createAsyncThunk("recipes/fetchMine", async (params, api) => { try { return await getMyRecipesRequest(params); } catch (e) { return failure(e, api); } });
export const createRecipe = createAsyncThunk("recipes/create", async (payload, api) => { try { return await createRecipeRequest(payload); } catch (e) { return failure(e, api); } });
export const updateRecipe = createAsyncThunk("recipes/update", async (payload, api) => { try { return await updateRecipeRequest(payload); } catch (e) { return failure(e, api); } });
export const deleteRecipe = createAsyncThunk("recipes/delete", async (id, api) => { try { await deleteRecipeRequest(id); return id; } catch (e) { return failure(e, api); } });
export const updateRecipeStatus = createAsyncThunk("recipes/status", async (payload, api) => { try { return await updateRecipeStatusRequest(payload); } catch (e) { return failure(e, api); } });

const emptyPagination = { page: 1, limit: 12, total: 0, pages: 0 };
const slice = createSlice({
  name: "recipes",
  initialState: { recipes: [], currentRecipe: null, myRecipes: [], pagination: emptyPagination, myRecipesPagination: emptyPagination, isLoading: false, isSubmitting: false, uploadProgress: 0, error: null },
  reducers: { clearRecipeError: state => { state.error = null; }, resetCurrentRecipe: state => { state.currentRecipe = null; }, setUploadProgress: (state, action) => { state.uploadProgress = action.payload; }, adjustCurrentCommentsCount: (state, action) => { if (state.currentRecipe) state.currentRecipe.commentsCount = Math.max(0, (state.currentRecipe.commentsCount || 0) + action.payload); }, setCurrentRatingSummary: (state, action) => { if (state.currentRecipe) { state.currentRecipe.averageRating = action.payload.averageRating; state.currentRecipe.ratingCount = action.payload.ratingCount; } }, setCurrentSavesCount: (state, action) => { if (state.currentRecipe) state.currentRecipe.savesCount = action.payload; } },
  extraReducers: builder => {
    const load = state => { state.isLoading = true; state.error = null; };
    const submit = state => { state.isSubmitting = true; state.error = null; };
    const rejectLoad = (state, action) => { state.isLoading = false; state.error = action.payload; };
    const rejectSubmit = (state, action) => { state.isSubmitting = false; state.error = action.payload; };
    builder
      .addCase(fetchRecipes.pending, load).addCase(fetchRecipes.fulfilled, (state, action) => { state.isLoading = false; state.recipes = action.payload.recipes; state.pagination = action.payload.pagination; }).addCase(fetchRecipes.rejected, rejectLoad)
      .addCase(fetchRecipe.pending, load).addCase(fetchRecipe.fulfilled, (state, action) => { state.isLoading = false; state.currentRecipe = action.payload.recipe; }).addCase(fetchRecipe.rejected, rejectLoad)
      .addCase(fetchMyRecipes.pending, load).addCase(fetchMyRecipes.fulfilled, (state, action) => { state.isLoading = false; state.myRecipes = action.payload.recipes; state.myRecipesPagination = action.payload.pagination; }).addCase(fetchMyRecipes.rejected, rejectLoad)
      .addCase(createRecipe.pending, submit).addCase(createRecipe.fulfilled, (state, action) => { state.isSubmitting = false; state.currentRecipe = action.payload.recipe; state.myRecipes.unshift(action.payload.recipe); }).addCase(createRecipe.rejected, rejectSubmit)
      .addCase(updateRecipe.pending, submit).addCase(updateRecipe.fulfilled, (state, action) => { state.isSubmitting = false; state.currentRecipe = action.payload.recipe; state.myRecipes = state.myRecipes.map(item => item._id === action.payload.recipe._id ? action.payload.recipe : item); }).addCase(updateRecipe.rejected, rejectSubmit)
      .addCase(deleteRecipe.pending, submit).addCase(deleteRecipe.fulfilled, (state, action) => { state.isSubmitting = false; state.myRecipes = state.myRecipes.filter(item => item._id !== action.payload); if (state.currentRecipe?._id === action.payload) state.currentRecipe = null; }).addCase(deleteRecipe.rejected, rejectSubmit)
      .addCase(updateRecipeStatus.pending, submit).addCase(updateRecipeStatus.fulfilled, (state, action) => { state.isSubmitting = false; state.currentRecipe = action.payload.recipe; state.myRecipes = state.myRecipes.map(item => item._id === action.payload.recipe._id ? action.payload.recipe : item); }).addCase(updateRecipeStatus.rejected, rejectSubmit);
  },
});
export const { clearRecipeError, resetCurrentRecipe, setUploadProgress, adjustCurrentCommentsCount, setCurrentRatingSummary, setCurrentSavesCount } = slice.actions;
export default slice.reducer;
