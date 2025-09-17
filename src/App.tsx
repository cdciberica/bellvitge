import React, { useState, useEffect } from 'react';
import LoginForm from './components/auth/LoginForm';
import DashboardLayout from './components/dashboard/DashboardLayout';
import UserDashboard from './components/dashboard/UserDashboard';
import ControllerDashboard from './components/dashboard/ControllerDashboard';
import TherapistDashboard from './components/dashboard/TherapistDashboard';
import AdminDashboard from './components/dashboard/AdminDashboard';
import { AuthService } from './services/authClient';
import { testConnection } from './config/databaseClient';
import { AuthUser } from './types/database';

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [dbConnected, setDbConnected] = useState(false);

  useEffect(() => {
    // Check for existing session and test DB connection
    const initializeApp = async () => {
      try {
        // Test database connection
        const connected = await testConnection();
        setDbConnected(connected);

        // Check for stored auth token
        const token = localStorage.getItem('authToken');
        if (token) {
          const payload = AuthService.verifyToken(token);
          if (payload) {
            // Reconstruct user object from token
            setUser({
              id: payload.userId,
              email: payload.email,
              name: payload.email.split('@')[0], // Temporary until we fetch full user data
              surname: '',
              role: payload.role as any,
              controller_id: payload.controller_id,
              signoff_code: payload.signoff_code
            });
          }
        }
      } catch (error) {
        console.error('App initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  const handleLogin = async (email: string, password: string, role: string) => {
    setLoginLoading(true);
    setLoginError('');

    try {
      const result = await AuthService.login(email, password, role);
      if (result) {
        localStorage.setItem('authToken', result.token);
        setUser(result.user);
      } else {
        setLoginError('Invalid credentials or role. Please try again.');
      }
    } catch (error) {
      setLoginError('Login failed. Please check your connection and try again.');
      console.error('Login error:', error);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
    setCurrentView('dashboard');
  };

  const renderContent = () => {
    if (!user) return null;

    switch (currentView) {
      case 'dashboard':
        switch (user.role) {
          case 'admin':
            return <AdminDashboard user={user} />;
          case 'therapist':
            return <TherapistDashboard user={user} />;
          case 'controller':
            return <ControllerDashboard user={user} />;
          case 'user':
            return <UserDashboard user={user} />;
          default:
            return <UserDashboard user={user} />;
        }
      
      case 'expenses':
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Expenses View</h2>
            <p className="text-gray-600">Detailed expense management will be implemented here.</p>
          </div>
        );

      case 'history':
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">History View</h2>
            <p className="text-gray-600">Historical data and reports will be displayed here.</p>
          </div>
        );

      case 'users':
      case 'controllers':
      case 'therapists':
      case 'sheets':
      case 'reports':
      case 'settings':
      case 'patients':
      case 'signoff':
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 capitalize">
              {currentView} Management
            </h2>
            <p className="text-gray-600">This feature will be implemented in the next phase.</p>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Feature Coming Soon</h2>
            <p className="text-gray-600">This feature is being developed.</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-top-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing application...</p>
        </div>
      </div>
    );
  }

  if (!dbConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl p-8 max-w-md text-center">
          <div className="bg-red-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <X className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Database Connection Failed</h1>
          <p className="text-gray-600 mb-4">
            Please check your database configuration in <code className="bg-gray-100 px-2 py-1 rounded">config/database.json</code>
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginForm
        onLogin={handleLogin}
        loading={loginLoading}
        error={loginError}
      />
    );
  }

  return (
    <DashboardLayout
      user={user}
      currentView={currentView}
      onViewChange={setCurrentView}
      onLogout={handleLogout}
    >
      {renderContent()}
    </DashboardLayout>
  );
}

export default App;