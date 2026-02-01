import { useState } from 'react';
import { Calendar, Download, TrendingUp, TrendingDown, Filter } from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { useFinanceContext } from '../hooks/useFinanceContext';

export default function Reports() {
  const { state } = useFinanceContext();
  const [selectedPeriod, setSelectedPeriod] = useState('6months');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Generar datos mensuales basados en transacciones reales
  const generateMonthlyData = () => {
    const months: Array<{
      month: string;
      ingresos: number;
      gastos: number;
      gastosFijos: number;
      gastosVariables: number;
      balance: number;
      ahorro: number;
    }> = [];
    const currentDate = new Date();
    const monthsToShow = selectedPeriod === '3months' ? 3 : selectedPeriod === '6months' ? 6 : 12;
    
    for (let i = monthsToShow - 1; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' });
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

      const gastosFijos = Math.abs(monthTransactions
        .filter(t => t.type === 'expense' && t.isFixed)
        .reduce((sum, t) => sum + t.monto, 0));

      const gastosVariables = Math.abs(monthTransactions
        .filter(t => t.type === 'expense' && !t.isFixed)
        .reduce((sum, t) => sum + t.monto, 0));
      
      months.push({
        month: monthName,
        ingresos,
        gastos,
        gastosFijos,
        gastosVariables,
        balance: ingresos - gastos,
        ahorro: Math.max(0, ingresos - gastos)
      });
    }
    
    return months;
  };

  const monthlyData = generateMonthlyData();

  // Datos por categoría
  const categoryData = state.categories
    .filter(cat => cat.type === 'expense')
    .map(cat => {
      const categoryTransactions = state.transactions.filter(t => 
        t.categoria === cat.name && t.type === 'expense'
      );
      
      const monthlySpending = monthlyData.map(month => {
        const monthTransactions = categoryTransactions.filter(t => {
          const transactionDate = new Date(t.date.replace(/-/g, '/'));
          const [monthStr, yearStr] = month.month.split(' ');
          const monthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
          const monthIndex = monthNames.indexOf(monthStr.toLowerCase());
          const year = 2000 + parseInt(yearStr);
          
          return transactionDate.getMonth() === monthIndex && transactionDate.getFullYear() === year;
        });
        
        return Math.abs(monthTransactions.reduce((sum, t) => sum + t.monto, 0));
      });

      const total = Math.abs(categoryTransactions.reduce((sum, t) => sum + t.monto, 0));
      
      return {
        name: cat.name,
        color: cat.color,
        total,
        monthlyData: monthlySpending,
        average: monthlySpending.length > 0 ? monthlySpending.reduce((a, b) => a + b, 0) / monthlySpending.length : 0
      };
    })
    .filter(cat => cat.total > 0)
    .sort((a, b) => b.total - a.total);

  // Filtrar por categoría si se selecciona una específica
  const filteredCategoryData = selectedCategory === 'all' 
    ? categoryData 
    : categoryData.filter(cat => cat.name === selectedCategory);

  // Cálculos de métricas
  const totalIngresos = monthlyData.reduce((sum, m) => sum + m.ingresos, 0);
  const totalGastos = monthlyData.reduce((sum, m) => sum + m.gastos, 0);
  const promedioIngresos = monthlyData.length > 0 ? totalIngresos / monthlyData.length : 0;
  const promedioGastos = monthlyData.length > 0 ? totalGastos / monthlyData.length : 0;
  const tasaAhorroPromedio = promedioIngresos > 0 ? ((promedioIngresos - promedioGastos) / promedioIngresos * 100) : 0;

  // Mejor y peor mes
  const mejorMes = monthlyData.reduce((best, current) => 
    current.balance > best.balance ? current : best, monthlyData[0] || { month: '', balance: 0 }
  );

  const peorMes = monthlyData.reduce((worst, current) => 
    current.balance < worst.balance ? current : worst, monthlyData[0] || { month: '', balance: 0 }
  );

  // Datos para gráfico de tasa de ahorro
  const savingsRateData = monthlyData.map(month => ({
    month: month.month,
    rate: month.ingresos > 0 ? ((month.balance / month.ingresos) * 100) : 0
  }));

  // Exportar datos
  const handleExport = () => {
    const csvData = [
      ['Mes', 'Ingresos', 'Gastos', 'Gastos Fijos', 'Gastos Variables', 'Balance'],
      ...monthlyData.map(month => [
        month.month,
        month.ingresos,
        month.gastos,
        month.gastosFijos,
        month.gastosVariables,
        month.balance
      ])
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-financiero-${selectedPeriod}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">📈 Reportes y Análisis</h2>
        <div className="flex items-center space-x-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="input"
          >
            <option value="3months">Últimos 3 meses</option>
            <option value="6months">Últimos 6 meses</option>
            <option value="12months">Último año</option>
          </select>
          <button 
            onClick={handleExport}
            className="btn-primary flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <Filter className="w-5 h-5 text-gray-500" />
          <span className="font-medium text-gray-700">Filtrar por categoría:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input"
          >
            <option value="all">Todas las categorías</option>
            {categoryData.map(cat => (
              <option key={cat.name} value={cat.name}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Métricas clave */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Promedio Ingresos</p>
              <p className="text-xl font-bold text-green-600">
                ${promedioIngresos.toLocaleString()}
              </p>
            </div>
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Promedio Gastos</p>
              <p className="text-xl font-bold text-red-600">
                ${promedioGastos.toLocaleString()}
              </p>
            </div>
            <TrendingDown className="w-6 h-6 text-red-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tasa Ahorro Promedio</p>
              <p className="text-xl font-bold text-blue-600">
                {tasaAhorroPromedio.toFixed(1)}%
              </p>
            </div>
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-xs font-bold">%</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Mejor Mes</p>
              <p className="text-xl font-bold text-green-600">
                {mejorMes.month}
              </p>
              <p className="text-sm text-gray-500">
                +${mejorMes.balance.toLocaleString()}
              </p>
            </div>
            <Calendar className="w-6 h-6 text-green-600" />
          </div>
        </div>
      </div>

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tendencia de ingresos vs gastos */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Tendencia Ingresos vs Gastos</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
              <Line 
                type="monotone" 
                dataKey="ingresos" 
                stroke="#22c55e" 
                strokeWidth={3}
                name="Ingresos"
              />
              <Line 
                type="monotone" 
                dataKey="gastos" 
                stroke="#ef4444" 
                strokeWidth={3}
                name="Gastos"
              />
              <Line 
                type="monotone" 
                dataKey="balance" 
                stroke="#3b82f6" 
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Balance"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Tasa de ahorro mensual */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Tasa de Ahorro Mensual</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={savingsRateData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />
              <Bar 
                dataKey="rate" 
                fill="#3b82f6"
                name="Tasa de Ahorro"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gastos Fijos vs Variables */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Evolución Gastos Fijos vs Variables</h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
            <Area 
              type="monotone" 
              dataKey="gastosFijos" 
              stackId="1" 
              stroke="#ef4444" 
              fill="#ef4444" 
              fillOpacity={0.8}
              name="Gastos Fijos"
            />
            <Area 
              type="monotone" 
              dataKey="gastosVariables" 
              stackId="1" 
              stroke="#f97316" 
              fill="#f97316" 
              fillOpacity={0.8}
              name="Gastos Variables"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Análisis por categorías */}
      {filteredCategoryData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de pastel */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">
              {selectedCategory === 'all' ? 'Distribución por Categoría' : `Análisis: ${selectedCategory}`}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={filteredCategoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="total"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {filteredCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Ranking de categorías */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Ranking de Gastos</h3>
            <div className="space-y-3">
              {filteredCategoryData.slice(0, 8).map((category, index) => (
                <div key={category.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-500 w-6">
                      #{index + 1}
                    </span>
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-sm font-medium">{category.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">
                      ${category.total.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      Prom: ${category.average.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Insights y recomendaciones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card bg-green-50 border-green-200">
          <h3 className="font-semibold text-green-900 mb-3">✅ Aspectos Positivos</h3>
          <ul className="text-sm text-green-800 space-y-2">
            <li>• Tasa de ahorro promedio del {tasaAhorroPromedio.toFixed(1)}% {tasaAhorroPromedio >= 20 ? '(¡Excelente!)' : tasaAhorroPromedio >= 10 ? '(Bueno)' : '(Mejorable)'}</li>
            <li>• Mejor mes: {mejorMes.month} con balance de ${mejorMes.balance.toLocaleString()}</li>
            {monthlyData.filter(m => m.balance > 0).length > monthlyData.length / 2 && (
              <li>• Balance positivo en la mayoría de los meses</li>
            )}
            {categoryData.length > 0 && (
              <li>• Gastos distribuidos en {categoryData.length} categorías diferentes</li>
            )}
          </ul>
        </div>

        <div className="card bg-yellow-50 border-yellow-200">
          <h3 className="font-semibold text-yellow-900 mb-3">⚠️ Áreas de Mejora</h3>
          <ul className="text-sm text-yellow-800 space-y-2">
            {tasaAhorroPromedio < 10 && (
              <li>• Tasa de ahorro por debajo del 10% recomendado</li>
            )}
            {peorMes.balance < 0 && (
              <li>• Peor mes: {peorMes.month} con déficit de ${Math.abs(peorMes.balance).toLocaleString()}</li>
            )}
            {categoryData.length > 0 && categoryData[0].total > totalGastos * 0.4 && (
              <li>• Concentración alta en {categoryData[0].name} ({((categoryData[0].total / totalGastos) * 100).toFixed(1)}%)</li>
            )}
            <li>• Considera revisar gastos variables para optimizar el ahorro</li>
          </ul>
        </div>
      </div>

      {/* Proyecciones */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Proyección Próximos 3 Meses</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(monthOffset => {
            const projectedDate = new Date();
            projectedDate.setMonth(projectedDate.getMonth() + monthOffset);
            const monthName = projectedDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
            
            const projectedBalance = promedioIngresos - promedioGastos;
            const variation = (Math.random() - 0.5) * 0.2; // ±10% variación
            const finalProjection = projectedBalance * (1 + variation);
            
            return (
              <div key={monthOffset} className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-600 font-medium capitalize">{monthName}</p>
                <p className={`text-lg font-bold ${finalProjection >= 0 ? 'text-blue-900' : 'text-red-600'}`}>
                  {finalProjection >= 0 ? '+' : ''}${finalProjection.toLocaleString()}
                </p>
                <p className="text-xs text-blue-600">Balance estimado</p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
          <p>* Proyecciones basadas en promedios históricos con variación estimada del ±10%</p>
        </div>
      </div>
    </div>
  );
}