import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import themeReducer from './slices/themeSlice';
import notificationReducer from './slices/notificationSlice';
import reputationReducer from './slices/reputationSlice';
import soulSyncReducer from './slices/soulSyncSlice';
import soulSyncFeedReducer from './slices/soulSyncFeedSlice';
import uniMartReducer from './slices/uniMartSlice';
import marketplaceReducer from './slices/marketplaceSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        theme: themeReducer,
        notifications: notificationReducer,
        reputation: reputationReducer,
        soulSync: soulSyncReducer,
        uniMart: uniMartReducer,
        marketplace: marketplaceReducer,
        soulSyncFeed: soulSyncFeedReducer,
        uniMart: uniMartReducer
    }
});

export default store;
