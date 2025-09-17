import React, { useState } from 'react';
import { 
  Menu, 
  X, 
  LogOut, 
  Calendar, 
  CreditCard, 
  Users, 
  Settings, 
  FileText,
  Home,
  Shield,
  UserCheck
} from 'lucide-react';
import { AuthUser } from '../../types/database';

interface DashboardLayoutProps {
  user: AuthUser;
  children: React.ReactNode;
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  user,
  children,
  currentView,
  onViewChange,
  onLogout
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getNavigationItems = () => {
    const baseItems = [
      { id: 'dashboard', label: 'Dashboard', icon: Home }
    ];

    switch (user.role) {
      case 'admin':
        return [
          ...baseItems,
          { id: 'users', label: 'Users', icon: Users },
          { id: 'controllers', label: 'Controllers', icon: UserCheck },
          { id: 'therapists', label: 'Therapists', icon: Shield },
          { id: 'sheets', label: 'Weekly Sheets', icon: Calendar },
          { id: 'reports', label: 'Reports', icon: FileText },
          { id: 'settings', label: 'Settings', icon: Settings }
        ];

      case 'therapist':
        return [
          ...baseItems,
          { id: 'patients', label: 'My Patients', icon: Users },
          { id: 'reports', label: 'Reports', icon: FileText }
        ];

      case 'controller':
        return [
          ...baseItems,
          { id: 'sheets', label: 'Weekly Sheets', icon: Calendar },
          { id: 'expenses', label: 'Expenses', icon: CreditCard },
          { id: 'signoff', label: 'Daily Signoff', icon: UserCheck }
        ];

      case 'user':
        return [
          ...baseItems,
          { id: 'expenses', label: 'My Expenses', icon: CreditCard },
          { id: 'history', label: 'History', icon: FileText }
        ];

      default:
        return baseItems;
    }
  };

  const navigationItems = getNavigationItems();

  const getRoleColor = () => {
    switch (user.role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'therapist': return 'bg-green-100 text-green-800';
      case 'controller': return 'bg-blue-100 text-blue-800';
      case 'user': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-6 border-b">
          <h1 className="text-xl font-bold text-gray-800">Expense Control</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 hover:bg-gray-100 rounded"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 border-b">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">
                {user.name.charAt(0)}{user.surname.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.name} {user.surname}
              </p>
              <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full capitalize ${getRoleColor()}`}>
                {user.role}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onViewChange(item.id);
                  setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 text-left rounded-lg transition-colors
                  ${currentView === item.id
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }
                `}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white shadow-sm border-b h-16 flex items-center px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Menu size={20} />
          </button>
          
          <div className="lg:ml-0 ml-4">
            <h2 className="text-lg font-semibold text-gray-800 capitalize">
              {currentView.replace(/([A-Z])/g, ' $1').trim()}
            </h2>
          </div>

          <div className="ml-auto flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Current Date</p>
              <p className="text-sm font-medium text-gray-900">
                {new Date().toLocaleDateString('en-GB', { 
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto bg-gray-50">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;