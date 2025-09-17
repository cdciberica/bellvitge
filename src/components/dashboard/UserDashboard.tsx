import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Calendar,
  CreditCard,
  Euro,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { AuthUser, DailyData, Charge, ChargeType } from '../../types/database';

interface UserDashboardProps {
  user: AuthUser;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {
  const [weeklyData, setWeeklyData] = useState<DailyData[]>([]);
  const [chargeTypes, setChargeTypes] = useState<ChargeType[]>([]);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [selectedDay, setSelectedDay] = useState<DailyData | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock data for development
  const mockChargeTypes: ChargeType[] = [
    { id: '1', name: 'Food', created_at: new Date() },
    { id: '2', name: 'Transport', created_at: new Date() },
    { id: '3', name: 'Entertainment', created_at: new Date() },
    { id: '4', name: 'Medical', created_at: new Date() },
    { id: '5', name: 'Gambling', created_at: new Date() },
    { id: '6', name: 'Others', created_at: new Date() }
  ];

  const mockWeeklyData: DailyData[] = [
    {
      weekday: 1,
      date: new Date('2025-01-06'),
      allowance_amount: 50,
      charges: [
        { 
          id: '1', 
          user_id: user.id, 
          sheet_id: '1', 
          timestamp: new Date(), 
          date: new Date('2025-01-06'), 
          amount: 15.50, 
          charge_type_id: '1', 
          payment_type: 'card' as const, 
          comment: 'Lunch',
          created_at: new Date()
        }
      ],
      daily_total: 15.50,
      daily_balance: 34.50,
      is_signed_off: true
    },
    {
      weekday: 2,
      date: new Date('2025-01-07'),
      allowance_amount: 50,
      charges: [],
      daily_total: 0,
      daily_balance: 50,
      is_signed_off: false
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setChargeTypes(mockChargeTypes);
      setWeeklyData(mockWeeklyData);
      setLoading(false);
    }, 1000);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const getBalanceColor = (balance: number) => {
    if (balance > 0) return 'text-green-600';
    if (balance < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getBalanceIcon = (balance: number) => {
    if (balance > 0) return <TrendingUp size={16} className="text-green-600" />;
    if (balance < 0) return <TrendingDown size={16} className="text-red-600" />;
    return <AlertCircle size={16} className="text-gray-600" />;
  };

  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const totalWeeklyAllowance = weeklyData.reduce((sum, day) => sum + day.allowance_amount, 0);
  const totalWeeklySpent = weeklyData.reduce((sum, day) => sum + day.daily_total, 0);
  const totalWeeklyBalance = totalWeeklyAllowance - totalWeeklySpent;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-top-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Week Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Weekly Allowance</p>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalWeeklyAllowance)}</p>
            </div>
            <div className="bg-blue-100 rounded-full p-3">
              <Euro size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold text-orange-600">{formatCurrency(totalWeeklySpent)}</p>
            </div>
            <div className="bg-orange-100 rounded-full p-3">
              <CreditCard size={24} className="text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Remaining</p>
              <p className={`text-2xl font-bold ${getBalanceColor(totalWeeklyBalance)}`}>
                {formatCurrency(totalWeeklyBalance)}
              </p>
            </div>
            <div className={`rounded-full p-3 ${
              totalWeeklyBalance > 0 ? 'bg-green-100' : 
              totalWeeklyBalance < 0 ? 'bg-red-100' : 'bg-gray-100'
            }`}>
              {getBalanceIcon(totalWeeklyBalance)}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={() => setShowAddExpense(true)}
            className="flex items-center space-x-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors group"
          >
            <div className="bg-blue-600 rounded-full p-2 group-hover:scale-110 transition-transform">
              <Plus size={16} className="text-white" />
            </div>
            <span className="font-medium text-blue-700">Add Expense</span>
          </button>
          
          <button className="flex items-center space-x-3 p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors group">
            <div className="bg-gray-600 rounded-full p-2 group-hover:scale-110 transition-transform">
              <Calendar size={16} className="text-white" />
            </div>
            <span className="font-medium text-gray-700">View Calendar</span>
          </button>
        </div>
      </div>

      {/* Daily Breakdown */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-800">This Week's Daily Breakdown</h3>
          <p className="text-sm text-gray-600 mt-1">
            Week of {weeklyData[0]?.date.toLocaleDateString('en-GB', { month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="divide-y">
          {weeklyData.map((day, index) => (
            <div key={day.weekday} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                      day.is_signed_off ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {day.is_signed_off ? <CheckCircle size={16} /> : index + 1}
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{weekDays[index]}</p>
                    <p className="text-sm text-gray-500">
                      {day.date.toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Allowance</p>
                    <p className="font-medium text-gray-900">{formatCurrency(day.allowance_amount)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Spent</p>
                    <p className="font-medium text-gray-900">{formatCurrency(day.daily_total)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Balance</p>
                    <p className={`font-medium ${getBalanceColor(day.daily_balance)}`}>
                      {formatCurrency(day.daily_balance)}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedDay(day)}
                    className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddExpense && (
        <ExpenseModal
          chargeTypes={chargeTypes}
          onClose={() => setShowAddExpense(false)}
          onSubmit={(expense) => {
            console.log('New expense:', expense);
            setShowAddExpense(false);
          }}
        />
      )}

      {/* Day Detail Modal */}
      {selectedDay && (
        <DayDetailModal
          day={selectedDay}
          chargeTypes={chargeTypes}
          onClose={() => setSelectedDay(null)}
          onExpenseUpdate={() => {
            // Refresh data
            console.log('Expense updated');
          }}
        />
      )}
    </div>
  );
};

// Expense Modal Component
interface ExpenseModalProps {
  chargeTypes: ChargeType[];
  onClose: () => void;
  onSubmit: (expense: any) => void;
}

const ExpenseModal: React.FC<ExpenseModalProps> = ({ chargeTypes, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    amount: '',
    charge_type_id: '',
    payment_type: 'card' as const,
    comment: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Add New Expense</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (€)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              required
              value={formData.charge_type_id}
              onChange={(e) => setFormData(prev => ({ ...prev, charge_type_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select category</option>
              {chargeTypes.map((type) => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method
            </label>
            <div className="flex space-x-4">
              {['card', 'cash'].map((method) => (
                <label key={method} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="payment_type"
                    value={method}
                    checked={formData.payment_type === method}
                    onChange={(e) => setFormData(prev => ({ ...prev, payment_type: e.target.value as 'card' | 'cash' }))}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="capitalize text-gray-700">{method}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comment (Optional)
            </label>
            <textarea
              value={formData.comment}
              onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Add a note about this expense..."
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
              Add Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Day Detail Modal Component
interface DayDetailModalProps {
  day: DailyData;
  chargeTypes: ChargeType[];
  onClose: () => void;
  onExpenseUpdate: () => void;
}

const DayDetailModal: React.FC<DayDetailModalProps> = ({ day, chargeTypes, onClose, onExpenseUpdate }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const getChargeTypeName = (id: string) => {
    return chargeTypes.find(type => type.id === id)?.name || 'Unknown';
  };

  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                {weekDays[day.weekday - 1]} Details
              </h3>
              <p className="text-sm text-gray-600">
                {day.date.toLocaleDateString('en-GB', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-auto max-h-[60vh]">
          {/* Day Summary */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-sm text-blue-600">Allowance</p>
                <p className="text-lg font-semibold text-blue-800">
                  {formatCurrency(day.allowance_amount)}
                </p>
              </div>
              <div>
                <p className="text-sm text-orange-600">Spent</p>
                <p className="text-lg font-semibold text-orange-800">
                  {formatCurrency(day.daily_total)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Balance</p>
                <p className={`text-lg font-semibold ${
                  day.daily_balance > 0 ? 'text-green-700' : 
                  day.daily_balance < 0 ? 'text-red-700' : 'text-gray-700'
                }`}>
                  {formatCurrency(day.daily_balance)}
                </p>
              </div>
            </div>
          </div>

          {/* Charges List */}
          <div>
            <h4 className="font-medium text-gray-800 mb-4">Expenses</h4>
            {day.charges.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CreditCard size={48} className="mx-auto mb-4 text-gray-300" />
                <p>No expenses recorded for this day</p>
              </div>
            ) : (
              <div className="space-y-3">
                {day.charges.map((charge) => (
                  <div key={charge.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                        charge.payment_type === 'card' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {charge.payment_type === 'card' ? '💳' : '💵'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">
                          {getChargeTypeName(charge.charge_type_id)}
                        </p>
                        {charge.comment && (
                          <p className="text-sm text-gray-600">{charge.comment}</p>
                        )}
                        <p className="text-xs text-gray-500">
                          {charge.timestamp.toLocaleTimeString('en-GB', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-800">
                        {formatCurrency(Number(charge.amount))}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {charge.payment_type}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;