import { useState } from 'react';
import { Calendar, DollarSign, CheckCircle, XCircle, AlertCircle, Eye, EyeOff, Plus, Trash2, ArrowUpDown, ArrowUp, ArrowDown, Edit } from 'lucide-react';
import { useFinanceContext } from '../hooks/useFinanceContext';
import { Transaction } from '../types';
import UniversalTransactionForm from '../components/UniversalTransactionForm';

type SortOrder = 'none' | 'asc' | 'desc';

export default function FixedExpenses() {
  const { state, updateTransaction, addFixedExpenseFromMonth, deleteFixedExpenseFromMonth, addCategory, addTransaction } = useFinanceContext();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showAddForm, setShowAddForm] = useState(false);
  const [showNewCategoryForm, setShowNewCategoryForm] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('none');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);
  const [showUniversalForm, setShowUniversalForm] = useState(false);
  const [newExpense, setNewExpense] = useState({
    concepto: '',
    monto: '',
    categoria: 'Otros',
    metodoPago: 'Transferencia' as const,
    notas: ''
  });
  const [newCategory, setNewCategory] = useState({
    name: '',
    color: '#6b7280'
  });

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Filtrar gastos fijos del mes seleccionado
  const fixedExpensesThisMonth = state.transactions.filter(transaction => {
    // Arreglar el parsing de fecha - convertir YYYY-MM-DD a YYYY/MM/DD
    const dateStr = transaction.date.replace(/-/g, '/');
    const transactionDate = new Date(dateStr);
    const transactionMonth = transactionDate.getMonth();
    const transactionYear = transactionDate.getFullYear();
    
    return transaction.isFixed && 
           transaction.type === 'expense' &&
           transactionMonth === selectedMonth && 
           transactionYear === selectedYear;
  });

  // Aplicar ordenamiento por monto
  const sortedFixedExpenses = [...fixedExpensesThisMonth].sort((a, b) => {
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
  const totalFixed = Math.abs(fixedExpensesThisMonth.reduce((sum, t) => sum + t.monto, 0));
  const totalPaid = Math.abs(fixedExpensesThisMonth
    .filter(t => t.pagado === 'SI')
    .reduce((sum, t) => sum + t.monto, 0));
  const totalPending = Math.abs(fixedExpensesThisMonth
    .filter(t => t.pagado === 'NO')
    .reduce((sum, t) => sum + t.monto, 0));

  const handleTogglePayment = (transaction: Transaction) => {
    const newStatus = transaction.pagado === 'SI' ? 'NO' : 'SI';
    updateTransaction({
      ...transaction,
      pagado: newStatus
    });
  };

  const handleAddFixedExpenseOld = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevenir envíos múltiples
    if (isSubmitting) {
      console.warn('⚠️ Form submission already in progress, ignoring duplicate submit');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      if (!newExpense.concepto.trim() || !newExpense.monto) {
        alert('Por favor completa todos los campos requeridos');
        return;
      }

      const amount = parseFloat(newExpense.monto);
      if (isNaN(amount) || amount <= 0) {
        alert('Por favor ingresa un monto válido mayor a 0');
        return;
      }

      console.log('📝 Adding fixed expense:', newExpense.concepto);

      const expenseData = {
        concepto: newExpense.concepto.trim(),
        monto: -Math.abs(amount), // Asegurar que sea negativo
        categoria: newExpense.categoria,
        moneda: 'MXN' as const,
        metodoPago: newExpense.metodoPago,
        pagado: 'NO' as const,
        type: 'expense' as const,
        isFixed: true,
        date: '', // Se generará automáticamente
        notas: newExpense.notas.trim()
      };

      // Agregar desde el mes actual hacia adelante
      addFixedExpenseFromMonth(expenseData, selectedYear, selectedMonth);
      
      // Limpiar formulario
      setNewExpense({
        concepto: '',
        monto: '',
        categoria: 'Otros',
        metodoPago: 'Transferencia',
        notas: ''
      });
      setShowAddForm(false);
      
      console.log('✅ Fixed expense added successfully');
    } catch (error) {
      console.error('❌ Error adding fixed expense:', error);
    } finally {
      // Permitir nuevos envíos después de un pequeño delay
      setTimeout(() => {
        setIsSubmitting(false);
      }, 1000);
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newCategory.name.trim()) {
      alert('Por favor ingresa un nombre para la categoría');
      return;
    }

    // Verificar que no exista ya una categoría con ese nombre
    const existingCategory = state.categories.find(
      cat => cat.name.toLowerCase() === newCategory.name.trim().toLowerCase()
    );
    
    if (existingCategory) {
      alert('Ya existe una categoría con ese nombre');
      return;
    }

    const categoryData = {
      name: newCategory.name.trim(),
      type: 'expense' as const,
      color: newCategory.color
    };

    addCategory(categoryData);
    
    // Seleccionar la nueva categoría en el formulario de gastos
    setNewExpense({...newExpense, categoria: newCategory.name.trim()});
    
    // Limpiar formulario de categoría
    setNewCategory({
      name: '',
      color: '#6b7280'
    });
    setShowNewCategoryForm(false);
  };

  const handleDeleteFixedExpense = (transaction: Transaction) => {
    const confirmDelete = window.confirm(
      `¿Estás seguro de que quieres eliminar "${transaction.concepto}" desde ${months[selectedMonth]} ${selectedYear} en adelante?\n\nEsto eliminará este gasto fijo del mes actual y todos los meses futuros, pero mantendrá los registros de meses anteriores.`
    );
    
    if (confirmDelete) {
      deleteFixedExpenseFromMonth(transaction, selectedYear, selectedMonth);
    }
  };

  const handleEditFixedExpense = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowUniversalForm(true);
  };

  const handleAddFixedExpense = () => {
    setEditingTransaction(undefined);
    setShowUniversalForm(true);
  };

  const handleSaveTransaction = (transactionData: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      // Editando transacción existente
      updateTransaction({ ...transactionData, id: editingTransaction.id });
    } else {
      // Agregando nueva transacción
      if (transactionData.isFixed && transactionData.type === 'expense') {
        // Si es gasto fijo, usar la función específica
        addFixedExpenseFromMonth(transactionData, selectedYear, selectedMonth);
      } else {
        // Si cambió a variable o ingreso, usar addTransaction normal
        addTransaction(transactionData);
      }
    }
    setEditingTransaction(undefined);
    setShowUniversalForm(false);
  };

  const handleCloseUniversalForm = () => {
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
        <h2 className="text-2xl font-bold text-gray-900">🏠 Gastos Fijos</h2>
        <div className="text-sm text-gray-600">
          Gestiona el estado de pago de tus gastos fijos mensuales
        </div>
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
              <p className="text-sm font-medium text-gray-600">Total Gastos Fijos</p>
              <p className="text-2xl font-bold text-blue-600">
                ${totalFixed.toLocaleString()}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-blue-600" />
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
                {totalFixed > 0 ? ((totalPaid / totalFixed) * 100).toFixed(1) : 0}% del total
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
                {totalFixed > 0 ? ((totalPending / totalFixed) * 100).toFixed(1) : 0}% del total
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
                Tienes <span className="font-bold">${totalPending.toLocaleString()}</span> en gastos fijos pendientes de pago.
                Revisa la lista a continuación y marca como pagados los que ya hayas cubierto.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Formulario para Agregar Gasto Fijo */}
      {showAddForm && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-blue-900">➕ Agregar Nuevo Gasto Fijo</h3>
            <button
              onClick={() => setShowAddForm(false)}
              className="text-blue-600 hover:text-blue-800"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleAddFixedExpenseOld} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Concepto *
                </label>
                <input
                  type="text"
                  value={newExpense.concepto}
                  onChange={(e) => setNewExpense({...newExpense, concepto: e.target.value})}
                  className="input"
                  placeholder="Ej: Seguro de vida"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Monto Mensual *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={newExpense.monto}
                  onChange={(e) => setNewExpense({...newExpense, monto: e.target.value})}
                  className="input"
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Categoría
                </label>
                <div className="flex space-x-2">
                  <select
                    value={newExpense.categoria}
                    onChange={(e) => setNewExpense({...newExpense, categoria: e.target.value})}
                    className="input flex-1"
                  >
                    {state.categories.filter(cat => cat.type === 'expense').map(category => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowNewCategoryForm(true)}
                    className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    title="Agregar nueva categoría"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Método de Pago
                </label>
                <select
                  value={newExpense.metodoPago}
                  onChange={(e) => setNewExpense({...newExpense, metodoPago: e.target.value as any})}
                  className="input"
                >
                  <option value="Transferencia">Transferencia</option>
                  <option value="TC">Tarjeta de Crédito</option>
                  <option value="Domiciliacion">Domiciliación</option>
                  <option value="Efectivo">Efectivo</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-blue-900 mb-1">
                Notas (opcional)
              </label>
              <textarea
                value={newExpense.notas}
                onChange={(e) => setNewExpense({...newExpense, notas: e.target.value})}
                className="input"
                rows={2}
                placeholder="Información adicional sobre este gasto fijo..."
              />
            </div>
            
            <div className="bg-blue-100 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>📅 Importante:</strong> Este gasto fijo se agregará desde <strong>{months[selectedMonth]} {selectedYear}</strong> hasta 
                diciembre del mismo año. Aparecerá automáticamente en todos los meses futuros.
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`btn-primary flex items-center space-x-2 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Plus className="w-4 h-4" />
                <span>{isSubmitting ? 'Agregando...' : 'Agregar Gasto Fijo'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="btn-secondary"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Formulario para Agregar Nueva Categoría */}
      {showNewCategoryForm && (
        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-green-900">🏷️ Agregar Nueva Categoría</h3>
            <button
              onClick={() => setShowNewCategoryForm(false)}
              className="text-green-600 hover:text-green-800"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleAddCategory} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-green-900 mb-1">
                  Nombre de la Categoría *
                </label>
                <input
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                  className="input"
                  placeholder="Ej: Entretenimiento, Salud, etc."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-green-900 mb-1">
                  Color
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={newCategory.color}
                    onChange={(e) => setNewCategory({...newCategory, color: e.target.value})}
                    className="w-12 h-10 rounded border border-gray-300"
                  />
                  <input
                    type="text"
                    value={newCategory.color}
                    onChange={(e) => setNewCategory({...newCategory, color: e.target.value})}
                    className="input flex-1"
                    placeholder="#6b7280"
                  />
                </div>
              </div>
            </div>
            
            <div className="bg-green-100 p-3 rounded-lg">
              <p className="text-sm text-green-800">
                <strong>📝 Nota:</strong> Esta nueva categoría estará disponible para todos los tipos de gastos 
                (fijos, variables, etc.) y se guardará permanentemente en tu aplicación.
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Crear Categoría</span>
              </button>
              <button
                type="button"
                onClick={() => setShowNewCategoryForm(false)}
                className="btn-secondary"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Gastos Fijos */}
      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Gastos Fijos - {months[selectedMonth]} {selectedYear}
          </h3>
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
            <div className="text-sm text-gray-500">
              {fixedExpensesThisMonth.length} gastos fijos
            </div>
            
            {/* Botón de ordenamiento */}
            {fixedExpensesThisMonth.length > 1 && (
              <button
                onClick={toggleSortOrder}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortOrder !== 'none' 
                    ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title={getSortText()}
              >
                {getSortIcon()}
                <span className="hidden sm:inline">{getSortText()}</span>
                <span className="sm:hidden">Ordenar</span>
              </button>
            )}
            
            {!showAddForm && (
              <button
                onClick={handleAddFixedExpense}
                className="btn-primary flex items-center space-x-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar Gasto Fijo</span>
              </button>
            )}
          </div>
        </div>

        {/* Indicador de ordenamiento activo */}
        {sortOrder !== 'none' && fixedExpensesThisMonth.length > 1 && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-2 text-sm text-blue-800">
              {getSortIcon()}
              <span>
                Ordenado por monto: <strong>{getSortText().toLowerCase()}</strong>
              </span>
              <button
                onClick={() => setSortOrder('none')}
                className="ml-2 text-blue-600 hover:text-blue-800 underline"
              >
                Quitar orden
              </button>
            </div>
          </div>
        )}

        {fixedExpensesThisMonth.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay gastos fijos</h3>
            <p className="text-gray-600">
              No se encontraron gastos fijos para este período.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedFixedExpenses.map((expense) => {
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

                      {/* Botón de editar */}
                      <button
                        onClick={() => handleEditFixedExpense(expense)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                        title={`Editar "${expense.concepto}"`}
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      {/* Botón de eliminar */}
                      <button
                        onClick={() => handleDeleteFixedExpense(expense)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors duration-200"
                        title={`Eliminar "${expense.concepto}" desde este mes en adelante`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
      {fixedExpensesThisMonth.length > 0 && (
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
                  style={{ width: `${totalFixed > 0 ? (totalPaid / totalFixed) * 100 : 0}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0%</span>
                <span className="font-medium">
                  {totalFixed > 0 ? ((totalPaid / totalFixed) * 100).toFixed(1) : 0}% completado
                </span>
                <span>100%</span>
              </div>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{fixedExpensesThisMonth.length}</p>
                <p className="text-sm text-gray-600">Total Gastos</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {fixedExpensesThisMonth.filter(t => t.pagado === 'SI').length}
                </p>
                <p className="text-sm text-gray-600">Pagados</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">
                  {fixedExpensesThisMonth.filter(t => t.pagado === 'NO').length}
                </p>
                <p className="text-sm text-gray-600">Pendientes</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-600">
                  ${(totalFixed / fixedExpensesThisMonth.length).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">Promedio</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Consejos */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-sm font-bold">💡</span>
            </div>
          </div>
          <div>
            <h3 className="font-medium text-blue-900 mb-2">Consejos para Gastos Fijos</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Marca como pagados los gastos tan pronto como los cubras</li>
              <li>• Revisa esta sección al inicio de cada mes para planificar tus pagos</li>
              <li>• Usa "Agregar Gasto Fijo" para crear nuevos gastos recurrentes</li>
              <li>• Los gastos fijos nuevos se aplican desde el mes actual hacia adelante</li>
              <li>• Al eliminar un gasto fijo, se borra desde el mes actual en adelante</li>
              <li>• Los registros de meses anteriores siempre se mantienen</li>
              <li>• Puedes crear nuevas categorías usando el botón "+" junto al selector</li>
              <li>• La categoría "Otros" está disponible para gastos que no encajen en las demás</li>
              <li>• Considera automatizar pagos para gastos recurrentes</li>
              <li>• Mantén un fondo separado para cubrir todos los gastos fijos del mes</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Formulario Universal */}
      <UniversalTransactionForm
        isOpen={showUniversalForm}
        onClose={handleCloseUniversalForm}
        onSave={handleSaveTransaction}
        transaction={editingTransaction}
        defaultType="expense"
        defaultIsFixed={true}
        title={editingTransaction ? '✏️ Editar Transacción' : '🏠 Nuevo Gasto Fijo'}
      />
    </div>
  );
}

