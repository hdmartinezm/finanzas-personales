import { useState } from 'react';
import { 
  AlertCircle, Calendar, ChevronLeft, ChevronRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useFinanceContext } from '../hooks/useFinanceContext';
import DebugTest from '../components/DebugTest';

export default function Dashboard() {
  const { state } = useFinanceContext();

  // Estado para navegación mensual
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [viewMode, setViewMode] = useState<'global' | 'monthly'>('monthly');

  // Obtener mes y año actual
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Función para navegar entre meses
  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (selectedMonth === 0) {
        setSelectedMonth(11);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    } else {
      if (selectedMonth === 11) {
        setSelectedMonth(0);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    }
  };

  // ========== CÁLCULOS GLOBALES (TODO EL AÑO) ==========
  const globalTotalIncome = state.transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.monto, 0);

  const globalTotalExpenses = Math.abs(state.transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.monto, 0));

  const globalBalance = globalTotalIncome - globalTotalExpenses;
  const globalSavingsRate = globalTotalIncome > 0 ? ((globalBalance / globalTotalIncome) * 100) : 0;

  // ========== CÁLCULOS MENSUALES (MES SELECCIONADO) ==========
  const monthlyTransactions = state.transactions.filter(t => {
    const transactionDate = new Date(t.date.replace(/-/g, '/'));
    return transactionDate.getMonth() === selectedMonth && transactionDate.getFullYear() === selectedYear;
  });

  const totalIncome = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.monto, 0);

  const totalExpenses = Math.abs(monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.monto, 0));

  const fixedExpenses = Math.abs(monthlyTransactions
    .filter(t => t.type === 'expense' && t.isFixed)
    .reduce((sum, t) => sum + t.monto, 0));

  const variableExpenses = Math.abs(monthlyTransactions
    .filter(t => t.type === 'expense' && !t.isFixed)
    .reduce((sum, t) => sum + t.monto, 0));

  const balance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? ((balance / totalIncome) * 100) : 0;

  // Transacciones pendientes de pago (mes seleccionado)
  const pendingPayments = monthlyTransactions
    .filter(t => t.pagado === 'NO' && t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.monto), 0);

  // Ingresos pendientes (mes seleccionado)
  const pendingIncome = monthlyTransactions
    .filter(t => t.pagado === 'NO' && t.type === 'income')
    .reduce((sum, t) => sum + t.monto, 0);

  // Gastos por categoría (datos reales)
  const expensesByCategory = state.categories
    .filter(cat => cat.type === 'expense')
    .map(cat => ({
      name: cat.name,
      value: Math.abs(monthlyTransactions
        .filter(t => t.categoria === cat.name && t.type === 'expense')
        .reduce((sum, t) => sum + t.monto, 0)),
      color: cat.color
    }))
    .filter(item => item.value > 0);

  // Tendencia mensual (últimos 3 meses)
  const getMonthlyData = () => {
    const months: Array<{
      month: string;
      ingresos: number;
      gastos: number;
      balance: number;
    }> = [];
    const currentDate = new Date();
    
    for (let i = 2; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('es-ES', { month: 'short' });
      const year = date.getFullYear();
      const month = date.getMonth();
      
      const monthTransactions = state.transactions.filter(t => {
        const transactionDate = new Date(t.date.replace(/-/g, '/'));
        return transactionDate.getMonth() === month && transactionDate.getFullYear() === year;
      });
      
      const ingresos = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.monto, 0);
      
      const gastos = Math.abs(monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.monto, 0));
      
      months.push({
        month: monthName,
        ingresos,
        gastos,
        balance: ingresos - gastos
      });
    }
    
    return months;
  };

  const monthlyTrend = getMonthlyData();

  // Estado de presupuestos (datos reales)
  const budgetStatus = state.budgets.map(budget => {
    const category = state.categories.find(cat => cat.id === budget.categoryId);
    const spent = Math.abs(monthlyTransactions
      .filter(t => t.categoria === category?.name && t.type === 'expense')
      .reduce((sum, t) => sum + t.monto, 0));
    
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
    
    return {
      ...budget,
      categoryName: category?.name || '',
      color: category?.color || '#6b7280',
      spent,
      percentage: Math.min(percentage, 100),
      status: percentage > 100 ? 'over' : percentage > 80 ? 'warning' : 'good'
    };
  });

  return (
    <div className="space-y-6">
      {/* Header con selector de vista */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">📊 Dashboard Financiero</h2>
          <div className="text-xs sm:text-sm text-gray-600">
            {new Date().toLocaleDateString('es-ES', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
        </div>

        {/* Selector de modo de vista */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('global')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'global'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🌍 Global
          </button>
          <button
            onClick={() => setViewMode('monthly')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'monthly'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            📅 Mensual
          </button>
        </div>
      </div>

      {/* Navegador mensual (solo visible en modo mensual) */}
      {viewMode === 'monthly' && (
        <div className="card">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <Calendar className="w-5 h-5 text-gray-500" />
              <span className="font-medium text-gray-700">Navegación Mensual:</span>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 rounded-md hover:bg-gray-100 transition-colors"
                title="Mes anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex items-center space-x-2">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="input text-sm"
                >
                  {months.map((month, index) => (
                    <option key={index} value={index}>{month}</option>
                  ))}
                </select>
                
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="input text-sm"
                >
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
              
              <button
                onClick={() => navigateMonth('next')}
                className="p-2 rounded-md hover:bg-gray-100 transition-colors"
                title="Mes siguiente"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Botón para ir al mes actual */}
              {(selectedMonth !== currentMonth || selectedYear !== currentYear) && (
                <button
                  onClick={() => {
                    setSelectedMonth(currentMonth);
                    setSelectedYear(currentYear);
                  }}
                  className="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
                >
                  Ir a Hoy
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 text-center">
              {months[selectedMonth]} {selectedYear}
              {selectedMonth === currentMonth && selectedYear === currentYear && (
                <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                  Mes Actual
                </span>
              )}
            </h3>
          </div>
        </div>
      )}

      {/* ========== RESUMEN GLOBAL ========== */}
      {viewMode === 'global' && (
        <div className="card bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900">🌍 Resumen Global (Todo el Año)</h3>
            <span className="px-2 sm:px-3 py-1 bg-blue-100 text-blue-800 text-xs sm:text-sm font-medium rounded-full">
              Acumulado 2026
            </span>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="text-center p-3 sm:p-4 bg-white rounded-lg shadow-sm">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Ingresos Totales</p>
              <p className="text-lg sm:text-2xl font-bold text-green-600">
                ${globalTotalIncome.toLocaleString()}
              </p>
            </div>
            
            <div className="text-center p-3 sm:p-4 bg-white rounded-lg shadow-sm">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Gastos Totales</p>
              <p className="text-lg sm:text-2xl font-bold text-red-600">
                ${globalTotalExpenses.toLocaleString()}
              </p>
            </div>
            
            <div className="text-center p-3 sm:p-4 bg-white rounded-lg shadow-sm">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Balance Global</p>
              <p className={`text-lg sm:text-2xl font-bold ${globalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${globalBalance.toLocaleString()}
              </p>
            </div>
            
            <div className="text-center p-3 sm:p-4 bg-white rounded-lg shadow-sm">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Tasa Ahorro Global</p>
              <p className="text-lg sm:text-2xl font-bold text-blue-600">
                {globalSavingsRate.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========== RESUMEN MENSUAL ========== */}
      {viewMode === 'monthly' && (
        <div className="card bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900">📅 Resumen Mensual</h3>
            <span className="px-2 sm:px-3 py-1 bg-green-100 text-green-800 text-xs sm:text-sm font-medium rounded-full">
              {months[selectedMonth]} {selectedYear}
            </span>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            <div className="text-center p-3 sm:p-4 bg-white rounded-lg shadow-sm">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Ingresos</p>
              <p className="text-lg sm:text-xl font-bold text-green-600">
                ${totalIncome.toLocaleString()}
              </p>
              {pendingIncome > 0 && (
                <p className="text-xs text-yellow-600">
                  +${pendingIncome.toLocaleString()} pendiente
                </p>
              )}
            </div>
            
            <div className="text-center p-3 sm:p-4 bg-white rounded-lg shadow-sm">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Gastos Fijos</p>
              <p className="text-lg sm:text-xl font-bold text-blue-600">
                ${fixedExpenses.toLocaleString()}
              </p>
            </div>
            
            <div className="text-center p-3 sm:p-4 bg-white rounded-lg shadow-sm">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Gastos Variables</p>
              <p className="text-lg sm:text-xl font-bold text-orange-600">
                ${variableExpenses.toLocaleString()}
              </p>
            </div>
            
            <div className="text-center p-3 sm:p-4 bg-white rounded-lg shadow-sm">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Balance</p>
              <p className={`text-lg sm:text-xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${balance.toLocaleString()}
              </p>
            </div>
            
            <div className="text-center p-3 sm:p-4 bg-white rounded-lg shadow-sm col-span-2 sm:col-span-1">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Tasa Ahorro</p>
              <p className="text-lg sm:text-xl font-bold text-purple-600">
                {savingsRate.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Barra de progreso mensual */}
          <div className="mt-4 p-3 sm:p-4 bg-white rounded-lg shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between text-xs sm:text-sm text-gray-600 mb-2 gap-1">
              <span>Progreso Financiero del Mes</span>
              <span>
                {totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : 0}% de ahorro
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 sm:h-3">
              <div 
                className={`h-2 sm:h-3 rounded-full transition-all duration-300 ${
                  balance >= 0 ? 'bg-green-500' : 'bg-red-500'
                }`}
                style={{ 
                  width: `${Math.min(Math.abs(balance / (totalIncome || 1) * 100), 100)}%` 
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Alertas importantes */}
      {(pendingPayments > 0 || pendingIncome > 0 || budgetStatus.some(b => b.status === 'over')) && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 mt-1" />
            <div>
              <h3 className="font-medium text-yellow-900 mb-2">⚠️ Atención Requerida</h3>
              <ul className="text-sm text-yellow-800 space-y-1">
                {pendingPayments > 0 && (
                  <li>• Tienes ${pendingPayments.toLocaleString()} en pagos pendientes</li>
                )}
                {pendingIncome > 0 && (
                  <li>• Tienes ${pendingIncome.toLocaleString()} en ingresos por recibir</li>
                )}
                {budgetStatus.filter(b => b.status === 'over').map(budget => (
                  <li key={budget.id}>
                    • Presupuesto de {budget.categoryName} excedido ({budget.percentage.toFixed(1)}%)
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Gestión Rápida - Enlaces a Secciones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Ingresos */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-semibold">💰 Ingresos</h3>
            <a 
              href="/income" 
              className="text-xs sm:text-sm text-green-600 hover:text-green-800 font-medium"
            >
              Ver todos →
            </a>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-green-800 text-sm sm:text-base">Total Mensual</p>
                <p className="text-xs sm:text-sm text-green-600 truncate">Ingresos del mes</p>
              </div>
              <p className="text-base sm:text-lg font-bold text-green-600 ml-2">
                ${totalIncome.toLocaleString()}
              </p>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-blue-800 text-sm sm:text-base">Recibidos</p>
                <p className="text-xs sm:text-sm text-blue-600 truncate">
                  {monthlyTransactions.filter(t => t.type === 'income' && t.pagado === 'SI').length} ingresos
                </p>
              </div>
              <p className="text-base sm:text-lg font-bold text-blue-600 ml-2">
                ${(totalIncome - pendingIncome).toLocaleString()}
              </p>
            </div>

            {pendingIncome > 0 && (
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-yellow-800 text-sm sm:text-base">Por Recibir</p>
                  <p className="text-xs sm:text-sm text-yellow-600 truncate">
                    {monthlyTransactions.filter(t => t.type === 'income' && t.pagado === 'NO').length} pendientes
                  </p>
                </div>
                <p className="text-base sm:text-lg font-bold text-yellow-600 ml-2">
                  ${pendingIncome.toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Estado de Gastos Fijos */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-semibold">🏠 Gastos Fijos</h3>
            <a 
              href="/fixed-expenses" 
              className="text-xs sm:text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              Ver todos →
            </a>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-blue-800 text-sm sm:text-base">Total Mensual</p>
                <p className="text-xs sm:text-sm text-blue-600 truncate">Gastos recurrentes</p>
              </div>
              <p className="text-base sm:text-lg font-bold text-blue-600 ml-2">
                ${fixedExpenses.toLocaleString()}
              </p>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-green-800 text-sm sm:text-base">Pagados</p>
                <p className="text-xs sm:text-sm text-green-600 truncate">
                  {monthlyTransactions.filter(t => t.isFixed && t.type === 'expense' && t.pagado === 'SI').length} gastos
                </p>
              </div>
              <p className="text-base sm:text-lg font-bold text-green-600 ml-2">
                ${Math.abs(monthlyTransactions
                  .filter(t => t.isFixed && t.type === 'expense' && t.pagado === 'SI')
                  .reduce((sum, t) => sum + t.monto, 0)
                ).toLocaleString()}
              </p>
            </div>

            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-red-800 text-sm sm:text-base">Por Pagar</p>
                <p className="text-xs sm:text-sm text-red-600 truncate">
                  {monthlyTransactions.filter(t => t.isFixed && t.type === 'expense' && t.pagado === 'NO').length} gastos pendientes
                </p>
              </div>
              <p className="text-base sm:text-lg font-bold text-red-600 ml-2">
                ${Math.abs(monthlyTransactions
                  .filter(t => t.isFixed && t.type === 'expense' && t.pagado === 'NO')
                  .reduce((sum, t) => sum + t.monto, 0)
                ).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Estado de Gastos Variables */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-semibold">🛒 Gastos Variables</h3>
            <a 
              href="/variable-expenses" 
              className="text-xs sm:text-sm text-orange-600 hover:text-orange-800 font-medium"
            >
              Ver todos →
            </a>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-orange-800 text-sm sm:text-base">Total Mensual</p>
                <p className="text-xs sm:text-sm text-orange-600 truncate">Gastos discrecionales</p>
              </div>
              <p className="text-base sm:text-lg font-bold text-orange-600 ml-2">
                ${variableExpenses.toLocaleString()}
              </p>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-green-800 text-sm sm:text-base">Pagados</p>
                <p className="text-xs sm:text-sm text-green-600 truncate">
                  {monthlyTransactions.filter(t => !t.isFixed && t.type === 'expense' && t.pagado === 'SI').length} gastos
                </p>
              </div>
              <p className="text-base sm:text-lg font-bold text-green-600 ml-2">
                ${Math.abs(monthlyTransactions
                  .filter(t => !t.isFixed && t.type === 'expense' && t.pagado === 'SI')
                  .reduce((sum, t) => sum + t.monto, 0)
                ).toLocaleString()}
              </p>
            </div>

            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-red-800 text-sm sm:text-base">Por Pagar</p>
                <p className="text-xs sm:text-sm text-red-600 truncate">
                  {monthlyTransactions.filter(t => !t.isFixed && t.type === 'expense' && t.pagado === 'NO').length} gastos pendientes
                </p>
              </div>
              <p className="text-base sm:text-lg font-bold text-red-600 ml-2">
                ${Math.abs(monthlyTransactions
                  .filter(t => !t.isFixed && t.type === 'expense' && t.pagado === 'NO')
                  .reduce((sum, t) => sum + t.monto, 0)
                ).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        {/* Tendencia mensual */}
        <div className="card">
          <h3 className="text-base sm:text-lg font-semibold mb-4">Tendencia Mensual</h3>
          <div className="h-64 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12 }}
                  interval={0}
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip 
                  formatter={(value) => `$${Number(value).toLocaleString()}`}
                  labelStyle={{ fontSize: '12px' }}
                  contentStyle={{ fontSize: '12px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="ingresos" 
                  stackId="1" 
                  stroke="#22c55e" 
                  fill="#22c55e" 
                  fillOpacity={0.6}
                  name="Ingresos"
                />
                <Area 
                  type="monotone" 
                  dataKey="gastos" 
                  stackId="2" 
                  stroke="#ef4444" 
                  fill="#ef4444" 
                  fillOpacity={0.6}
                  name="Gastos"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gastos por categoría */}
        <div className="card">
          <h3 className="text-base sm:text-lg font-semibold mb-4">Gastos por Categoría</h3>
          {expensesByCategory.length > 0 ? (
            <div className="h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    cx="50%"
                    cy="50%"
                    outerRadius="80%"
                    dataKey="value"
                    label={({ name, percent }) => 
                      window.innerWidth > 640 
                        ? `${name} ${(percent * 100).toFixed(0)}%`
                        : `${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                    fontSize={window.innerWidth > 640 ? 12 : 10}
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => `$${Number(value).toLocaleString()}`}
                    contentStyle={{ fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              <p className="text-sm sm:text-base">No hay gastos para mostrar</p>
            </div>
          )}
        </div>
      </div>

      {/* Metas financieras */}
      <div className="card">
        <h3 className="text-base sm:text-lg font-semibold mb-4">Progreso de Metas Financieras</h3>
        {state.goals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.goals.map((goal) => {
              const progress = (goal.currentAmount / goal.targetAmount) * 100;
              const isOverdue = new Date(goal.deadline) < new Date();
              
              return (
                <div key={goal.id} className="p-3 sm:p-4 border border-gray-200 rounded-lg">
                  <div className="flex flex-col sm:flex-row items-start justify-between mb-2 gap-2">
                    <h4 className="font-medium text-gray-900 text-sm sm:text-base flex-1 min-w-0">
                      {goal.name}
                    </h4>
                    {isOverdue && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full whitespace-nowrap">
                        Vencido
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-2 line-clamp-2">{goal.description}</p>
                  <div className="flex justify-between text-xs sm:text-sm mb-2">
                    <span>${goal.currentAmount.toLocaleString()}</span>
                    <span>${goal.targetAmount.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        progress >= 100 ? 'bg-green-500' :
                        progress >= 75 ? 'bg-blue-500' :
                        progress >= 50 ? 'bg-yellow-500' : 'bg-gray-400'
                      }`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-2 gap-1">
                    <p className="text-xs text-gray-500">
                      {progress.toFixed(1)}% completado
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(goal.deadline).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-6 sm:py-8">
            <p className="text-sm sm:text-base">No hay metas financieras configuradas</p>
            <p className="text-xs sm:text-sm">Ve a la sección de Metas para crear una</p>
          </div>
        )}
      </div>

      {/* Resumen rápido */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-sm font-bold">💡</span>
            </div>
          </div>
          <div>
            <h3 className="font-medium text-blue-900 mb-2">Resumen Financiero</h3>
            <div className="text-sm text-blue-800 space-y-1">
              <p>• Total de transacciones: {state.transactions.length}</p>
              <p>• Gastos fijos representan el {totalExpenses > 0 ? ((fixedExpenses / totalExpenses) * 100).toFixed(1) : 0}% del total</p>
              <p>• {budgetStatus.filter(b => b.status === 'good').length} de {budgetStatus.length} presupuestos en control</p>
              <p>• {state.goals.filter(g => (g.currentAmount / g.targetAmount) >= 0.75).length} metas cerca de completarse</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}