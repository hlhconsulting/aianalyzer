import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { ResponsibleDashboard } from './pages/ResponsibleDashboard';
import { ComplianceAgent } from './pages/ComplianceAgent';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={['RESPONSIBLE', 'ADMIN']}>
                <ResponsibleDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/compliance-agent"
            element={
              <ProtectedRoute roles={['RESPONSIBLE', 'ADMIN']}>
                <ComplianceAgent />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
