import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import ThemeProvider from './components/ThemeProvider';
import LoginRegister from './pages/LoginRegister';
import Dashboard from './pages/Dashboard';

import UniMart from './pages/modules/UniMart';
import UniMartStaffDashboard from './pages/modules/unimart/UniMartStaffDashboard';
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

const PRIVILEGED_ROLES = ['staff', 'admin', 'management'];

const isPrivilegedUser = (user) => PRIVILEGED_ROLES.includes(user?.role);

const StandardUserRoute = ({ children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isPrivilegedUser(user)) {
    return <Navigate to="/unimart/staff/dashboard" replace />;
  }

  return children;
};

const PrivilegedDashboardRoute = ({ children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isPrivilegedUser(user)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const HomeRoute = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isPrivilegedUser(user)) {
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
          <Route path="/unimart/staff/dashboard" element={<PrivilegedDashboardRoute><UniMartStaffDashboard /></PrivilegedDashboardRoute>} />
          <Route path="/unimart/*" element={<StandardUserRoute><UniMart /></StandardUserRoute>} />

          <Route path="/marketplace" element={<StandardUserRoute><ListingsPage /></StandardUserRoute>} />
          <Route path="/marketplace/create" element={<StandardUserRoute><CreateListingPage /></StandardUserRoute>} />
          <Route path="/marketplace/item/:id" element={<StandardUserRoute><ItemDetailPage /></StandardUserRoute>} />
          <Route path="/marketplace/my-listings" element={<StandardUserRoute><MyListingsPage /></StandardUserRoute>} />
          <Route path="/marketplace/edit/:id" element={<StandardUserRoute><EditListingPage /></StandardUserRoute>} />

          {/* Dev preview routes (restricted to standard users) */}
          <Route path="/dev/marketplace" element={<StandardUserRoute><ListingsPage /></StandardUserRoute>} />
          <Route path="/dev/marketplace/create" element={<StandardUserRoute><CreateListingPage /></StandardUserRoute>} />
          <Route path="/dev/marketplace/item/:id" element={<StandardUserRoute><ItemDetailPage /></StandardUserRoute>} />
          <Route path="/dev/marketplace/my-listings" element={<StandardUserRoute><MyListingsPage /></StandardUserRoute>} />
          <Route path="/dev/marketplace/edit/:id" element={<StandardUserRoute><EditListingPage /></StandardUserRoute>} />

          
          <Route path="/synergy" element={<StandardUserRoute><Synergy /></StandardUserRoute>} />
          <Route path="/soulsync" element={<StandardUserRoute><SoulSyncHomePage /></StandardUserRoute>} />
          <Route path="/soulsync/discover" element={<StandardUserRoute><SwipeFeedPage /></StandardUserRoute>} />
          <Route path="/soulsync/connections" element={<StandardUserRoute><ConnectionListPage /></StandardUserRoute>} />
          <Route path="/soulsync/profile/view/:id" element={<StandardUserRoute><SoulSyncProfilePage /></StandardUserRoute>} />
          <Route path="/soulsync/chat" element={<StandardUserRoute><ChatPage /></StandardUserRoute>} />
          <Route path="/soulsync/chat/:conversationId" element={<StandardUserRoute><ChatPage /></StandardUserRoute>} />
          <Route path="/soulsync/profile" element={<StandardUserRoute><ProfileEditPage /></StandardUserRoute>} />
          <Route path="/soulsync/music" element={<StandardUserRoute><SoulSyncMusicPage /></StandardUserRoute>} />
          <Route path="/soulsync/nexia" element={<StandardUserRoute><NexiaPage /></StandardUserRoute>} />

        </Routes>
      </main>
    </ThemeProvider>
  );
}

export default App;
