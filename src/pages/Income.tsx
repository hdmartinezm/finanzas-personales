import { useState } from 'react';
import { Calendar, CheckCircle, XCircle, AlertCircle, Eye, EyeOff, Plus, Edit, Trash2, TrendingUp } from 'lucide-react';
import { useFinanceContext } from '../hooks/useFinanceContext';
import { Transaction } from '../types';
import UniversalTransactionForm from '../components/UniversalTransactionForm';

export default function Income() {
  const { state, updateTransaction, deleteTransaction, addTransaction } = useFinanceContext();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showUniversalForm, setShowUniversalForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Filtrar ingresos del mes seleccionado
  const incomeThisMonth = state.transactions.filter(transaction => {
    // Arreglar el parsing de fecha - convertir YYYY-MM-DD a YYYY/MM/DD
    const dateStr = transaction.date.replace(/-/g, '/');
    const transactionDate = new Date(dateStr);
    const transactionMonth = transactionDate.getMonth();
    const transactionYear = transactionDate.getFullYear();
    
    return transaction.type === 'income' &&
           transactionMonth === selectedMonth && 
           transactionYear === selectedYear;
  });

  // Separar ingresos fijos y variables
  const fixedIncomeThisMonth = incomeThisMonth.filter(t => t.isFixed);
  const variableIncomeThisMonth = incomeThisMonth.filter(t => !t.isFixed);

  // Calcular totales
  const totalIncome = incomeThisMonth.reduce((sum, t) => sum + t.monto, 0);
  const totalReceived = incomeThisMonth
    .filter(t => t.pagado === 'SI')
    .reduce((sum, t) => sum + t.monto, 0);
  const totalPending = incomeThisMonth
    .filter(t => t.pagado === 'NO')
    .reduce((sum, t) => sum + t.monto, 0);

  const fixedIncome = fixedIncomeThisMonth.reduce((sum, t) => sum + t.monto, 0);
  const variableIncome = variableIncomeThisMonth.reduce((sum, t) => sum + t.monto, 0);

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
    if (confirm('¿Estás seguro de que quieres eliminar este ingreso?')) {
      deleteTransaction(id);
    }
  };

  const handleSaveTransaction = async (transactionData: Omit<Transaction, 'id'>) => {
    try {
      if (editingTransaction) {
        await updateTransaction({ ...transactionData, id: editingTransaction.id });
      } else {
        await addTransaction(transactionData);
      }
      
      setEditingTransaction(undefined);
      setShowUniversalForm(false);
    } catch (error) {
      console.error('❌ Error en handleSaveTransaction (Income):', error);
    }
  };

  const handleCloseForm = () => {
    setShowUniversalForm(false);
    setEditingTransaction(undefined);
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
        <h2 className="text-2xl font-bold text-gray-900">💰 Ingresos</h2>
        <button 
          onClick={handleAddTransaction}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Ingreso</span>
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
              <p className="text-sm font-medium text-gray-600">Total Ingresos</p>
              <p className="text-2xl font-bold text-green-600">
                ${totalIncome.toLocaleString()}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700">Recibido</p>
              <p className="text-2xl font-bold text-green-600">
                ${totalReceived.toLocaleString()}
              </p>
              <p className="text-sm text-green-600">
                {totalIncome > 0 ? ((totalReceived / totalIncome) * 100).toFixed(1) : 0}% del total
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-700">Por Recibir</p>
              <p className="text-2xl font-bold text-yellow-600">
                ${totalPending.toLocaleString()}
              </p>
              <p className="text-sm text-yellow-600">
                {totalIncome > 0 ? ((totalPending / totalIncome) * 100).toFixed(1) : 0}% del total
              </p>
            </div>
            <XCircle className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Ingresos Fijos vs Variables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700">Ingresos Fijos</p>
              <p className="text-2xl font-bold text-blue-600">
                ${fixedIncome.toLocaleString()}
              </p>
              <p className="text-sm text-blue-600">
                {fixedIncomeThisMonth.length} ingresos recurrentes
              </p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-sm font-bold">F</span>
            </div>
          </div>
        </div>

        <div className="card bg-purple-50 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-700">Ingresos Variables</p>
              <p className="text-2xl font-bold text-purple-600">
                ${variableIncome.toLocaleString()}
              </p>
              <p className="text-sm text-purple-600">
                {variableIncomeThisMonth.length} ingresos adicionales
              </p>
            </div>
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <span className="text-purple-600 text-sm font-bold">V</span>
            </div>
          </div>
        </div>
      </div>

      {/* Alerta si hay ingresos pendientes */}
      {totalPending > 0 && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 mt-1" />
            <div>
              <h3 className="font-medium text-yellow-900 mb-2">⚠️ Ingresos Pendientes</h3>
              <p className="text-sm text-yellow-800">
                Tienes <span className="font-bold">${totalPending.toLocaleString()}</span> en ingresos pendientes de recibir.
                Revisa la lista a continuación y marca como recibidos los que ya hayas cobrado.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Ingresos */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Ingresos - {months[selectedMonth]} {selectedYear}
          </h3>
          <div className="text-sm text-gray-500">
            {incomeThisMonth.length} ingresos
          </div>
        </div>

        {incomeThisMonth.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay ingresos</h3>
            <p className="text-gray-600 mb-4">
              No se encontraron ingresos para este período.
            </p>
            <button 
              onClick={handleAddTransaction}
              className="btn-primary"
            >
              Agregar Primer Ingreso
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {incomeThisMonth.map((income) => {
              const category = state.categories.find(cat => cat.name === income.categoria);
              const isReceived = income.pagado === 'SI';
              
              return (
                <div 
                  key={income.id} 
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    isReceived 
                      ? 'bg-green-50 border-green-200 hover:bg-green-100' 
                      : 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {/* Indicador de estado */}
                      <div className={`w-4 h-4 rounded-full ${
                        isReceived ? 'bg-green-500' : 'bg-yellow-500'
                      }`} />
                      
                      {/* Indicador de tipo */}
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        income.isFixed 
                          ? 'bg-blue-100 text-blue-600' 
                          : 'bg-purple-100 text-purple-600'
                      }`}>
                        {income.isFixed ? 'F' : 'V'}
                      </div>
                      
                      {/* Color de categoría */}
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category?.color || '#10b981' }}
                      />
                      
                      {/* Información del ingreso */}
                      <div>
                        <h4 className="font-medium text-gray-900">{income.concepto}</h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>{income.categoria}</span>
                          <span>•</span>
                          <span>{income.metodoPago}</span>
                          <span>•</span>
                          <span>{new Date(income.date.replace(/-/g, '/')).toLocaleDateString('es-ES')}</span>
                          {income.isFixed && (
                            <>
                              <span>•</span>
                              <span className="text-blue-600 font-medium">Recurrente</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      {/* Monto */}
                      <div className="text-right">
                        <p className={`text-lg font-bold ${
                          isReceived ? 'text-green-600' : 'text-yellow-600'
                        }`}>
                          ${income.monto.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">{income.moneda}</p>
                      </div>

                      {/* Botones de acción */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditTransaction(income)}
                          className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-md"
                          title="Editar ingreso"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDeleteTransaction(income.id)}
                          className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-md"
                          title="Eliminar ingreso"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        {/* Botón de toggle */}
                        <button
                          onClick={() => handleTogglePayment(income)}
                          className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                            isReceived
                              ? 'bg-green-600 text-white hover:bg-green-700'
                              : 'bg-yellow-600 text-white hover:bg-yellow-700'
                          }`}
                          title={isReceived ? 'Marcar como no recibido' : 'Marcar como recibido'}
                        >
                          {isReceived ? (
                            <>
                              <Eye className="w-4 h-4" />
                              <span>Recibido</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-4 h-4" />
                              <span>Pendiente</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Notas si existen */}
                  {income.notas && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Notas:</span> {income.notas}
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
      {incomeThisMonth.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Progreso de Ingresos</h3>
          
          <div className="space-y-4">
            {/* Barra de progreso */}
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Recibido: ${totalReceived.toLocaleString()}</span>
                <span>Pendiente: ${totalPending.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-green-500 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${totalIncome > 0 ? (totalReceived / totalIncome) * 100 : 0}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0%</span>
                <span className="font-medium">
                  {totalIncome > 0 ? ((totalReceived / totalIncome) * 100).toFixed(1) : 0}% recibido
                </span>
                <span>100%</span>
              </div>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{incomeThisMonth.length}</p>
                <p className="text-sm text-gray-600">Total Ingresos</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{fixedIncomeThisMonth.length}</p>
                <p className="text-sm text-gray-600">Fijos</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{variableIncomeThisMonth.length}</p>
                <p className="text-sm text-gray-600">Variables</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-600">
                  ${incomeThisMonth.length > 0 ? (totalIncome / incomeThisMonth.length).toLocaleString() : '0'}
                </p>
                <p className="text-sm text-gray-600">Promedio</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Consejos */}
      <div className="card bg-green-50 border-green-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-600 text-sm font-bold">💡</span>
            </div>
          </div>
          <div>
            <h3 className="font-medium text-green-900 mb-2">Consejos para Gestión de Ingresos</h3>
            <ul className="text-sm text-green-800 space-y-1">
              <li>• Registra todos tus ingresos tan pronto como los recibas</li>
              <li>• Separa ingresos fijos (salario) de variables (freelance, bonos)</li>
              <li>• Planifica tus gastos basándote en ingresos confirmados</li>
              <li>• Considera diversificar tus fuentes de ingresos</li>
              <li>• Revisa mensualmente el cumplimiento de tus ingresos esperados</li>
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
        defaultType="income"
        defaultIsFixed={false}
        title={editingTransaction ? '✏️ Editar Ingreso' : '💰 Nuevo Ingreso'}
      />
    </div>
  );
}