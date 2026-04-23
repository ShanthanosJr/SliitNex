import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import ThemeProvider from './components/ThemeProvider';
import LoginRegister from './pages/LoginRegister';
import Dashboard from './pages/Dashboard';

import UniMart from './pages/modules/UniMart';
import Marketplace from './pages/modules/Marketplace';
import ListingsPage from './pages/modules/ListingsPage';
import ItemDetailPage from './pages/modules/ItemDetailPage';
import CreateListingPage from './pages/modules/CreateListingPage';
import MyListingsPage from './pages/modules/MyListingsPage';
import EditListingPage from './pages/modules/EditListingPage';

import Synergy from './pages/modules/Synergy';
import SoulSyncHomePage from './pages/soulsync/SoulSyncHomePage';
import SwipeFeedPage from './pages/soulsync/SwipeFeedPage';
import ConnectionListPage from './pages/soulsync/ConnectionListPage';
import SoulSyncProfilePage from './pages/soulsync/SoulSyncProfilePage';
import ChatPage from './pages/soulsync/ChatPage';
import ProfileEditPage from './pages/soulsync/ProfileEditPage';
import SoulSyncMusicPage from './pages/soulsync/SoulSyncMusicPage';
import NexiaPage from './pages/soulsync/NexiaPage';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const HomeRoute = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role === 'staff') {
    return <Navigate to="/unimart/staff/dashboard" replace />;
  }

  return <Dashboard />;
};

function App() {
  const location = useLocation();
  const isFullWidthTheme = location.pathname.startsWith('/soulsync') || location.pathname.startsWith('/unimart') || location.pathname === '/' || location.pathname === '/login';

  return (
    <ThemeProvider>
      <Navbar />
      <main className={isFullWidthTheme ? "w-full" : "container mx-auto px-4 py-8"}>
        <Routes>
          <Route path="/login" element={<LoginRegister />} />
          <Route path="/" element={<HomeRoute />} />
          <Route path="/unimart/*" element={<ProtectedRoute><UniMart /></ProtectedRoute>} />

          <Route path="/marketplace" element={<ProtectedRoute><ListingsPage /></ProtectedRoute>} />
          <Route path="/marketplace/create" element={<ProtectedRoute><CreateListingPage /></ProtectedRoute>} />
          <Route path="/marketplace/item/:id" element={<ProtectedRoute><ItemDetailPage /></ProtectedRoute>} />
          <Route path="/marketplace/my-listings" element={<ProtectedRoute><MyListingsPage /></ProtectedRoute>} />
          <Route path="/marketplace/edit/:id" element={<ProtectedRoute><EditListingPage /></ProtectedRoute>} />

          {/* Dev preview routes (no login needed) */}
          <Route path="/dev/marketplace" element={<ListingsPage />} />
          <Route path="/dev/marketplace/create" element={<CreateListingPage />} />
          <Route path="/dev/marketplace/item/:id" element={<ItemDetailPage />} />
          <Route path="/dev/marketplace/my-listings" element={<MyListingsPage />} />
          <Route path="/dev/marketplace/edit/:id" element={<EditListingPage />} />

          
          <Route path="/synergy" element={<ProtectedRoute><Synergy /></ProtectedRoute>} />
          <Route path="/soulsync" element={<ProtectedRoute><SoulSyncHomePage /></ProtectedRoute>} />
          <Route path="/soulsync/discover" element={<ProtectedRoute><SwipeFeedPage /></ProtectedRoute>} />
          <Route path="/soulsync/connections" element={<ProtectedRoute><ConnectionListPage /></ProtectedRoute>} />
          <Route path="/soulsync/profile/view/:id" element={<ProtectedRoute><SoulSyncProfilePage /></ProtectedRoute>} />
          <Route path="/soulsync/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/soulsync/chat/:conversationId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/soulsync/profile" element={<ProtectedRoute><ProfileEditPage /></ProtectedRoute>} />
          <Route path="/soulsync/music" element={<ProtectedRoute><SoulSyncMusicPage /></ProtectedRoute>} />
          <Route path="/soulsync/nexia" element={<ProtectedRoute><NexiaPage /></ProtectedRoute>} />

        </Routes>
      </main>
    </ThemeProvider>
  );
}

export default App;
