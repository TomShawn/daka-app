import React, { useState, useEffect } from 'react';
import { ViewMode, User } from './types';
import { Header } from './components/Header';
import { UserCheckInForm } from './components/UserCheckInForm';
import { AdminDashboard } from './components/AdminDashboard';
import { Login } from './components/Login';
import { getCurrentUser, logout } from './services/authService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewMode>('user');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const storedUser = getCurrentUser();
    if (storedUser) {
      setUser(storedUser);
      // Determine initial view based on role
      if (storedUser.role === 'admin') {
        setCurrentView('admin');
      } else {
        setCurrentView('user');
      }
    }
    setIsLoading(false);
  }, []);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    // Redirect logic
    if (loggedInUser.role === 'admin') {
      setCurrentView('admin');
    } else {
      setCurrentView('user');
    }
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    setCurrentView('user');
  };

  if (isLoading) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>;
  }

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header 
        currentView={currentView} 
        setView={setCurrentView} 
        user={user}
        onLogout={handleLogout}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'user' ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <UserCheckInForm />
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {user.role === 'admin' ? (
              <AdminDashboard />
            ) : (
              <div className="text-center py-20 text-slate-500">
                您没有权限访问管理后台。
              </div>
            )}
          </div>
        )}
      </main>
      
      <footer className="mt-auto py-6 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} SnapCheck 打卡系统. Powered by Gemini API.</p>
      </footer>
    </div>
  );
};

export default App;
