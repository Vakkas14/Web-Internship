import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const listCategories = createAsyncThunk(
  'categories/list',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get('/api/categories');
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

export const createCategory = createAsyncThunk(
  'categories/create',
  async (categoryData, { getState, rejectWithValue }) => {
    try {
      const { auth: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.post('/api/categories', categoryData, config);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

export const deleteCategory = createAsyncThunk(
  'categories/delete',
  async (id, { getState, rejectWithValue }) => {
    try {
      const { auth: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.delete(`/api/categories/${id}`, config);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

const categorySlice = createSlice({
  name: 'category',
  initialState: {
    categories: [],
    loading: false,
    error: null,
    successCreate: false,
    successDelete: false,
  },
  reducers: {
    resetCategoryStatus: (state) => {
      state.successCreate = false;
      state.successDelete = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(listCategories.pending, (state) => { state.loading = true; })
      .addCase(listCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(listCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createCategory.pending, (state) => { state.loading = true; })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.successCreate = true;
        state.categories.push(action.payload);
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteCategory.pending, (state) => { state.loading = true; })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.successDelete = true;
        state.categories = state.categories.filter(c => c._id !== action.payload);
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { resetCategoryStatus } = categorySlice.actions;
export default categorySlice.reducer;
