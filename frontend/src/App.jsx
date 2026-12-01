import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import CounsellorDashboard from './pages/CounsellorDashboard';
import Leaderboard from './pages/Leaderboard';
import { AnimatePresence } from 'framer-motion';

const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (allowedRole && user?.role !== allowedRole) return <Navigate to="/" replace />;
  return children;
};

const DashboardRouter = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    return user.role === 'Student' ? <StudentDashboard /> : <CounsellorDashboard />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen text-white pb-12 font-body selection:bg-[var(--color-primary)] selection:text-white relative z-0">
          <Navbar />
          <div className="container mx-auto px-4 pt-24 pb-8 overflow-hidden">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<ProtectedRoute><DashboardRouter /></ProtectedRoute>} />
                <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
              </Routes>
            </AnimatePresence>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
