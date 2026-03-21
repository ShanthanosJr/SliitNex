import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Async thunk to fetch matches for the feed
export const fetchMatches = createAsyncThunk(
    'soulSync/fetchMatches',
    async (limit, { getState, rejectWithValue }) => {
        try {
            const { token } = getState().auth;
            const response = await fetch(`/api/soulsync/matches?limit=${limit || 10}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            if (!data.success) throw new Error(data.message);
            return data.matches || [];
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// Async thunk to fetch all connections
export const fetchConnections = createAsyncThunk(
    'soulSync/fetchConnections',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { token } = getState().auth;
            const response = await fetch('/api/soulsync/connections', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            if (!data.success) throw new Error(data.message);
            return data.connections; // { accepted: [], pending: [], saved: [] }
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    feed: [],
    connections: { accepted: [], pending: [], saved: [] },
    loadingFeed: false,
    loadingConnections: false,
    error: null,
    needsRefresh: true // Start with true to fetch on first load
};

const soulSyncSlice = createSlice({
    name: 'soulSync',
    initialState,
    reducers: {
        removeProfileFromFeed: (state, action) => {
            state.feed = state.feed.filter(match => match.profile._id !== action.payload);
        },
        addProfileToFeed: (state, action) => {
            // Add back to the beginning of the feed if not already present
            const exists = state.feed.some(match => match.profile._id === action.payload._id);
            if (!exists) {
                state.feed.unshift(action.payload);
            }
        },
        triggerRefresh: (state) => {
            state.needsRefresh = true;
        },
        clearRefreshFlag: (state) => {
            state.needsRefresh = false;
        },
        resetSoulSyncState: () => initialState
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchMatches.pending, (state) => {
                state.loadingFeed = true;
                state.error = null;
            })
            .addCase(fetchMatches.fulfilled, (state, action) => {
                state.loadingFeed = false;
                state.feed = action.payload;
            })
            .addCase(fetchMatches.rejected, (state, action) => {
                state.loadingFeed = false;
                state.error = action.payload;
            })
            .addCase(fetchConnections.pending, (state) => {
                state.loadingConnections = true;
            })
            .addCase(fetchConnections.fulfilled, (state, action) => {
                state.loadingConnections = false;
                state.connections = action.payload;
                state.needsRefresh = false; // Reset refresh flag when successfully fetched
            })
            .addCase(fetchConnections.rejected, (state, action) => {
                state.loadingConnections = false;
                state.error = action.payload;
            });
    }
});

export const { 
    removeProfileFromFeed, 
    addProfileToFeed,
    triggerRefresh,
    clearRefreshFlag,
    resetSoulSyncState 
} = soulSyncSlice.actions;

export default soulSyncSlice.reducer;
