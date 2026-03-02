import { createSlice } from '@reduxjs/toolkit';

const themeSlice = createSlice({
    name: 'theme',
    initialState: {
        mode: 'dark',
        primaryColor: '#3b82f6'
    },
    reducers: {
        setTheme: (state, action) => {
            state.mode = action.payload.mode || state.mode;
            state.primaryColor = action.payload.primaryColor || state.primaryColor;
        }
    }
});

export const { setTheme } = themeSlice.actions;
export default themeSlice.reducer;
