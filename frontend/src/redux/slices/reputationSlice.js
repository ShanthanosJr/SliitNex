import { createSlice } from '@reduxjs/toolkit';

const reputationSlice = createSlice({
    name: 'reputation',
    initialState: {
        score: 100,
        history: []
    },
    reducers: {
        setReputation: (state, action) => {
            state.score = action.payload.score;
            if (action.payload.history) state.history = action.payload.history;
        },
        updateScore: (state, action) => {
            state.score += action.payload;
        }
    }
});

export const { setReputation, updateScore } = reputationSlice.actions;
export default reputationSlice.reducer;
