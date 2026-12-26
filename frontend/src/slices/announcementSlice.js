import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const getActiveAnnouncement = createAsyncThunk(
  'announcements/getActive',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get('/api/announcements/active');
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

export const listAnnouncements = createAsyncThunk(
  'announcements/list',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.get('/api/announcements', config);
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

export const createAnnouncement = createAsyncThunk(
  'announcements/create',
  async (announcementData, { getState, rejectWithValue }) => {
    try {
      const { auth: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.post('/api/announcements', announcementData, config);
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

export const updateAnnouncement = createAsyncThunk(
  'announcements/update',
  async ({ id, ...updateData }, { getState, rejectWithValue }) => {
    try {
      const { auth: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.put(`/api/announcements/${id}`, updateData, config);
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

export const deleteAnnouncement = createAsyncThunk(
  'announcements/delete',
  async (id, { getState, rejectWithValue }) => {
    try {
      const { auth: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.delete(`/api/announcements/${id}`, config);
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

const announcementSlice = createSlice({
  name: 'announcement',
  initialState: {
    activeAnnouncement: null,
    announcements: [],
    loading: false,
    error: null,
    successCreate: false,
    successDelete: false,
  },
  reducers: {
    resetAnnouncementStatus: (state) => {
      state.successCreate = false;
      state.successDelete = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getActiveAnnouncement.fulfilled, (state, action) => {
        state.activeAnnouncement = action.payload;
      })
      .addCase(listAnnouncements.pending, (state) => { state.loading = true; })
      .addCase(listAnnouncements.fulfilled, (state, action) => {
        state.loading = false;
        state.announcements = action.payload;
      })
      .addCase(listAnnouncements.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAnnouncement.pending, (state) => { state.loading = true; })
      .addCase(createAnnouncement.fulfilled, (state) => {
        state.loading = false;
        state.successCreate = true;
      })
      .addCase(createAnnouncement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateAnnouncement.pending, (state) => { state.loading = true; })
      .addCase(updateAnnouncement.fulfilled, (state) => {
        state.loading = false;
        state.successCreate = true; // reuse this to trigger a refetch
      })
      .addCase(updateAnnouncement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteAnnouncement.pending, (state) => { state.loading = true; })
      .addCase(deleteAnnouncement.fulfilled, (state) => {
        state.loading = false;
        state.successDelete = true;
      })
      .addCase(deleteAnnouncement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { resetAnnouncementStatus } = announcementSlice.actions;
export default announcementSlice.reducer;
