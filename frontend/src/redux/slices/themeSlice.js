import { createSlice } from '@reduxjs/toolkit';

const themeSlice = createSlice({
    name: 'theme',
    initialState: {
        mode: 'soulsync',
        primaryColor: '#4A342C'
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
