import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import './App.css';

// Lazy load pages
const Login = lazy(() => import('./pages/auth/Login'));
const Signup = lazy(() => import('./pages/auth/Signup'));
const Dashboard = lazy(() => import('./pages/user/Dashboard'));
const WeightTracker = lazy(() => import('./pages/user/WeightTracker'));
const ExerciseTracker = lazy(() => import('./pages/user/ExerciseTracker'));
const WaterIntake = lazy(() => import('./pages/user/WaterIntake'));
const MealPlan = lazy(() => import('./pages/user/MealPlan'));
const Consultation = lazy(() => import('./pages/user/Consultation'));
const Recommendations = lazy(() => import('./pages/user/Recommendations'));
const Settings = lazy(() => import('./pages/user/Settings'));

function LoadingFallback() {
  return (
    <div style={{ 
      display: 'flex', 
      height: '100vh', 
      alignItems: 'center', 
      justifyContent: 'center', 
      background: 'var(--bg-primary)', 
      color: 'var(--text-primary)',
      flexDirection: 'column',
      gap: '20px'
    }}>
      <div className="loader"></div>
      <p style={{ fontSize: '1.2rem', fontWeight: 600, letterSpacing: '0.05em' }}>Loading HealthTrack...</p>
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <LoadingFallback />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(profile?.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        {children}
      </div>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public */}
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup />} />

        {/* User Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/weight" element={<ProtectedRoute><AppLayout><WeightTracker /></AppLayout></ProtectedRoute>} />
        <Route path="/exercise" element={<ProtectedRoute><AppLayout><ExerciseTracker /></AppLayout></ProtectedRoute>} />
        <Route path="/water" element={<ProtectedRoute><AppLayout><WaterIntake /></AppLayout></ProtectedRoute>} />
        <Route path="/meals" element={<ProtectedRoute><AppLayout><MealPlan /></AppLayout></ProtectedRoute>} />
        <Route path="/consultation" element={<ProtectedRoute><AppLayout><Consultation /></AppLayout></ProtectedRoute>} />
        <Route path="/recommendations" element={<ProtectedRoute><AppLayout><Recommendations /></AppLayout></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><AppLayout><Settings /></AppLayout></ProtectedRoute>} />

        {/* Default */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}
