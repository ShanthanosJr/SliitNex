import { createSlice } from '@reduxjs/toolkit';

const userFromStorage = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;
const tokenFromStorage = localStorage.getItem('userToken') ? localStorage.getItem('userToken') : null;

const authSlice = createSlice({
    name: 'auth',
    initialState: {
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
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            localStorage.removeItem('userInfo');
            localStorage.removeItem('userToken');
            localStorage.removeItem('token');
        }
    }
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
