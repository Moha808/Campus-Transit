import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import OfficerDashboard from './pages/OfficerDashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

function AppContent() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const { currentUser, userData, loading } = useAuth();

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const getDashboardPath = (role) => {
    switch (role) {
      case 'admin': return '/admin';
      case 'officer': return '/officer';
      case 'driver': return '/driver';
      case 'student': return '/student';
      default: return '/';
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>;
  }

  const renderPage = () => {
    if (currentPath === '/') return <LandingPage />;
    
    // Auth Routes
    if (currentPath === '/login') {
      if (currentUser && userData) {
        setTimeout(() => navigateTo(getDashboardPath(userData.role)), 0);
        return null;
      }
      return <Login />;
    }
    if (currentPath === '/register') {
      if (currentUser && userData) {
        setTimeout(() => navigateTo(getDashboardPath(userData.role)), 0);
        return null;
      }
      return <Register />;
    }

    // Protected Routes
    if (currentPath.startsWith('/driver')) {
      if (!currentUser) return <Login />;
      if (userData?.role !== 'driver') return <LandingPage />; // Unauthorized
      return <DriverDashboard />;
    }
    
    if (currentPath.startsWith('/admin')) {
      if (!currentUser) return <Login />;
      if (userData?.role !== 'admin') return <LandingPage />; // Unauthorized
      return <AdminDashboard />;
    }

    if (currentPath.startsWith('/student')) {
      if (!currentUser) return <Login />;
      if (userData?.role !== 'student') return <LandingPage />; // Unauthorized
      return <StudentDashboard />;
    }

    if (currentPath.startsWith('/officer')) {
      if (!currentUser) return <Login />;
      if (userData?.role !== 'officer' && userData?.role !== 'admin') return <LandingPage />; // Unauthorized
      return <OfficerDashboard />;
    }
    
    return <LandingPage />; // Default fallback
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-slate-900 transition-colors">
      <Navbar currentPath={currentPath} />
      <main className="flex-grow">
        {renderPage()}
      </main>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
