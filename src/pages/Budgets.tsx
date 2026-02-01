import { useState } from 'react';
import { AlertCircle, CheckCircle, TrendingUp, Plus, Edit, Trash2 } from 'lucide-react';
import { useFinanceContext } from '../hooks/useFinanceContext';
import BudgetForm from '../components/BudgetForm';
import { Budget } from '../types';

export default function Budgets() {
  const { state, deleteBudget } = useFinanceContext();
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | undefined>();

  // Calcular datos de presupuestos con gastos reales
  const budgetStatus = state.budgets.map(budget => {
    const category = state.categories.find(cat => cat.id === budget.categoryId);
    const spent = Math.abs(state.transactions
      .filter(t => t.categoria === category?.name && t.type === 'expense')
      .reduce((sum, t) => sum + t.monto, 0));
    
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
    const remaining = budget.amount - spent;
    
    return {
      ...budget,
      categoryName: category?.name || '',
      color: category?.color || '#6b7280',
      spent,
      percentage: Math.min(percentage, 100),
      remaining,
      status: percentage > 100 ? 'over' : percentage > 80 ? 'warning' : 'good'
    };
  });

  const totalBudget = budgetStatus.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgetStatus.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalBudget - totalSpent;

  const handleEditBudget = (budget: Budget) => {
    setEditingBudget(budget);
    setShowBudgetForm(true);
  };

  const handleDeleteBudget = (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este presupuesto?')) {
      deleteBudget(id);
    }
  };

  const handleCloseForm = () => {
    setShowBudgetForm(false);
    setEditingBudget(undefined);
  };

  // Categorías sin presupuesto
  const categoriesWithoutBudget = state.categories
    .filter(cat => cat.type === 'expense')
    .filter(cat => !state.budgets.some(budget => budget.categoryId === cat.id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">📊 Presupuestos</h2>
        <button 
          onClick={() => setShowBudgetForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Presupuesto</span>
        </button>
      </div>

      {/* Alertas */}
      {budgetStatus.some(b => b.status === 'over' || b.status === 'warning') && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 mt-1" />
            <div>
              <h3 className="font-medium text-yellow-900 mb-2">⚠️ Presupuestos que Requieren Atención</h3>
              <ul className="text-sm text-yellow-800 space-y-1">
                {budgetStatus
                  .filter(b => b.status === 'over' || b.status === 'warning')
                  .map(budget => (
                    <li key={budget.id}>
                      • <span className="font-medium">{budget.categoryName}</span>: 
                      {budget.status === 'over' 
                        ? ` Excedido por $${Math.abs(budget.remaining).toLocaleString()} (${budget.percentage.toFixed(1)}%)`
                        : ` ${budget.percentage.toFixed(1)}% utilizado`
                      }
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Resumen general */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Presupuesto Total</p>
              <p className="text-2xl font-bold text-blue-600">
                ${totalBudget.toLocaleString()}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Gastado</p>
              <p className="text-2xl font-bold text-red-600">
                ${totalSpent.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500">
                {totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0}% del total
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
              <span className="text-red-600 font-bold">-</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Disponible</p>
              <p className={`text-2xl font-bold ${totalRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${totalRemaining.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500">
                {totalBudget > 0 ? ((totalRemaining / totalBudget) * 100).toFixed(1) : 0}% restante
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-green-600 font-bold">+</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de presupuestos */}
      {budgetStatus.length > 0 ? (
        <div className="card">
          <h3 className="text-lg font-semibold mb-6">Presupuestos por Categoría</h3>
          <div className="space-y-6">
            {budgetStatus.map((budget) => (
              <div key={budget.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: budget.color }}
                    />
                    <h4 className="font-medium text-gray-900">{budget.categoryName}</h4>
                    {budget.status === 'good' && <CheckCircle className="w-5 h-5 text-green-500" />}
                    {budget.status === 'warning' && <AlertCircle className="w-5 h-5 text-yellow-500" />}
                    {budget.status === 'over' && <AlertCircle className="w-5 h-5 text-red-500" />}
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        ${budget.spent.toLocaleString()} / ${budget.amount.toLocaleString()}
                      </p>
                      <p className={`text-sm ${budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {budget.remaining >= 0 ? 'Disponible: ' : 'Excedido: '}
                        ${Math.abs(budget.remaining).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEditBudget(budget)}
                        className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-md"
                        title="Editar presupuesto"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteBudget(budget.id)}
                        className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-md"
                        title="Eliminar presupuesto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Barra de progreso */}
                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                  <div 
                    className={`h-3 rounded-full transition-all duration-300 ${
                      budget.status === 'good' ? 'bg-green-500' :
                      budget.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                  />
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                  <span>0%</span>
                  <span className="font-medium">{budget.percentage.toFixed(1)}%</span>
                  <span>100%</span>
                </div>

                {/* Información adicional */}
                <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Período</p>
                    <p className="font-medium capitalize">{budget.period === 'monthly' ? 'Mensual' : 'Anual'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Estado</p>
                    <p className={`font-medium ${
                      budget.status === 'good' ? 'text-green-600' :
                      budget.status === 'warning' ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {budget.status === 'good' ? 'En control' :
                       budget.status === 'warning' ? 'Atención' : 'Excedido'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay presupuestos configurados</h3>
            <p className="text-gray-600 mb-4">
              Crea tu primer presupuesto para comenzar a controlar tus gastos
            </p>
            <button 
              onClick={() => setShowBudgetForm(true)}
              className="btn-primary"
            >
              Crear Primer Presupuesto
            </button>
          </div>
        </div>
      )}

      {/* Sugerencias de categorías sin presupuesto */}
      {categoriesWithoutBudget.length > 0 && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Plus className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <div>
              <h3 className="font-medium text-blue-900 mb-2">Categorías sin Presupuesto</h3>
              <p className="text-sm text-blue-800 mb-3">
                Considera crear presupuestos para estas categorías:
              </p>
              <div className="flex flex-wrap gap-2">
                {categoriesWithoutBudget.map(category => (
                  <span 
                    key={category.id}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-white text-blue-800 border border-blue-200"
                  >
                    <div 
                      className="w-2 h-2 rounded-full mr-2"
                      style={{ backgroundColor: category.color }}
                    />
                    {category.name}
                  </span>
                ))}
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
            <h3 className="font-medium text-green-900 mb-2">Consejos para Presupuestos Efectivos</h3>
            <ul className="text-sm text-green-800 space-y-1">
              <li>• Revisa y ajusta tus presupuestos mensualmente según tus patrones reales de gasto</li>
              <li>• Usa la regla 50/30/20: 50% necesidades, 30% deseos, 20% ahorros</li>
              <li>• Establece alertas cuando alcances el 80% de cualquier presupuesto</li>
              <li>• Incluye un margen del 5-10% para gastos imprevistos en cada categoría</li>
              <li>• Prioriza presupuestos para gastos fijos antes que variables</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Formulario de presupuesto */}
      <BudgetForm
        isOpen={showBudgetForm}
        onClose={handleCloseForm}
        budget={editingBudget}
      />
    </div>
  );
}