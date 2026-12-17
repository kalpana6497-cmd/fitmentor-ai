import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { Dashboard } from './pages/Dashboard';
import { WorkoutGeneratorPage } from './pages/WorkoutGeneratorPage';
import { ExerciseFormPage } from './pages/ExerciseFormPage';
import { FoodRecognitionPage } from './pages/FoodRecognitionPage';
import { BudgetDietPage } from './pages/BudgetDietPage';
import { MessAssistantPage } from './pages/MessAssistantPage';
import { AICoachPage } from './pages/AICoachPage';
import { ProgressPage } from './pages/ProgressPage';
import { SupplementGuidePage } from './pages/SupplementGuidePage';
import { AdminDashboard } from './pages/AdminDashboard';

// Protected Route Guard for Normal Users
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Loading FitMentor AI...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Protected Admin Route Guard
const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-rose-500/20 border-t-rose-500 animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Verifying Admin Privileges...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Layout Wrapper for Authenticated App Views
const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Navbar />
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-8">
        <Sidebar />
        <main className="flex-1 min-w-0 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

export function App() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/" 
          element={
            <>
              <Navbar />
              <LandingPage />
            </>
          } 
        />
        <Route 
          path="/login" 
          element={
            isAuthenticated ? (
              user?.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />
            ) : (
              <>
                <Navbar />
                <LoginPage />
              </>
            )
          } 
        />
        <Route 
          path="/register" 
          element={
            isAuthenticated ? (
              user?.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/profile" replace />
            ) : (
              <>
                <Navbar />
                <RegisterPage />
              </>
            )
          } 
        />

        {/* User Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><AppLayout><ProfilePage /></AppLayout></ProtectedRoute>} />
        <Route path="/workout" element={<ProtectedRoute><AppLayout><WorkoutGeneratorPage /></AppLayout></ProtectedRoute>} />
        <Route path="/form-check" element={<ProtectedRoute><AppLayout><ExerciseFormPage /></AppLayout></ProtectedRoute>} />
        <Route path="/food-scan" element={<ProtectedRoute><AppLayout><FoodRecognitionPage /></AppLayout></ProtectedRoute>} />
        <Route path="/diet-planner" element={<ProtectedRoute><AppLayout><BudgetDietPage /></AppLayout></ProtectedRoute>} />
        <Route path="/mess-assistant" element={<ProtectedRoute><AppLayout><MessAssistantPage /></AppLayout></ProtectedRoute>} />
        <Route path="/coach" element={<ProtectedRoute><AppLayout><AICoachPage /></AppLayout></ProtectedRoute>} />
        <Route path="/progress" element={<ProtectedRoute><AppLayout><ProgressPage /></AppLayout></ProtectedRoute>} />
        <Route path="/supplements" element={<ProtectedRoute><AppLayout><SupplementGuidePage /></AppLayout></ProtectedRoute>} />

        {/* Admin Protected Routes */}
        <Route path="/admin" element={<AdminRoute><AppLayout><AdminDashboard /></AppLayout></AdminRoute>} />

        {/* Fallback Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
