/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthProvider';
import { useAuthStore } from './store/authStore';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';

// Pages - Auth
import Splash from './pages/Splash';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import PendingApproval from './pages/auth/PendingApproval';
import Subscription from './pages/auth/Subscription';

// Pages - App
import Dashboard from './pages/app/Dashboard';
import Workout from './pages/app/Workout';
import Evolution from './pages/app/Evolution';
import Diet from './pages/app/Diet';
import Profile from './pages/app/Profile';

// Pages - Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';

// Protected Route Component
const ProtectedRoute = ({ children, requireRole = 'user' }: { children: React.ReactNode, requireRole?: 'user' | 'admin' }) => {
  const { user, appUser, isLoading } = useAuthStore();

  if (isLoading) return <Splash />;
  
  if (!user || !appUser) return <Navigate to="/login" replace />;

  if (requireRole === 'admin' && appUser.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (appUser.role === 'admin') {
    return <>{children}</>;
  }

  // User flow checks
  if (appUser.status === 'pending' || appUser.status === 'rejected') {
    return <Navigate to="/pending-approval" replace />;
  }

  if (appUser.status === 'blocked') {
     // Could be a specific blocked page, but let's reuse pending for now with a different message inside
    return <Navigate to="/pending-approval" replace />;
  }

  // Check subscription
  if (!appUser.subscription || appUser.subscription.status !== 'active') {
    return <Navigate to="/subscription" replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/pending-approval" element={<PendingApproval />} />
            <Route path="/subscription" element={<Subscription />} />
          </Route>

          <Route element={<ProtectedRoute requireRole="user"><MainLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/workout" element={<Workout />} />
            <Route path="/evolution" element={<Evolution />} />
            <Route path="/diet" element={<Diet />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route element={<ProtectedRoute requireRole="admin"><AdminLayout /></ProtectedRoute>}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Route>

        </Routes>
      </Router>
    </AuthProvider>
  );
}
