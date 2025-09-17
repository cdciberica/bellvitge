import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  Download, 
  Calendar,
  Euro,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Eye,
  Filter
} from 'lucide-react';
import { AuthUser, User, WeeklySheetSummary } from '../../types/database';

interface TherapistDashboardProps {
  user: AuthUser;
}

const TherapistDashboard: React.FC<TherapistDashboardProps> = ({ user }) => {
  const [assignedUsers, setAssignedUsers] = useState<User[]>([]);
  const [weeklySheets, setWeeklySheets] = useState<WeeklySheetSummary[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dateFilter, setDateFilter] = useState('current-week');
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
      controller_id: '1',
      created_at: new Date()
    },
    {
      id: '2',
      name: 'Sofia',
      surname: 'Fernandez',
      mobile: '+34600901234',
      email: 'sofia.fernandez@bellvitge.com',
      password_hash: '',
      controller_id: '2',
      created_at: new Date()
    }
  ];

  const mockSheets: WeeklySheetSummary[] = [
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
      controller_name: 'Pedro Lopez',
      total_allowance: 315,
      total_charges: 89.25,
      balance: 225.75
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setAssignedUsers(mockUsers);
      setWeeklySheets(mockSheets);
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

  const generatePDFReport = async (sheetId: string) => {
    try {
      console.log(`Generating PDF report for sheet ${sheetId}...`);
      // This would call the backend API to generate PDF
      alert('PDF report generation will be implemented with the backend API');
    } catch (error) {
      console.error('PDF generation failed:', error);
    }
  };

  const totalAllowances = weeklySheets.reduce((sum, sheet) => sum + sheet.total_allowance, 0);
  const totalCharges = weeklySheets.reduce((sum, sheet) => sum + sheet.total_charges, 0);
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
              <p className="text-sm font-medium text-gray-600">Assigned Patients</p>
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
              <p className="text-sm font-medium text-gray-600">Total Allowances</p>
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
              <p className="text-sm font-medium text-gray-600">Overall Balance</p>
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

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Patient Reports</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter size={16} className="text-gray-500" />
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              >
                <option value="current-week">Current Week</option>
                <option value="last-week">Last Week</option>
                <option value="current-month">Current Month</option>
                <option value="last-month">Last Month</option>
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y">
          {weeklySheets.map((sheet) => (
            <div key={sheet.id} className="py-4 hover:bg-gray-50 transition-colors">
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
                      Controller: {sheet.controller_name}
                    </p>
                    <p className="text-sm text-gray-500">
                      Week: {sheet.start_date.toLocaleDateString('es-ES')} - {
                        new Date(sheet.start_date.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('es-ES')
                      }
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
                    <button className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => generatePDFReport(sheet.id)}
                      className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <Download size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Assigned Patients */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-800">Assigned Patients</h3>
          <p className="text-sm text-gray-600 mt-1">Patients under your therapeutic care</p>
        </div>

        <div className="divide-y">
          {assignedUsers.map((patient) => (
            <div key={patient.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-purple-700">
                      {patient.name.charAt(0)}{patient.surname.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {patient.name} {patient.surname}
                    </p>
                    <p className="text-sm text-gray-500">{patient.email}</p>
                    {patient.mobile && (
                      <p className="text-sm text-gray-500">{patient.mobile}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                    Assigned
                  </span>
                  <button className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors">
                    View Reports
                  </button>
                  <button
                    onClick={() => generatePDFReport('1')}
                    className="px-4 py-2 text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    Download PDF
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TherapistDashboard;