import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/useAuthStore.js';
import { useAuthUser } from './api/queries.js';
import { useThemeStore } from './store/useThemeStore.js';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Settings from './pages/Settings.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// ---------- Protected Route Component ----------
function ProtectedRoute({ children }) {
  const { isAuthenticated, token } = useAuthStore();
  
  if (!isAuthenticated || !token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// ---------- App Setup Controller ----------
function AppContent() {
  const { token, setAuth, logout } = useAuthStore();
  const { theme } = useThemeStore();
  
  // Apply theme to <html> element so all CSS vars cascade
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  
  // Try to load user profile on mount if token exists
  const { data: userProfile, isError } = useAuthUser(!!token);

  useEffect(() => {
    if (userProfile) {
      setAuth(userProfile, token);
    }
  }, [userProfile, token, setAuth]);

  useEffect(() => {
    if (isError) {
      logout(); // Token expired or invalid
    }
  }, [isError, logout]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/settings" 
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
