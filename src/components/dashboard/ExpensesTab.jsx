import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, AlertTriangle, TrendingDown, TrendingUp, Calendar, DollarSign } from 'lucide-react';
import { calculateBudgetAllocation } from '../../context/WizardContext';

const ExpensesTab = ({ userData, onDataUpdate }) => {
  const [expenses, setExpenses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'needs',
    date: new Date().toISOString().split('T')[0]
  });

  // Calculate budget allocation
  const budgetAllocation = calculateBudgetAllocation(
    userData.income,
    userData.budgetRule,
    userData.customBudget
  );

  // Load expenses from localStorage on component mount
  useEffect(() => {
    const savedExpenses = localStorage.getItem('trackMint_expenses');
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }
  }, []);

  // Save expenses to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem('trackMint_expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Calculate current month expenses by category
  const calculateCurrentMonthExpenses = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const currentMonthExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });

    const categorized = {
      needs: 0,
      wants: 0,
      savings: 0
    };

    currentMonthExpenses.forEach(expense => {
      categorized[expense.category] += expense.amount;
    });

    return categorized;
  };

  const currentExpenses = calculateCurrentMonthExpenses();
  const totalCurrentExpenses = Object.values(currentExpenses).reduce((sum, amount) => sum + amount, 0);

  // Check budget overruns
  const budgetStatus = {
    needs: {
      spent: currentExpenses.needs,
      budget: budgetAllocation.needs,
      percentage: (currentExpenses.needs / budgetAllocation.needs) * 100
    },
    wants: {
      spent: currentExpenses.wants,
      budget: budgetAllocation.wants,
      percentage: (currentExpenses.wants / budgetAllocation.wants) * 100
    },
    savings: {
      spent: currentExpenses.savings,
      budget: budgetAllocation.savings,
      percentage: (currentExpenses.savings / budgetAllocation.savings) * 100
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount);
    
    if (!formData.description || !amount || amount <= 0) {
      alert('Please fill all fields with valid data');
      return;
    }

    const newExpense = {
      id: editingExpense ? editingExpense.id : Date.now(),
      description: formData.description,
      amount: amount,
      category: formData.category,
      date: formData.date,
      createdAt: editingExpense ? editingExpense.createdAt : new Date().toISOString()
    };

    if (editingExpense) {
      setExpenses(expenses.map(exp => exp.id === editingExpense.id ? newExpense : exp));
    } else {
      setExpenses([...expenses, newExpense]);
    }

    // Reset form
    setFormData({
      description: '',
      amount: '',
      category: 'needs',
      date: new Date().toISOString().split('T')[0]
    });
    setShowForm(false);
    setEditingExpense(null);
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setFormData({
      description: expense.description,
      amount: expense.amount.toString(),
      category: expense.category,
      date: expense.date
    });
    setShowForm(true);
  };

  const handleDelete = (expenseId) => {
    if (confirm('Are you sure you want to delete this expense?')) {
      setExpenses(expenses.filter(exp => exp.id !== expenseId));
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'needs': return 'from-blue-400 to-blue-600';
      case 'wants': return 'from-purple-400 to-purple-600';
      case 'savings': return 'from-emerald-400 to-emerald-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'needs': return '🏠';
      case 'wants': return '🎉';
      case 'savings': return '💰';
      default: return '📝';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Expenses
            </h1>
            <p className="text-slate-600">Track and manage your spending</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200 flex items-center gap-2"
          >
            <Plus size={20} />
            Add Expense
          </button>
        </div>
      </div>

      {/* Budget Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {Object.entries(budgetStatus).map(([category, status]) => (
          <div key={category} className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 bg-gradient-to-br ${getCategoryColor(category)} rounded-xl flex items-center justify-center`}>
                  <span className="text-white text-xl">{getCategoryIcon(category)}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 capitalize">{category}</h3>
                  <p className="text-sm text-slate-500">This month</p>
                </div>
              </div>
              {status.percentage > 100 && (
                <AlertTriangle size={20} className="text-red-500" />
              )}
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Spent</span>
                <span className="font-semibold">₹{status.spent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Budget</span>
                <span className="font-semibold">₹{status.budget.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    status.percentage > 100 ? 'bg-red-500' : 
                    status.percentage > 80 ? 'bg-yellow-500' : 
                    'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(status.percentage, 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-semibold ${
                  status.percentage > 100 ? 'text-red-600' : 
                  status.percentage > 80 ? 'text-yellow-600' : 
                  'text-emerald-600'
                }`}>
                  {status.percentage.toFixed(1)}%
                </span>
                {status.percentage > 100 && (
                  <span className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full">
                    Exceeded by ₹{(status.spent - status.budget).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Expense Form */}
      {showForm && (
        <div className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl p-6 shadow-xl">
          <h3 className="text-xl font-semibold text-slate-800 mb-4">
            {editingExpense ? 'Edit Expense' : 'Add New Expense'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="e.g., Groceries, Coffee, Investment"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Amount (₹)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="needs">Needs (Essentials)</option>
                  <option value="wants">Wants (Lifestyle)</option>
                  <option value="savings">Savings/Investment</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200"
              >
                {editingExpense ? 'Update Expense' : 'Add Expense'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingExpense(null);
                  setFormData({
                    description: '',
                    amount: '',
                    category: 'needs',
                    date: new Date().toISOString().split('T')[0]
                  });
                }}
                className="bg-slate-200 text-slate-700 px-6 py-3 rounded-xl hover:bg-slate-300 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Expenses List */}
      <div className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h3 className="text-xl font-semibold text-slate-800">Recent Expenses</h3>
          <p className="text-slate-600 text-sm">Total: ₹{totalCurrentExpenses.toLocaleString()} this month</p>
        </div>
        
        {expenses.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-slate-400 to-slate-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign size={24} className="text-white" />
            </div>
            <p className="text-slate-600">No expenses recorded yet</p>
            <p className="text-sm text-slate-500 mt-1">Start tracking your spending by adding your first expense</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {expenses
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .slice(0, 20)
              .map((expense) => (
                <div key={expense.id} className="p-4 hover:bg-slate-50 transition-colors duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 bg-gradient-to-br ${getCategoryColor(expense.category)} rounded-lg flex items-center justify-center`}>
                        <span className="text-white text-sm">{getCategoryIcon(expense.category)}</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-slate-800">{expense.description}</h4>
                        <p className="text-sm text-slate-500">
                          {new Date(expense.date).toLocaleDateString()} • {expense.category}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-slate-800">₹{expense.amount.toLocaleString()}</span>
                      <button
                        onClick={() => handleEdit(expense)}
                        className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpensesTab;
