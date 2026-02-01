import { useState } from 'react';
import { Plus, Target, Calendar, DollarSign, TrendingUp, Edit, Trash2, PlusCircle, X } from 'lucide-react';
import { useFinanceContext } from '../hooks/useFinanceContext';
import GoalForm from '../components/GoalForm';
import { FinancialGoal } from '../types';

export default function Goals() {
  const { state, deleteGoal, updateGoal } = useFinanceContext();
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | undefined>();
  const [showAddFundsModal, setShowAddFundsModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<FinancialGoal | undefined>();
  const [addFundsAmount, setAddFundsAmount] = useState(0);

  const totalTargetAmount = state.goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalCurrentAmount = state.goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const overallProgress = totalTargetAmount > 0 ? (totalCurrentAmount / totalTargetAmount) * 100 : 0;

  const getTimeRemaining = (deadline: string) => {
    const now = new Date();
    const target = new Date(deadline);
    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Vencido';
    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return '1 día';
    if (diffDays < 30) return `${diffDays} días`;
    if (diffDays < 365) return `${Math.ceil(diffDays / 30)} meses`;
    return `${Math.ceil(diffDays / 365)} años`;
  };

  const getMonthlyRequired = (goal: FinancialGoal) => {
    const remaining = goal.targetAmount - goal.currentAmount;
    if (remaining <= 0) return 0;
    
    const deadline = new Date(goal.deadline);
    const now = new Date();
    const monthsRemaining = Math.max(1, Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30)));
    return remaining / monthsRemaining;
  };

  const handleEditGoal = (goal: FinancialGoal) => {
    setEditingGoal(goal);
    setShowGoalForm(true);
  };

  const handleDeleteGoal = (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta meta?')) {
      deleteGoal(id);
    }
  };

  const handleAddFunds = (goal: FinancialGoal) => {
    setSelectedGoal(goal);
    setAddFundsAmount(0);
    setShowAddFundsModal(true);
  };

  const handleSaveAddFunds = () => {
    if (selectedGoal && addFundsAmount > 0) {
      const newCurrentAmount = Math.min(
        selectedGoal.currentAmount + addFundsAmount,
        selectedGoal.targetAmount
      );
      
      updateGoal({
        ...selectedGoal,
        currentAmount: newCurrentAmount
      });
      
      setShowAddFundsModal(false);
      setSelectedGoal(undefined);
      setAddFundsAmount(0);
    }
  };

  const handleCloseForm = () => {
    setShowGoalForm(false);
    setEditingGoal(undefined);
  };

  // Clasificar metas por estado
  const completedGoals = state.goals.filter(g => g.currentAmount >= g.targetAmount);
  const activeGoals = state.goals.filter(g => g.currentAmount < g.targetAmount && new Date(g.deadline) >= new Date());
  const overdueGoals = state.goals.filter(g => g.currentAmount < g.targetAmount && new Date(g.deadline) < new Date());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">🎯 Metas Financieras</h2>
        <button 
          onClick={() => setShowGoalForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Meta</span>
        </button>
      </div>

      {/* Resumen general */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Metas Activas</p>
              <p className="text-2xl font-bold text-blue-600">
                {state.goals.length}
              </p>
            </div>
            <Target className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Objetivo</p>
              <p className="text-2xl font-bold text-purple-600">
                ${totalTargetAmount.toLocaleString()}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-purple-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ahorrado</p>
              <p className="text-2xl font-bold text-green-600">
                ${totalCurrentAmount.toLocaleString()}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Progreso General</p>
              <p className="text-2xl font-bold text-blue-600">
                {overallProgress.toFixed(1)}%
              </p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-xs font-bold">%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Alertas para metas vencidas */}
      {overdueGoals.length > 0 && (
        <div className="card bg-red-50 border-red-200">
          <div className="flex items-start space-x-3">
            <Calendar className="w-6 h-6 text-red-600 mt-1" />
            <div>
              <h3 className="font-medium text-red-900 mb-2">🚨 Metas Vencidas</h3>
              <ul className="text-sm text-red-800 space-y-1">
                {overdueGoals.map(goal => (
                  <li key={goal.id}>
                    • <span className="font-medium">{goal.name}</span>: 
                    Vencida el {new Date(goal.deadline).toLocaleDateString('es-ES')} 
                    ({((goal.currentAmount / goal.targetAmount) * 100).toFixed(1)}% completado)
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Lista de metas */}
      {state.goals.length > 0 ? (
        <div className="space-y-6">
          {/* Metas completadas */}
          {completedGoals.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-green-600 mb-4 flex items-center">
                <span className="mr-2">🎉</span>
                Metas Completadas ({completedGoals.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedGoals.map((goal) => (
                  <GoalCard 
                    key={goal.id} 
                    goal={goal} 
                    onEdit={handleEditGoal}
                    onDelete={handleDeleteGoal}
                    onAddFunds={handleAddFunds}
                    getTimeRemaining={getTimeRemaining}
                    getMonthlyRequired={getMonthlyRequired}
                    isCompleted={true}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Metas activas */}
          {activeGoals.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-blue-600 mb-4 flex items-center">
                <Target className="w-5 h-5 mr-2" />
                Metas Activas ({activeGoals.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeGoals.map((goal) => (
                  <GoalCard 
                    key={goal.id} 
                    goal={goal} 
                    onEdit={handleEditGoal}
                    onDelete={handleDeleteGoal}
                    onAddFunds={handleAddFunds}
                    getTimeRemaining={getTimeRemaining}
                    getMonthlyRequired={getMonthlyRequired}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Metas vencidas */}
          {overdueGoals.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-red-600 mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Metas Vencidas ({overdueGoals.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {overdueGoals.map((goal) => (
                  <GoalCard 
                    key={goal.id} 
                    goal={goal} 
                    onEdit={handleEditGoal}
                    onDelete={handleDeleteGoal}
                    onAddFunds={handleAddFunds}
                    getTimeRemaining={getTimeRemaining}
                    getMonthlyRequired={getMonthlyRequired}
                    isOverdue={true}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay metas financieras</h3>
            <p className="text-gray-600 mb-4">
              Crea tu primera meta para comenzar a ahorrar con propósito
            </p>
            <button 
              onClick={() => setShowGoalForm(true)}
              className="btn-primary"
            >
              Crear Primera Meta
            </button>
          </div>
        </div>
      )}

      {/* Consejos */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <Target className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <div>
            <h3 className="font-medium text-blue-900 mb-2">Consejos para Alcanzar tus Metas</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Automatiza transferencias mensuales a cuentas de ahorro específicas</li>
              <li>• Revisa y ajusta tus metas trimestralmente según tu situación financiera</li>
              <li>• Celebra los hitos intermedios para mantener la motivación</li>
              <li>• Considera inversiones de bajo riesgo para metas a largo plazo</li>
              <li>• Prioriza el fondo de emergencia antes que otras metas</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Formulario de meta */}
      <GoalForm
        isOpen={showGoalForm}
        onClose={handleCloseForm}
        goal={editingGoal}
      />

      {/* Modal para agregar fondos */}
      {showAddFundsModal && selectedGoal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Agregar Fondos
              </h3>
              <button
                onClick={() => setShowAddFundsModal(false)}
                className="p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Meta:</span> {selectedGoal.name}
                </p>
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Progreso actual:</span> $
                  {selectedGoal.currentAmount.toLocaleString()} / $
                  {selectedGoal.targetAmount.toLocaleString()}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Monto a agregar
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    $
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    value={addFundsAmount}
                    onChange={(e) => setAddFundsAmount(parseFloat(e.target.value) || 0)}
                    className="input w-full pl-8"
                    placeholder="0.00"
                    max={selectedGoal.targetAmount - selectedGoal.currentAmount}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddFundsModal(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveAddFunds}
                  disabled={addFundsAmount <= 0}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Agregar Fondos
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Componente para cada tarjeta de meta
interface GoalCardProps {
  goal: FinancialGoal;
  onEdit: (goal: FinancialGoal) => void;
  onDelete: (id: string) => void;
  onAddFunds: (goal: FinancialGoal) => void;
  getTimeRemaining: (deadline: string) => string;
  getMonthlyRequired: (goal: FinancialGoal) => number;
  isCompleted?: boolean;
  isOverdue?: boolean;
}

function GoalCard({ 
  goal, 
  onEdit, 
  onDelete, 
  onAddFunds, 
  getTimeRemaining, 
  getMonthlyRequired,
  isCompleted = false,
  isOverdue = false
}: GoalCardProps) {
  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const monthlyRequired = getMonthlyRequired(goal);

  return (
    <div className={`card ${
      isCompleted ? 'bg-green-50 border-green-200' :
      isOverdue ? 'bg-red-50 border-red-200' : ''
    }`}>
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-gray-900">{goal.name}</h4>
        <div className="flex space-x-1">
          {isCompleted && (
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
              ✅ Completada
            </span>
          )}
          {isOverdue && (
            <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
              Vencida
            </span>
          )}
        </div>
      </div>
      
      <p className="text-sm text-gray-600 mb-3">{goal.description}</p>
      
      <div className="flex justify-between text-sm mb-2">
        <span>${goal.currentAmount.toLocaleString()}</span>
        <span>${goal.targetAmount.toLocaleString()}</span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
        <div 
          className={`h-2 rounded-full ${
            isCompleted ? 'bg-green-500' :
            progress >= 75 ? 'bg-blue-500' :
            progress >= 50 ? 'bg-yellow-500' : 'bg-gray-400'
          }`}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      
      <div className="space-y-2 text-xs text-gray-600 mb-4">
        <div className="flex justify-between">
          <span>Progreso:</span>
          <span className="font-medium">{progress.toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>Tiempo restante:</span>
          <span className={`font-medium ${isOverdue ? 'text-red-600' : ''}`}>
            {getTimeRemaining(goal.deadline)}
          </span>
        </div>
        {!isCompleted && (
          <div className="flex justify-between">
            <span>Ahorro mensual:</span>
            <span className={`font-medium ${monthlyRequired > 5000 ? 'text-red-600' : 'text-green-600'}`}>
              ${monthlyRequired.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-3 border-t border-gray-200">
        <div className="flex space-x-1">
          <button
            onClick={() => onEdit(goal)}
            className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-md"
            title="Editar meta"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(goal.id)}
            className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-md"
            title="Eliminar meta"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        
        {!isCompleted && (
          <button
            onClick={() => onAddFunds(goal)}
            className="btn-primary text-sm flex items-center space-x-1"
          >
            <PlusCircle className="w-3 h-3" />
            <span>Agregar</span>
          </button>
        )}
      </div>
    </div>
  );
}