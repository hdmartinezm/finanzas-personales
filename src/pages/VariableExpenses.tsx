import { useState } from 'react';
import { Calendar, DollarSign, CheckCircle, XCircle, AlertCircle, Eye, EyeOff, Plus, Edit, Trash2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { useFinanceContext } from '../hooks/useFinanceContext';
import { Transaction } from '../types';
import UniversalTransactionForm from '../components/UniversalTransactionForm';

type SortOrder = 'none' | 'asc' | 'desc';

export default function VariableExpenses() {
  const { state, addTransaction, updateTransaction, deleteTransaction } = useFinanceContext();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showUniversalForm, setShowUniversalForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  const [sortOrder, setSortOrder] = useState<SortOrder>('none');

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Filtrar gastos variables del mes seleccionado
  const variableExpensesThisMonth = state.transactions.filter(transaction => {
    // Arreglar el parsing de fecha - convertir YYYY-MM-DD a YYYY/MM/DD
    const dateStr = transaction.date.replace(/-/g, '/');
    const transactionDate = new Date(dateStr);
    const transactionMonth = transactionDate.getMonth();
    const transactionYear = transactionDate.getFullYear();
    
    return !transaction.isFixed && 
           transaction.type === 'expense' &&
           transactionMonth === selectedMonth && 
           transactionYear === selectedYear;
  });

  // Aplicar ordenamiento por monto
  const sortedVariableExpenses = [...variableExpensesThisMonth].sort((a, b) => {
    if (sortOrder === 'none') return 0;
    
    const amountA = Math.abs(a.monto);
    const amountB = Math.abs(b.monto);
    
    if (sortOrder === 'asc') {
      return amountA - amountB; // Menor a mayor
    } else {
      return amountB - amountA; // Mayor a menor
    }
  });

  // Función para cambiar el orden
  const toggleSortOrder = () => {
    if (sortOrder === 'none') {
      setSortOrder('desc'); // Mayor a menor
    } else if (sortOrder === 'desc') {
      setSortOrder('asc'); // Menor a mayor
    } else {
      setSortOrder('none'); // Sin orden
    }
  };

  // Obtener ícono de ordenamiento
  const getSortIcon = () => {
    if (sortOrder === 'desc') return <ArrowDown className="w-4 h-4" />;
    if (sortOrder === 'asc') return <ArrowUp className="w-4 h-4" />;
    return <ArrowUpDown className="w-4 h-4" />;
  };

  // Obtener texto de ordenamiento
  const getSortText = () => {
    if (sortOrder === 'desc') return 'Mayor a menor';
    if (sortOrder === 'asc') return 'Menor a mayor';
    return 'Ordenar por monto';
  };

  // Calcular totales
  const totalVariable = Math.abs(variableExpensesThisMonth.reduce((sum, t) => sum + t.monto, 0));
  const totalPaid = Math.abs(variableExpensesThisMonth
    .filter(t => t.pagado === 'SI')
    .reduce((sum, t) => sum + t.monto, 0));
  const totalPending = Math.abs(variableExpensesThisMonth
    .filter(t => t.pagado === 'NO')
    .reduce((sum, t) => sum + t.monto, 0));

  const handleTogglePayment = (transaction: Transaction) => {
    const newStatus = transaction.pagado === 'SI' ? 'NO' : 'SI';
    updateTransaction({
      ...transaction,
      pagado: newStatus
    });
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowUniversalForm(true);
  };

  const handleAddTransaction = () => {
    setEditingTransaction(undefined);
    setShowUniversalForm(true);
  };

  const handleDeleteTransaction = (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este gasto variable?')) {
      deleteTransaction(id);
    }
  };

  const handleSaveTransaction = (transactionData: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      // Editando transacción existente
      updateTransaction({ ...transactionData, id: editingTransaction.id });
    } else {
      // Agregando nueva transacción
      addTransaction(transactionData);
    }
    setEditingTransaction(undefined);
    setShowUniversalForm(false);
  };

  const handleCloseForm = () => {
    setEditingTransaction(undefined);
    setShowUniversalForm(false);
  };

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">🛒 Gastos Variables</h2>
        <button 
          onClick={handleAddTransaction}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Gasto Variable</span>
        </button>
      </div>

      {/* Selector de Período */}
      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <Calendar className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-gray-700">Período:</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 rounded-md hover:bg-gray-100"
              title="Mes anterior"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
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
              className="p-2 rounded-md hover:bg-gray-100"
              title="Mes siguiente"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 text-center">
            {months[selectedMonth]} {selectedYear}
          </h3>
        </div>
      </div>

      {/* Resumen de Totales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Gastos Variables</p>
              <p className="text-2xl font-bold text-orange-600">
                ${totalVariable.toLocaleString()}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-orange-600" />
          </div>
        </div>

        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700">Pagado</p>
              <p className="text-2xl font-bold text-green-600">
                ${totalPaid.toLocaleString()}
              </p>
              <p className="text-sm text-green-600">
                {totalVariable > 0 ? ((totalPaid / totalVariable) * 100).toFixed(1) : 0}% del total
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="card bg-red-50 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-700">Por Pagar</p>
              <p className="text-2xl font-bold text-red-600">
                ${totalPending.toLocaleString()}
              </p>
              <p className="text-sm text-red-600">
                {totalVariable > 0 ? ((totalPending / totalVariable) * 100).toFixed(1) : 0}% del total
              </p>
            </div>
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Alerta si hay pagos pendientes */}
      {totalPending > 0 && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 mt-1" />
            <div>
              <h3 className="font-medium text-yellow-900 mb-2">⚠️ Pagos Pendientes</h3>
              <p className="text-sm text-yellow-800">
                Tienes <span className="font-bold">${totalPending.toLocaleString()}</span> en gastos variables pendientes de pago.
                Revisa la lista a continuación y marca como pagados los que ya hayas cubierto.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Gastos Variables */}
      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Gastos Variables - {months[selectedMonth]} {selectedYear}
          </h3>
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
            <div className="text-sm text-gray-500">
              {variableExpensesThisMonth.length} gastos variables
            </div>
            
            {/* Botón de ordenamiento */}
            {variableExpensesThisMonth.length > 1 && (
              <button
                onClick={toggleSortOrder}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortOrder !== 'none' 
                    ? 'bg-orange-100 text-orange-700 hover:bg-orange-200' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title={getSortText()}
              >
                {getSortIcon()}
                <span className="hidden sm:inline">{getSortText()}</span>
                <span className="sm:hidden">Ordenar</span>
              </button>
            )}
          </div>
        </div>

        {/* Indicador de ordenamiento activo */}
        {sortOrder !== 'none' && variableExpensesThisMonth.length > 1 && (
          <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-center space-x-2 text-sm text-orange-800">
              {getSortIcon()}
              <span>
                Ordenado por monto: <strong>{getSortText().toLowerCase()}</strong>
              </span>
              <button
                onClick={() => setSortOrder('none')}
                className="ml-2 text-orange-600 hover:text-orange-800 underline"
              >
                Quitar orden
              </button>
            </div>
          </div>
        )}

        {variableExpensesThisMonth.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay gastos variables</h3>
            <p className="text-gray-600 mb-4">
              No se encontraron gastos variables para este período.
            </p>
            <button 
              onClick={handleAddTransaction}
              className="btn-primary"
            >
              Agregar Primer Gasto Variable
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedVariableExpenses.map((expense) => {
              const category = state.categories.find(cat => cat.name === expense.categoria);
              const isPaid = expense.pagado === 'SI';
              
              return (
                <div 
                  key={expense.id} 
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    isPaid 
                      ? 'bg-green-50 border-green-200 hover:bg-green-100' 
                      : 'bg-red-50 border-red-200 hover:bg-red-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {/* Indicador de estado */}
                      <div className={`w-4 h-4 rounded-full ${
                        isPaid ? 'bg-green-500' : 'bg-red-500'
                      }`} />
                      
                      {/* Color de categoría */}
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category?.color || '#6b7280' }}
                      />
                      
                      {/* Información del gasto */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">{expense.concepto}</h4>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-sm text-gray-600">
                          <span>{expense.categoria}</span>
                          <span className="hidden sm:inline">•</span>
                          <span>{expense.metodoPago}</span>
                          <span className="hidden sm:inline">•</span>
                          <span>{new Date(expense.date.replace(/-/g, '/')).toLocaleDateString('es-ES')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 sm:space-x-4">
                      {/* Monto */}
                      <div className="text-right">
                        <p className={`text-lg font-bold ${
                          isPaid ? 'text-green-600' : 'text-red-600'
                        }`}>
                          ${Math.abs(expense.monto).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">{expense.moneda}</p>
                      </div>

                      {/* Botones de acción */}
                      <div className="flex items-center space-x-1 sm:space-x-2">
                        <button
                          onClick={() => handleEditTransaction(expense)}
                          className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-md"
                          title="Editar gasto"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDeleteTransaction(expense.id)}
                          className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-md"
                          title="Eliminar gasto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        {/* Botón de toggle */}
                        <button
                          onClick={() => handleTogglePayment(expense)}
                          className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${
                            isPaid
                              ? 'bg-green-600 text-white hover:bg-green-700'
                              : 'bg-red-600 text-white hover:bg-red-700'
                          }`}
                          title={isPaid ? 'Marcar como no pagado' : 'Marcar como pagado'}
                        >
                          {isPaid ? (
                            <>
                              <Eye className="w-4 h-4" />
                              <span className="hidden sm:inline">Pagado</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-4 h-4" />
                              <span className="hidden sm:inline">Pendiente</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Notas si existen */}
                  {expense.notas && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Notas:</span> {expense.notas}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Progreso Visual */}
      {variableExpensesThisMonth.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Progreso de Pagos</h3>
          
          <div className="space-y-4">
            {/* Barra de progreso */}
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Pagado: ${totalPaid.toLocaleString()}</span>
                <span>Pendiente: ${totalPending.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-green-500 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${totalVariable > 0 ? (totalPaid / totalVariable) * 100 : 0}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0%</span>
                <span className="font-medium">
                  {totalVariable > 0 ? ((totalPaid / totalVariable) * 100).toFixed(1) : 0}% completado
                </span>
                <span>100%</span>
              </div>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">{variableExpensesThisMonth.length}</p>
                <p className="text-sm text-gray-600">Total Gastos</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {variableExpensesThisMonth.filter(t => t.pagado === 'SI').length}
                </p>
                <p className="text-sm text-gray-600">Pagados</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">
                  {variableExpensesThisMonth.filter(t => t.pagado === 'NO').length}
                </p>
                <p className="text-sm text-gray-600">Pendientes</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-600">
                  ${variableExpensesThisMonth.length > 0 ? (totalVariable / variableExpensesThisMonth.length).toLocaleString() : '0'}
                </p>
                <p className="text-sm text-gray-600">Promedio</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Consejos */}
      <div className="card bg-orange-50 border-orange-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
              <span className="text-orange-600 text-sm font-bold">💡</span>
            </div>
          </div>
          <div>
            <h3 className="font-medium text-orange-900 mb-2">Consejos para Gastos Variables</h3>
            <ul className="text-sm text-orange-800 space-y-1">
              <li>• Registra tus gastos variables tan pronto como los realices</li>
              <li>• Categoriza correctamente para un mejor seguimiento</li>
              <li>• Revisa mensualmente para identificar patrones de gasto</li>
              <li>• Establece límites mensuales para cada categoría</li>
              <li>• Considera si algunos gastos variables pueden volverse fijos</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Formulario Universal */}
      <UniversalTransactionForm
        isOpen={showUniversalForm}
        onClose={handleCloseForm}
        onSave={handleSaveTransaction}
        transaction={editingTransaction}
        defaultType="expense"
        defaultIsFixed={false}
        title={editingTransaction ? '✏️ Editar Transacción' : '🛒 Nuevo Gasto Variable'}
      />
    </div>
  );
}