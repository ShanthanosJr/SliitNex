import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUsers } from './redux/slices/authSlice';
import Navbar from './components/Navbar';
import ThemeProvider from './components/ThemeProvider';
import LoginRegister from './pages/LoginRegister';
import Dashboard from './pages/Dashboard';

import UniMart from './pages/modules/UniMart';
import Marketplace from './pages/modules/Marketplace';
import Synergy from './pages/modules/Synergy';
import SoulSyncHomePage from './pages/soulsync/SoulSyncHomePage';
import SwipeFeedPage from './pages/soulsync/SwipeFeedPage';
import ConnectionListPage from './pages/soulsync/ConnectionListPage';
import SoulSyncProfilePage from './pages/soulsync/SoulSyncProfilePage';
import ChatPage from './pages/soulsync/ChatPage';
import ProfileEditPage from './pages/soulsync/ProfileEditPage';
import SoulSyncMusicPage from './pages/soulsync/SoulSyncMusicPage';
import NexiaPage from './pages/soulsync/NexiaPage';

import ProjectDetails from './pages/modules/ProjectDetails';
import BountyDetails from './pages/modules/synergy/BountyDetails';
import FindCollaborators from './pages/modules/synergy/FindCollaborators';
import PostBounty from './pages/modules/synergy/PostBounty';
import MyProjects from './pages/modules/synergy/MyProjects';
import ContractsHistory from './pages/modules/synergy/ContractsHistory';


const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  const location = useLocation();
  const dispatch = useDispatch();
  const isFullWidthTheme = location.pathname.startsWith('/soulsync') || location.pathname.startsWith('/unimart') || location.pathname === '/' || location.pathname === '/login';

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  return (
    <ThemeProvider>
      <Navbar />
      <main className={isFullWidthTheme ? "w-full" : "container mx-auto px-4 py-8"}>
        <Routes>
          <Route path="/login" element={<LoginRegister />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/unimart/*" element={<ProtectedRoute><UniMart /></ProtectedRoute>} />
          <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
          <Route path="/synergy" element={<ProtectedRoute><Synergy /></ProtectedRoute>} />
          <Route path="/synergy/project/:id" element={<ProtectedRoute><ProjectDetails /></ProtectedRoute>} />
          <Route path="/synergy/bounty/:id" element={<ProtectedRoute><BountyDetails /></ProtectedRoute>} />
          <Route path="/synergy/collaborators" element={<ProtectedRoute><FindCollaborators /></ProtectedRoute>} />
          <Route path="/synergy/bounties" element={<ProtectedRoute><PostBounty /></ProtectedRoute>} />
          <Route path="/synergy/my-projects" element={<ProtectedRoute><MyProjects /></ProtectedRoute>} />
          <Route path="/synergy/history" element={<ProtectedRoute><ContractsHistory /></ProtectedRoute>} />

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
