import React, { useState } from 'react';
import { X, Save, Target } from 'lucide-react';
import { FinancialGoal } from '../types';
import { useFinanceContext } from '../hooks/useFinanceContext';

interface GoalFormProps {
  isOpen: boolean;
  onClose: () => void;
  goal?: FinancialGoal;
}

export default function GoalForm({ isOpen, onClose, goal }: GoalFormProps) {
  const { addGoal, updateGoal } = useFinanceContext();
  
  const [formData, setFormData] = useState({
    name: goal?.name || '',
    targetAmount: goal?.targetAmount || 0,
    currentAmount: goal?.currentAmount || 0,
    deadline: goal?.deadline || '',
    description: goal?.description || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    }
    if (formData.targetAmount <= 0) {
      newErrors.targetAmount = 'El monto objetivo debe ser mayor a 0';
    }
    if (formData.currentAmount < 0) {
      newErrors.currentAmount = 'El monto actual no puede ser negativo';
    }
    if (formData.currentAmount > formData.targetAmount) {
      newErrors.currentAmount = 'El monto actual no puede ser mayor al objetivo';
    }
    if (!formData.deadline) {
      newErrors.deadline = 'La fecha límite es requerida';
    } else {
      const deadlineDate = new Date(formData.deadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (deadlineDate <= today) {
        newErrors.deadline = 'La fecha límite debe ser futura';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    if (goal) {
      updateGoal({
        ...goal,
        ...formData,
      });
    } else {
      addGoal(formData);
    }

    onClose();
    
    // Reset form
    setFormData({
      name: '',
      targetAmount: 0,
      currentAmount: 0,
      deadline: '',
      description: '',
    });
    setErrors({});
  };

  // Calcular progreso y tiempo restante
  const progress = formData.targetAmount > 0 ? (formData.currentAmount / formData.targetAmount) * 100 : 0;
  const remaining = formData.targetAmount - formData.currentAmount;
  
  const getTimeRemaining = () => {
    if (!formData.deadline) return '';
    
    const deadline = new Date(formData.deadline);
    const today = new Date();
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Vencido';
    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return '1 día';
    if (diffDays < 30) return `${diffDays} días`;
    if (diffDays < 365) return `${Math.ceil(diffDays / 30)} meses`;
    return `${Math.ceil(diffDays / 365)} años`;
  };

  const getMonthlyRequired = () => {
    if (!formData.deadline || remaining <= 0) return 0;
    
    const deadline = new Date(formData.deadline);
    const today = new Date();
    const monthsRemaining = Math.max(1, Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30)));
    
    return remaining / monthsRemaining;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Target className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              {goal ? 'Editar Meta Financiera' : 'Nueva Meta Financiera'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Nombre de la meta */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre de la Meta *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`input w-full ${errors.name ? 'border-red-500' : ''}`}
              placeholder="Ej: Fondo de emergencia, Vacaciones, Casa nueva..."
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción (opcional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input w-full h-20 resize-none"
              placeholder="Describe tu meta financiera..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Monto objetivo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monto Objetivo *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  $
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.targetAmount}
                  onChange={(e) => setFormData({ ...formData, targetAmount: parseFloat(e.target.value) || 0 })}
                  className={`input w-full pl-8 ${errors.targetAmount ? 'border-red-500' : ''}`}
                  placeholder="0.00"
                />
              </div>
              {errors.targetAmount && <p className="text-red-500 text-sm mt-1">{errors.targetAmount}</p>}
            </div>

            {/* Monto actual */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monto Actual
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  $
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.currentAmount}
                  onChange={(e) => setFormData({ ...formData, currentAmount: parseFloat(e.target.value) || 0 })}
                  className={`input w-full pl-8 ${errors.currentAmount ? 'border-red-500' : ''}`}
                  placeholder="0.00"
                />
              </div>
              {errors.currentAmount && <p className="text-red-500 text-sm mt-1">{errors.currentAmount}</p>}
            </div>
          </div>

          {/* Fecha límite */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha Límite *
            </label>
            <input
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className={`input w-full ${errors.deadline ? 'border-red-500' : ''}`}
              min={new Date().toISOString().split('T')[0]}
            />
            {errors.deadline && <p className="text-red-500 text-sm mt-1">{errors.deadline}</p>}
          </div>

          {/* Vista previa del progreso */}
          {formData.targetAmount > 0 && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-3">Vista Previa</h4>
              
              {/* Barra de progreso */}
              <div className="mb-3">
                <div className="flex justify-between text-sm text-blue-700 mb-1">
                  <span>Progreso: {progress.toFixed(1)}%</span>
                  <span>Faltan: ${remaining.toLocaleString()}</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-3">
                  <div 
                    className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
              </div>

              {/* Información adicional */}
              <div className="grid grid-cols-2 gap-4 text-sm text-blue-800">
                <div>
                  <p className="font-medium">Tiempo restante:</p>
                  <p>{getTimeRemaining()}</p>
                </div>
                <div>
                  <p className="font-medium">Ahorro mensual requerido:</p>
                  <p className={getMonthlyRequired() > 10000 ? 'text-red-600 font-bold' : ''}>
                    ${getMonthlyRequired().toLocaleString()}
                  </p>
                </div>
              </div>

              {getMonthlyRequired() > 10000 && (
                <div className="mt-2 p-2 bg-yellow-100 border border-yellow-300 rounded text-xs text-yellow-800">
                  ⚠️ El ahorro mensual requerido es alto. Considera ajustar la fecha límite o el monto objetivo.
                </div>
              )}
            </div>
          )}

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{goal ? 'Actualizar' : 'Crear Meta'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}