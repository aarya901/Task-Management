import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { TaskProvider } from './context/TaskContext'
import { ToastProvider } from './context/ToastContext'
import Navbar from './components/Navbar'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import TasksPage from './pages/TasksPage'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', flexDirection: 'column', gap: '1rem'
      }}>
        <div style={{
          width: 44, height: 44, background: '#0d1b2a',
          borderRadius: 11, display: 'flex', alignItems: 'center',
          justifyContent: 'center', color: '#22c55e', fontSize: '1.3rem', fontWeight: 900
        }}>✓</div>
        <span className="spinner spinner-dark" style={{ width: 28, height: 28 }} />
      </div>
    )
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function AuthRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  return isAuthenticated ? <Navigate to="/" replace /> : children
}

function AppWithLayout() {
  return (
    <Routes>
      <Route path="/login" element={
        <AuthRoute><LoginPage /></AuthRoute>
      } />
      <Route path="/register" element={
        <AuthRoute><RegisterPage /></AuthRoute>
      } />
      <Route path="/" element={
        <ProtectedRoute>
          <>
            <Navbar />
            <DashboardPage />
          </>
        </ProtectedRoute>
      } />
      <Route path="/tasks" element={
        <ProtectedRoute>
          <TasksPage />
        </ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <TaskProvider>
          <AppWithLayout />
        </TaskProvider>
      </ToastProvider>
    </AuthProvider>
  )
}
