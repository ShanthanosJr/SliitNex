import { createSlice } from '@reduxjs/toolkit';

// BYPASS LOGIN FOR TESTING - Remove this block when done testing
const BYPASS_LOGIN = true;
const ACTIVE_TEST_USER_KEY = 'activeTestUserId';
export const TEST_USERS = [
    {
        _id: '64f7b2d9e1a1b1a1a1a1a1a1',
        firstName: 'New',
        lastName: 'User',
        name: 'New User',
        email: 'new.user@sliit.lk',
        studentId: 'IT22445566',
        department: 'IT',
        year: 3,
        avatar: null,
        interests: ['ai', 'ui', 'sports'],
        skills: ['TypeScript', 'React', 'Express'],
        soulSyncProfile: {
            bio: 'New user for testing flows across modules.',
            lookingFor: 'friends',
            isVisible: true
        }
    },
    {
        _id: '64f7b2d9e1a1b1a1a1a1a1a2',
        firstName: 'Nadee',
        lastName: 'Perera',
        name: 'Nadee Perera',
        email: 'nadee@sliit.lk',
        studentId: 'IT21334455',
        department: 'SE',
        year: 4,
        avatar: null,
        interests: ['design', 'ui', 'travel'],
        skills: ['Figma', 'React', 'Tailwind'],
        soulSyncProfile: {
            bio: 'Designer and frontend dev.',
            lookingFor: 'friends',
            isVisible: true
        }
    },
    {
        _id: '64f7b2d9e1a1b1a1a1a1a1a3',
        firstName: 'Kavin',
        lastName: 'Dias',
        name: 'Kavin Dias',
        email: 'kavin@sliit.lk',
        studentId: 'IT20998877',
        department: 'CS',
        year: 2,
        avatar: null,
        interests: ['ai', 'football', 'music'],
        skills: ['Python', 'Node.js', 'MongoDB'],
        soulSyncProfile: {
            bio: 'Backend-focused student builder.',
            lookingFor: 'collaboration',
            isVisible: true
        }
    }
];
const mockToken = 'bypass-token-for-testing';
// END BYPASS LOGIN BLOCK

const getBypassUser = () => {
    const savedUserId = localStorage.getItem(ACTIVE_TEST_USER_KEY);
    return TEST_USERS.find((user) => user._id === savedUserId) || TEST_USERS[0];
};

const syncBypassStorage = (user) => {
    localStorage.setItem(ACTIVE_TEST_USER_KEY, user._id);
    localStorage.setItem('userInfo', JSON.stringify(user));
    localStorage.setItem('userToken', mockToken);
};

const userFromStorage = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;
const tokenFromStorage = localStorage.getItem('userToken') ? localStorage.getItem('userToken') : null;
const bypassUser = TEST_USERS[1] || getBypassUser();

if (BYPASS_LOGIN) {
    syncBypassStorage(bypassUser);
}

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: BYPASS_LOGIN ? bypassUser : userFromStorage,
        token: BYPASS_LOGIN ? mockToken : tokenFromStorage,
        isAuthenticated: BYPASS_LOGIN ? true : !!tokenFromStorage,
        loading: false
    },
    reducers: {
        setCredentials: (state, action) => {
            const { user, token } = action.payload;
            state.user = user;
            state.token = token;
            state.isAuthenticated = true;
        },
        switchTestUser: (state, action) => {
            if (!BYPASS_LOGIN) return;

            const selectedUser = TEST_USERS.find((user) => user._id === action.payload);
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
        }
    }
});

export const { setCredentials, switchTestUser, logout } = authSlice.actions;
export default authSlice.reducer;
