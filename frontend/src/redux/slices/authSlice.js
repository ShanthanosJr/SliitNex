import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// BYPASS LOGIN FOR TESTING - Remove this block when done testing
const BYPASS_LOGIN = true;
const ACTIVE_TEST_USER_KEY = 'activeTestUserId';

// Fetch users from database
export const fetchUsers = createAsyncThunk(
    'auth/fetchUsers',
    async (_, { rejectWithValue }) => {
        try {
            const response = await fetch('/api/auth/users');
            if (!response.ok) {
                throw new Error('Failed to fetch users');
            }
            const data = await response.json();
            return data.users;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const mockToken = 'bypass-token-for-testing';
// END BYPASS LOGIN BLOCK

const getBypassUser = (users) => {
    const savedUserId = localStorage.getItem(ACTIVE_TEST_USER_KEY);
    return users.find((user) => user._id === savedUserId) || users[0];
};

const syncBypassStorage = (user) => {
    localStorage.setItem(ACTIVE_TEST_USER_KEY, user._id);
    localStorage.setItem('userInfo', JSON.stringify(user));
    localStorage.setItem('userToken', mockToken);
};

const userFromStorage = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;
const tokenFromStorage = localStorage.getItem('userToken') ? localStorage.getItem('userToken') : null;

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        users: [],
        user: userFromStorage || null,
        token: tokenFromStorage || null,
        isAuthenticated: !!(userFromStorage && tokenFromStorage),
        loading: false,
        error: null
    },
    reducers: {
        setCredentials: (state, action) => {
            const { user, token } = action.payload;
            state.user = user;
            state.token = token;
            state.isAuthenticated = true;
            if (user) localStorage.setItem('userInfo', JSON.stringify(user));
            if (token) {
                localStorage.setItem('userToken', token);
                localStorage.setItem('token', token);
            }
        },
        switchUser: (state, action) => {
            if (!BYPASS_LOGIN) return;

            const selectedUser = state.users.find((user) => user._id === action.payload);
            if (!selectedUser) return;

            state.user = selectedUser;
            state.token = mockToken;
            state.isAuthenticated = true;
            syncBypassStorage(selectedUser);
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            localStorage.removeItem('userInfo');
            localStorage.removeItem('userToken');
            localStorage.removeItem('token');
            localStorage.removeItem(ACTIVE_TEST_USER_KEY);
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchUsers.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUsers.fulfilled, (state, action) => {
                state.loading = false;
                state.users = action.payload;

                // If we already have an authenticated user (normal login) then keep it.
                if (state.isAuthenticated && state.user && state.token) {
                    return;
                }

                // For bypass testing, only apply a fallback if no stored user exists yet.
                if (BYPASS_LOGIN && state.users.length > 0) {
                    const bypassUser = getBypassUser(state.users);
                    if (!state.user) {
                        state.user = bypassUser;
                        state.token = mockToken;
                        state.isAuthenticated = true;
                        syncBypassStorage(bypassUser);
                    }
                }
            })
            .addCase(fetchUsers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { setCredentials, switchUser, logout } = authSlice.actions;
export default authSlice.reducer;
