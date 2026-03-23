/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import ErrorBoundary from './components/ErrorBoundary';
import { seedDatabase } from './services/seed';

// Lazy load pages
const Home = React.lazy(() => import('./pages/Home'));
const Shop = React.lazy(() => import('./pages/Shop'));
const Journal = React.lazy(() => import('./pages/Journal'));
const Ask = React.lazy(() => import('./pages/Ask'));
const AdminDashboard = React.lazy(() => import('./pages/Admin/Dashboard'));
const AdminProducts = React.lazy(() => import('./pages/Admin/Products'));
const AdminPosts = React.lazy(() => import('./pages/Admin/Posts'));
const AdminFeatures = React.lazy(() => import('./pages/Admin/Features'));
const AdminContacts = React.lazy(() => import('./pages/Admin/Contacts'));
const AdminSettings = React.lazy(() => import('./pages/Admin/Settings'));

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center">Loading...</div>;
  if (!user || !isAdmin) return <Navigate to="/" />;
  
  return <>{children}</>;
};

const AppContent = () => {
  const { settings } = useSettings();
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    if (user && isAdmin) {
      seedDatabase();
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (settings.seoTitle) {
      document.title = settings.seoTitle;
    }
  }, [settings.seoTitle]);

  return (
    <React.Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center">Loading...</div>}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/ask" element={<Ask />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute><AdminProducts /></ProtectedRoute>} />
        <Route path="/admin/posts" element={<ProtectedRoute><AdminPosts /></ProtectedRoute>} />
        <Route path="/admin/features" element={<ProtectedRoute><AdminFeatures /></ProtectedRoute>} />
        <Route path="/admin/contacts" element={<ProtectedRoute><AdminContacts /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute><AdminSettings /></ProtectedRoute>} />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </React.Suspense>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SettingsProvider>
          <Router>
            <AppContent />
          </Router>
        </SettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
