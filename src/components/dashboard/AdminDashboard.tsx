import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  Shield, 
  Settings, 
  Download, 
  Plus,
  Edit,
  Trash2,
  Eye,
  FileText,
  Calendar,
  TrendingUp
} from 'lucide-react';
import { AuthUser } from '../../types/database';

interface AdminDashboardProps {
  user: AuthUser;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalControllers: 0,
    totalTherapists: 0,
    activeSheets: 0,
    totalExpenses: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for development
  const mockStats = {
    totalUsers: 24,
    totalControllers: 8,
    totalTherapists: 6,
    activeSheets: 18,
    totalExpenses: 2847.50
  };

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setStats(mockStats);
      setLoading(false);
    }, 1000);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const exportData = async (tableName: string) => {
    try {
      // This would call the backend API to export data
      console.log(`Exporting ${tableName} data...`);
      // Simulate download
      const link = document.createElement('a');
      link.href = `data:text/csv;charset=utf-8,Sample CSV data for ${tableName}`;
      link.download = `${tableName}_export_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-top-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-blue-600">{stats.totalUsers}</p>
            </div>
            <div className="bg-blue-100 rounded-full p-3">
              <Users size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Controllers</p>
              <p className="text-2xl font-bold text-green-600">{stats.totalControllers}</p>
            </div>
            <div className="bg-green-100 rounded-full p-3">
              <UserCheck size={24} className="text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Therapists</p>
              <p className="text-2xl font-bold text-purple-600">{stats.totalTherapists}</p>
            </div>
            <div className="bg-purple-100 rounded-full p-3">
              <Shield size={24} className="text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Sheets</p>
              <p className="text-2xl font-bold text-orange-600">{stats.activeSheets}</p>
            </div>
            <div className="bg-orange-100 rounded-full p-3">
              <Calendar size={24} className="text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.totalExpenses)}</p>
            </div>
            <div className="bg-red-100 rounded-full p-3">
              <TrendingUp size={24} className="text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="border-b">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview', icon: FileText },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'controllers', label: 'Controllers', icon: UserCheck },
              { id: 'therapists', label: 'Therapists', icon: Shield },
              { id: 'export', label: 'Data Export', icon: Download }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-800 mb-4">Recent Activity</h4>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-600">New user registered: Sofia Fernandez</span>
                      <span className="text-gray-400">2 hours ago</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-gray-600">Weekly sheet created for Juan Perez</span>
                      <span className="text-gray-400">5 hours ago</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span className="text-gray-600">Controller Ana Garcia signed off Monday</span>
                      <span className="text-gray-400">1 day ago</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-800 mb-4">System Health</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Database Connection</span>
                      <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">Healthy</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Active Sessions</span>
                      <span className="text-sm font-medium text-gray-800">12</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Last Backup</span>
                      <span className="text-sm font-medium text-gray-800">2 hours ago</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-800 mb-4">Data Export</h4>
                <p className="text-gray-600 mb-6">
                  Export complete database tables as CSV files for backup and analysis.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { table: 'users', label: 'Users', icon: Users, description: 'All user accounts and details' },
                  { table: 'controllers', label: 'Controllers', icon: UserCheck, description: 'Controller accounts and signoff codes' },
                  { table: 'therapists', label: 'Therapists', icon: Shield, description: 'Therapist accounts and assignments' },
                  { table: 'weekly_sheets', label: 'Weekly Sheets', icon: Calendar, description: 'All weekly tracking sheets' },
                  { table: 'charges', label: 'Charges', icon: FileText, description: 'All expense records' },
                  { table: 'charge_logs', label: 'Audit Logs', icon: Eye, description: 'Complete audit trail' }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.table} className="bg-gray-50 rounded-lg p-4 border">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="bg-blue-100 rounded-full p-2">
                          <Icon size={16} className="text-blue-600" />
                        </div>
                        <h5 className="font-medium text-gray-800">{item.label}</h5>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">{item.description}</p>
                      <button
                        onClick={() => exportData(item.table)}
                        className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Download size={16} />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(activeTab === 'users' || activeTab === 'controllers' || activeTab === 'therapists') && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-gray-800 capitalize">{activeTab} Management</h4>
                <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <Plus size={16} />
                  <span>Add {activeTab.slice(0, -1)}</span>
                </button>
              </div>

              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <FileText size={48} className="mx-auto mb-4 text-gray-300" />
                <h5 className="font-medium text-gray-800 mb-2">Management Interface</h5>
                <p className="text-gray-600">
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} management interface will be implemented here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;