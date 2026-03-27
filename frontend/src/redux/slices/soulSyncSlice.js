import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Async thunk to fetch matches for the feed
export const fetchMatches = createAsyncThunk(
    'soulSync/fetchMatches',
    async (limit, { getState, rejectWithValue }) => {
        try {
            const { token } = getState().auth;
            const { filters } = getState().soulSync;
            
            // Build query string from filters
            const params = new URLSearchParams();
            if (limit) params.append('limit', limit);
            if (filters.searchQuery) params.append('name', filters.searchQuery);
            if (filters.year.length > 0) params.append('year', filters.year.join(','));
            if (filters.semester) params.append('semester', filters.semester);
            if (filters.relationshipGoals && filters.relationshipGoals !== 'any') params.append('relationshipGoals', filters.relationshipGoals);
            if (filters.minTrustScore > 0) params.append('minTrustScore', filters.minTrustScore);
            if (filters.interests.length > 0) params.append('interests', filters.interests.join(','));
            if (filters.vibeTags.length > 0) params.append('vibeTags', filters.vibeTags.join(','));
            
            const response = await fetch(`/api/soulsync/matches?${params.toString()}`, {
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
            const { filters } = getState().soulSync;
            
            // Build query string from filters
            const params = new URLSearchParams();
            if (filters.searchQuery) params.append('name', filters.searchQuery);
            if (filters.interests.length > 0) params.append('interests', filters.interests.join(','));
            if (filters.hobbies && filters.hobbies.length > 0) params.append('hobbies', filters.hobbies.join(','));
            if (filters.vibeTags.length > 0) params.append('vibeTags', filters.vibeTags.join(','));
            if (filters.relationshipGoals && filters.relationshipGoals !== 'any') params.append('relationshipGoals', filters.relationshipGoals);
            
            const response = await fetch(`/api/soulsync/connections?${params.toString()}`, {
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
    connections: { accepted: [], pending: [], saved: [], groups: [], communities: [] },
    loadingFeed: false,
    loadingConnections: false,
    error: null,
    needsRefresh: true, // Start with true to fetch on first load
    filters: {
        year: [],
        semester: '',
        relationshipGoals: 'any',
        minTrustScore: 0,
        verifiedOnly: false,
        interests: [],
        vibeTags: [],
        onlineRecently: false,
        searchQuery: ''
    }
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
        updateFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
            state.needsRefresh = true; // Trigger refresh when filters change
        },
        clearFilters: (state) => {
            state.filters = initialState.filters;
            state.needsRefresh = true;
        },
        resetSoulSyncState: () => initialState,
        clearFeed: (state) => {
            state.feed = [];
            state.needsRefresh = true;
        }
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
                state.needsRefresh = false; // Reset refresh flag when successfully fetched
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
    updateFilters,
    clearFilters,
    resetSoulSyncState
} = soulSyncSlice.actions;

export default soulSyncSlice.reducer;
