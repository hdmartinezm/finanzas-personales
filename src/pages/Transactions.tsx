import { useState } from 'react';
import { Plus, Search, Filter, Edit, Trash2, Eye, EyeOff, Calendar, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { useFinanceContext } from '../hooks/useFinanceContext';
import UniversalTransactionForm from '../components/UniversalTransactionForm';
import FixedTransactionEditor from '../components/FixedTransactionEditor';
import { Transaction } from '../types';

export default function Transactions() {
  const { 
    state, 
    addTransaction, 
    updateTransaction, 
    deleteTransaction, 
    updateFixedTransactionAmount
  } = useFinanceContext();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterFixed, setFilterFixed] = useState<'all' | 'fixed' | 'variable'>('all');
  const [filterPagado, setFilterPagado] = useState<'all' | 'SI' | 'NO'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  const [showFixedEditor, setShowFixedEditor] = useState(false);
  const [editingFixedTransaction, setEditingFixedTransaction] = useState<Transaction | undefined>();
  
  // Estados para filtros de período
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [viewMode, setViewMode] = useState<'monthly' | 'all'>('monthly');

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Función para filtrar por período
  const filterByPeriod = (transactions: Transaction[]) => {
    if (viewMode === 'all') return transactions;
    
    return transactions.filter(transaction => {
      // Arreglar el parsing de fecha - convertir YYYY-MM-DD a YYYY/MM/DD
      const dateStr = transaction.date.replace(/-/g, '/');
      const transactionDate = new Date(dateStr);
      return transactionDate.getMonth() === selectedMonth && 
             transactionDate.getFullYear() === selectedYear;
    });
  };

  const filteredTransactions = filterByPeriod(state.transactions).filter(transaction => {
    const matchesSearch = transaction.concepto.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.categoria.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || transaction.type === filterType;
    const matchesFixed = filterFixed === 'all' || 
                        (filterFixed === 'fixed' && transaction.isFixed) ||
                        (filterFixed === 'variable' && !transaction.isFixed);
    const matchesPagado = filterPagado === 'all' || transaction.pagado === filterPagado;
    
    return matchesSearch && matchesType && matchesFixed && matchesPagado;
  });

  const handleSaveTransaction = (transactionData: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      updateTransaction({ ...transactionData, id: editingTransaction.id });
      setEditingTransaction(undefined);
    } else {
      addTransaction(transactionData);
    }
  };

  const handleEditTransaction = (transaction: Transaction) => {
    if (transaction.isFixed) {
      setEditingFixedTransaction(transaction);
      setShowFixedEditor(true);
    } else {
      setEditingTransaction(transaction);
      setShowAddModal(true);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    const transaction = state.transactions.find(t => t.id === id);
    
    if (transaction?.isFixed) {
      if (confirm('¿Estás seguro de que quieres eliminar este gasto fijo? Se eliminará de todos los meses.')) {
        // Eliminar todas las instancias del gasto fijo
        const transactionsToDelete = state.transactions
          .filter(t => 
            t.isFixed && 
            t.concepto === transaction.concepto && 
            t.categoria === transaction.categoria &&
            t.type === transaction.type
          )
          .map(t => t.id);
        
        transactionsToDelete.forEach(transactionId => {
          deleteTransaction(transactionId);
        });
      }
    } else {
      if (confirm('¿Estás seguro de que quieres eliminar esta transacción?')) {
        deleteTransaction(id);
      }
    }
  };

  const handleUpdateFixedAmount = (newAmount: number) => {
    if (editingFixedTransaction) {
      updateFixedTransactionAmount(editingFixedTransaction, newAmount);
    }
  };

  const handleDeleteFixedTransaction = () => {
    if (editingFixedTransaction) {
      // Eliminar todas las instancias del gasto fijo
      const transactionsToDelete = state.transactions
        .filter(t => 
          t.isFixed && 
          t.concepto === editingFixedTransaction.concepto && 
          t.categoria === editingFixedTransaction.categoria &&
          t.type === editingFixedTransaction.type
        )
        .map(t => t.id);
      
      transactionsToDelete.forEach(transactionId => {
        deleteTransaction(transactionId);
      });
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingTransaction(undefined);
  };

  const handleCloseFixedEditor = () => {
    setShowFixedEditor(false);
    setEditingFixedTransaction(undefined);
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

  // Cálculos para el resumen
  const totalIngresos = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.monto, 0);

  const totalGastos = Math.abs(filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.monto, 0));

  const balance = totalIngresos - totalGastos;

  const pendientesPago = filteredTransactions
    .filter(t => t.pagado === 'NO' && t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.monto), 0);

  // Separar gastos fijos y variables
  const gastosFijos = Math.abs(filteredTransactions
    .filter(t => t.type === 'expense' && t.isFixed)
    .reduce((sum, t) => sum + t.monto, 0));

  const gastosVariables = Math.abs(filteredTransactions
    .filter(t => t.type === 'expense' && !t.isFixed)
    .reduce((sum, t) => sum + t.monto, 0));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">💳 Transacciones</h2>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Transacción</span>
          </button>
        </div>
      </div>

      {/* Selector de Período */}
      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-gray-500" />
              <span className="font-medium text-gray-700">Período:</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('monthly')}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  viewMode === 'monthly' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Mensual
              </button>
              <button
                onClick={() => setViewMode('all')}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  viewMode === 'all' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Todos
              </button>
            </div>
          </div>

          {viewMode === 'monthly' && (
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 rounded-md hover:bg-gray-100"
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
                className="p-2 rounded-md hover:bg-gray-100"
                title="Mes siguiente"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {viewMode === 'monthly' && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900">
                  {months[selectedMonth]} {selectedYear}
                </h3>
                <p className="text-sm text-gray-600">
                  {filteredTransactions.length} transacciones en este período
                </p>
              </div>
              
              <div className="text-sm text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Settings className="w-4 h-4" />
                  <span>Los gastos fijos están disponibles para todo el año</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar transacciones..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10 w-full"
            />
          </div>
          
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="input"
          >
            <option value="all">Todos los tipos</option>
            <option value="income">Ingresos</option>
            <option value="expense">Gastos</option>
          </select>

          <select
            value={filterFixed}
            onChange={(e) => setFilterFixed(e.target.value as any)}
            className="input"
          >
            <option value="all">Fijos y Variables</option>
            <option value="fixed">Solo Fijos</option>
            <option value="variable">Solo Variables</option>
          </select>

          <select
            value={filterPagado}
            onChange={(e) => setFilterPagado(e.target.value as any)}
            className="input"
          >
            <option value="all">Todos los estados</option>
            <option value="SI">Pagados</option>
            <option value="NO">Pendientes</option>
          </select>

          <div className="flex items-center text-sm text-gray-600">
            <Filter className="w-4 h-4 mr-2" />
            {filteredTransactions.length} resultados
          </div>
        </div>
      </div>

      {/* Resumen del período */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="card">
          <div className="text-center">
            <p className="text-sm text-gray-600">Ingresos</p>
            <p className="text-xl font-bold text-green-600">
              ${totalIngresos.toLocaleString()}
            </p>
          </div>
        </div>
        
        <div className="card">
          <div className="text-center">
            <p className="text-sm text-gray-600">Gastos Fijos</p>
            <p className="text-xl font-bold text-red-600">
              ${gastosFijos.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="card">
          <div className="text-center">
            <p className="text-sm text-gray-600">Gastos Variables</p>
            <p className="text-xl font-bold text-orange-600">
              ${gastosVariables.toLocaleString()}
            </p>
          </div>
        </div>
        
        <div className="card">
          <div className="text-center">
            <p className="text-sm text-gray-600">Total Gastos</p>
            <p className="text-xl font-bold text-red-600">
              ${totalGastos.toLocaleString()}
            </p>
          </div>
        </div>
        
        <div className="card">
          <div className="text-center">
            <p className="text-sm text-gray-600">Balance</p>
            <p className={`text-xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${balance.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="card">
          <div className="text-center">
            <p className="text-sm text-gray-600">Por Pagar</p>
            <p className="text-xl font-bold text-yellow-600">
              ${pendientesPago.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Lista de transacciones */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {viewMode === 'monthly' 
              ? `Transacciones de ${months[selectedMonth]} ${selectedYear}`
              : 'Todas las Transacciones'
            }
          </h3>
          <div className="text-sm text-gray-500">
            {filteredTransactions.length} transacciones
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Concepto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoría
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Monto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Método
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <Calendar className="w-12 h-12 text-gray-300 mb-2" />
                      <p>No hay transacciones en este período</p>
                      <p className="text-sm">Agrega una nueva transacción para comenzar</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction) => {
                  const category = state.categories.find(cat => cat.name === transaction.categoria);
                  return (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(transaction.date.replace(/-/g, '/')).toLocaleDateString('es-ES')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {transaction.concepto}
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          {transaction.isFixed && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                              Fijo
                            </span>
                          )}
                          <span className="text-xs text-gray-500">{transaction.moneda}</span>
                          {transaction.notas && (
                            <span className="text-xs text-gray-400" title={transaction.notas}>
                              📝
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div 
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: category?.color || '#6b7280' }}
                          />
                          <span className="text-sm text-gray-900">{transaction.categoria}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <span className={transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                          {transaction.type === 'income' ? '+' : ''}${Math.abs(transaction.monto).toLocaleString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {transaction.metodoPago}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {transaction.pagado === 'SI' ? (
                            <Eye className="w-4 h-4 text-green-500 mr-1" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-red-500 mr-1" />
                          )}
                          <span className={`text-sm ${
                            transaction.pagado === 'SI' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {transaction.pagado === 'SI' ? 'Pagado' : 'Pendiente'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => handleEditTransaction(transaction)}
                            className="text-blue-600 hover:text-blue-900"
                            title={transaction.isFixed ? "Editar gasto fijo" : "Editar transacción"}
                          >
                            {transaction.isFixed ? <Settings className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
                          </button>
                          <button 
                            onClick={() => handleDeleteTransaction(transaction.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Formulario de transacción normal */}
      <UniversalTransactionForm
        isOpen={showAddModal}
        onClose={handleCloseModal}
        onSave={handleSaveTransaction}
        transaction={editingTransaction}
      />

      {/* Editor de gastos fijos */}
      {editingFixedTransaction && (
        <FixedTransactionEditor
          isOpen={showFixedEditor}
          onClose={handleCloseFixedEditor}
          onSave={handleUpdateFixedAmount}
          onDelete={handleDeleteFixedTransaction}
          transaction={editingFixedTransaction}
        />
      )}
    </div>
  );
}