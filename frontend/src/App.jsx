import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import ThemeProvider from './components/ThemeProvider';
import LoginRegister from './pages/LoginRegister';
import Dashboard from './pages/Dashboard';

import UniMart from './pages/modules/UniMart';
import Marketplace from './pages/modules/Marketplace';
import Synergy from './pages/modules/Synergy';
import SoulSyncHomePage from './pages/soulsync/SoulSyncHomePage';
import MatchesPage from './pages/soulsync/MatchesPage';
import ChatPage from './pages/soulsync/ChatPage';
import ProfileEditPage from './pages/soulsync/ProfileEditPage';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <ThemeProvider>
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/login" element={<LoginRegister />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/unimart" element={<ProtectedRoute><UniMart /></ProtectedRoute>} />
          <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
          <Route path="/synergy" element={<ProtectedRoute><Synergy /></ProtectedRoute>} />

          <Route path="/soulsync" element={<ProtectedRoute><SoulSyncHomePage /></ProtectedRoute>} />
          <Route path="/soulsync/matches" element={<ProtectedRoute><MatchesPage /></ProtectedRoute>} />
          <Route path="/soulsync/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/soulsync/chat/:conversationId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/soulsync/profile" element={<ProtectedRoute><ProfileEditPage /></ProtectedRoute>} />
        </Routes>
      </main>
    </ThemeProvider>
  );
}

export default App;
