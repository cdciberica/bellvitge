import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Calendar,
  Users,
  Euro,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Edit,
  Save,
  X,
  FileText,
  Clock
} from 'lucide-react';
import { AuthUser, WeeklySheetSummary, DailyData, User } from '../../types/database';

interface ControllerDashboardProps {
  user: AuthUser;
}

const ControllerDashboard: React.FC<ControllerDashboardProps> = ({ user }) => {
  const [activeSheets, setActiveSheets] = useState<WeeklySheetSummary[]>([]);
  const [assignedUsers, setAssignedUsers] = useState<User[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<WeeklySheetSummary | null>(null);
  const [dailyData, setDailyData] = useState<DailyData[]>([]);
  const [showCreateSheet, setShowCreateSheet] = useState(false);
  const [showSignoffModal, setShowSignoffModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<DailyData | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock data for development
  const mockUsers: User[] = [
    {
      id: '1',
      name: 'Juan',
      surname: 'Perez',
      mobile: '+34600345678',
      email: 'juan.perez@bellvitge.com',
      password_hash: '',
      controller_id: user.id,
      created_at: new Date()
    },
    {
      id: '2',
      name: 'Sofia',
      surname: 'Fernandez',
      mobile: '+34600901234',
      email: 'sofia.fernandez@bellvitge.com',
      password_hash: '',
      controller_id: user.id,
      created_at: new Date()
    }
  ];

  const mockActiveSheets: WeeklySheetSummary[] = [
    {
      id: '1',
      start_date: new Date('2025-01-06'),
      status: 'active',
      user_name: 'Juan Perez',
      controller_name: 'Ana Garcia',
      total_allowance: 350,
      total_charges: 125.50,
      balance: 224.50
    },
    {
      id: '2',
      start_date: new Date('2025-01-06'),
      status: 'active',
      user_name: 'Sofia Fernandez',
      controller_name: 'Ana Garcia',
      total_allowance: 315,
      total_charges: 89.25,
      balance: 225.75
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setAssignedUsers(mockUsers);
      setActiveSheets(mockActiveSheets);
      setLoading(false);
    }, 1000);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const getBalanceColor = (balance: number) => {
    if (balance > 50) return 'text-green-600';
    if (balance > 0) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getBalanceIcon = (balance: number) => {
    if (balance > 50) return <TrendingUp size={16} className="text-green-600" />;
    if (balance > 0) return <AlertCircle size={16} className="text-yellow-600" />;
    return <TrendingDown size={16} className="text-red-600" />;
  };

  const totalAllowances = activeSheets.reduce((sum, sheet) => sum + sheet.total_allowance, 0);
  const totalCharges = activeSheets.reduce((sum, sheet) => sum + sheet.total_charges, 0);
  const totalBalance = totalAllowances - totalCharges;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-top-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-blue-600">{assignedUsers.length}</p>
            </div>
            <div className="bg-blue-100 rounded-full p-3">
              <Users size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Weekly Allowances</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalAllowances)}</p>
            </div>
            <div className="bg-green-100 rounded-full p-3">
              <Euro size={24} className="text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold text-orange-600">{formatCurrency(totalCharges)}</p>
            </div>
            <div className="bg-orange-100 rounded-full p-3">
              <FileText size={24} className="text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Balance</p>
              <p className={`text-2xl font-bold ${getBalanceColor(totalBalance)}`}>
                {formatCurrency(totalBalance)}
              </p>
            </div>
            <div className={`rounded-full p-3 ${
              totalBalance > 50 ? 'bg-green-100' : 
              totalBalance > 0 ? 'bg-yellow-100' : 'bg-red-100'
            }`}>
              {getBalanceIcon(totalBalance)}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => setShowCreateSheet(true)}
            className="flex items-center space-x-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors group"
          >
            <div className="bg-blue-600 rounded-full p-2 group-hover:scale-110 transition-transform">
              <Plus size={16} className="text-white" />
            </div>
            <span className="font-medium text-blue-700">New Weekly Sheet</span>
          </button>
          
          <button
            onClick={() => setShowSignoffModal(true)}
            className="flex items-center space-x-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors group"
          >
            <div className="bg-green-600 rounded-full p-2 group-hover:scale-110 transition-transform">
              <CheckCircle size={16} className="text-white" />
            </div>
            <span className="font-medium text-green-700">Daily Signoff</span>
          </button>

          <button className="flex items-center space-x-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-200 transition-colors group">
            <div className="bg-purple-600 rounded-full p-2 group-hover:scale-110 transition-transform">
              <FileText size={16} className="text-white" />
            </div>
            <span className="font-medium text-purple-700">Generate Reports</span>
          </button>
        </div>
      </div>

      {/* Active Weekly Sheets */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-800">Active Weekly Sheets</h3>
          <p className="text-sm text-gray-600 mt-1">
            Current week: {new Date().toLocaleDateString('es-ES', { 
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>

        <div className="divide-y">
          {activeSheets.map((sheet) => (
            <div key={sheet.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-medium ${
                      sheet.balance > 50 ? 'bg-green-100 text-green-700' :
                      sheet.balance > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {sheet.user_name.split(' ').map(n => n[0]).join('')}
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{sheet.user_name}</p>
                    <p className="text-sm text-gray-500">
                      Week of {sheet.start_date.toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Allowance</p>
                    <p className="font-medium text-gray-900">{formatCurrency(sheet.total_allowance)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Spent</p>
                    <p className="font-medium text-gray-900">{formatCurrency(sheet.total_charges)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Balance</p>
                    <p className={`font-medium ${getBalanceColor(sheet.balance)}`}>
                      {formatCurrency(sheet.balance)}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setSelectedSheet(sheet)}
                      className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      Manage
                    </button>
                    <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                      Close Sheet
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Assigned Users */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-800">Assigned Users</h3>
          <p className="text-sm text-gray-600 mt-1">Users under your control</p>
        </div>

        <div className="divide-y">
          {assignedUsers.map((assignedUser) => (
            <div key={assignedUser.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-700">
                      {assignedUser.name.charAt(0)}{assignedUser.surname.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {assignedUser.name} {assignedUser.surname}
                    </p>
                    <p className="text-sm text-gray-500">{assignedUser.email}</p>
                    {assignedUser.mobile && (
                      <p className="text-sm text-gray-500">{assignedUser.mobile}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                    Active
                  </span>
                  <button className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Sheet Modal */}
      {showCreateSheet && (
        <CreateSheetModal
          users={assignedUsers}
          onClose={() => setShowCreateSheet(false)}
          onSubmit={(data) => {
            console.log('Creating new sheet:', data);
            setShowCreateSheet(false);
          }}
        />
      )}

      {/* Signoff Modal */}
      {showSignoffModal && (
        <SignoffModal
          userSignoffCode={user.signoff_code || ''}
          onClose={() => setShowSignoffModal(false)}
          onSubmit={(data) => {
            console.log('Signing off day:', data);
            setShowSignoffModal(false);
          }}
        />
      )}
    </div>
  );
};

// Create Sheet Modal Component
interface CreateSheetModalProps {
  users: User[];
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const CreateSheetModal: React.FC<CreateSheetModalProps> = ({ users, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    user_id: '',
    start_date: '',
    default_allowance: '50.00'
  });

  // Get next Monday
  const getNextMonday = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + daysUntilMonday);
    return nextMonday.toISOString().split('T')[0];
  };

  useEffect(() => {
    setFormData(prev => ({ ...prev, start_date: getNextMonday() }));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      default_allowance: parseFloat(formData.default_allowance)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Create New Weekly Sheet</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select User
            </label>
            <select
              required
              value={formData.user_id}
              onChange={(e) => setFormData(prev => ({ ...prev, user_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Choose a user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} {user.surname}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Week Start Date (Monday)
            </label>
            <input
              type="date"
              required
              value={formData.start_date}
              onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Daily Allowance (€)
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.default_allowance}
              onChange={(e) => setFormData(prev => ({ ...prev, default_allowance: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="50.00"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Sheet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Signoff Modal Component
interface SignoffModalProps {
  userSignoffCode: string;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const SignoffModal: React.FC<SignoffModalProps> = ({ userSignoffCode, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    sheet_id: '',
    weekday: '',
    signoff_code: ''
  });

  const weekDays = [
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
    { value: 7, label: 'Sunday' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.signoff_code !== userSignoffCode) {
      alert('Invalid signoff code!');
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Daily Signoff</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Weekly Sheet
            </label>
            <select
              required
              value={formData.sheet_id}
              onChange={(e) => setFormData(prev => ({ ...prev, sheet_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select sheet to sign off</option>
              <option value="1">Juan Perez - Week of Jan 6</option>
              <option value="2">Sofia Fernandez - Week of Jan 6</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Day to Sign Off
            </label>
            <select
              required
              value={formData.weekday}
              onChange={(e) => setFormData(prev => ({ ...prev, weekday: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select day</option>
              {weekDays.map((day) => (
                <option key={day.value} value={day.value}>{day.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Signoff Code
            </label>
            <input
              type="text"
              required
              value={formData.signoff_code}
              onChange={(e) => setFormData(prev => ({ ...prev, signoff_code: e.target.value.toUpperCase() }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your signoff code"
            />
            <p className="text-xs text-gray-500 mt-1">
              Your code: <span className="font-mono font-medium">{userSignoffCode}</span>
            </p>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Sign Off Day
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ControllerDashboard;