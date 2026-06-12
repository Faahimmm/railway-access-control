import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/layout/ProtectedRoute'

import Login        from './pages/Login'
import Enrollment   from './pages/Enrollment'
import Dashboard    from './pages/Dashboard'
import AuditLogs    from './pages/AuditLogs'
import AccessControl from './pages/AccessControl'
import AdminPanel   from './pages/AdminPanel'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login"  element={<Login />} />
          <Route path="/enroll" element={<Enrollment />} />

          {/* Protected routes */}
          <Route path="/" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/audit" element={
            <ProtectedRoute><AuditLogs /></ProtectedRoute>
          } />
          <Route path="/access" element={
            <ProtectedRoute><AccessControl /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
