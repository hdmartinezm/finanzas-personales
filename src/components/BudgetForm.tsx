import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { Budget } from '../types';
import { useFinanceContext } from '../hooks/useFinanceContext';

interface BudgetFormProps {
  isOpen: boolean;
  onClose: () => void;
  budget?: Budget;
}

export default function BudgetForm({ isOpen, onClose, budget }: BudgetFormProps) {
  const { state, addBudget, updateBudget } = useFinanceContext();
  
  const [formData, setFormData] = useState({
    categoryId: budget?.categoryId || '',
    amount: budget?.amount || 0,
    period: budget?.period || 'monthly' as 'monthly' | 'yearly',
    year: budget?.year || new Date().getFullYear(),
    month: budget?.month || (new Date().getMonth() + 1),
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const expenseCategories = state.categories.filter(cat => cat.type === 'expense');

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.categoryId) {
      newErrors.categoryId = 'La categoría es requerida';
    }
    if (formData.amount <= 0) {
      newErrors.amount = 'El monto debe ser mayor a 0';
    }

    // Verificar si ya existe un presupuesto para esta categoría, año y mes
    if (!budget) {
      const existingBudget = state.budgets.find(b => 
        b.categoryId === formData.categoryId && 
        b.year === formData.year && 
        (formData.period === 'yearly' || b.month === formData.month)
      );
      if (existingBudget) {
        newErrors.categoryId = 'Ya existe un presupuesto para esta categoría en este período';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    if (budget) {
      // Calcular gasto actual para esta categoría
      const category = state.categories.find(cat => cat.id === formData.categoryId);
      const spent = Math.abs(state.transactions
        .filter(t => t.categoria === category?.name && t.type === 'expense')
        .reduce((sum, t) => sum + t.monto, 0));

      updateBudget({
        ...budget,
        ...formData,
        spent
      });
    } else {
      addBudget(formData);
    }

    onClose();
    
    // Reset form
    setFormData({
      categoryId: '',
      amount: 0,
      period: 'monthly',
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
    });
    setErrors({});
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {budget ? 'Editar Presupuesto' : 'Nuevo Presupuesto'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Categoría */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoría *
            </label>
            <select
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className={`input w-full ${errors.categoryId ? 'border-red-500' : ''}`}
              disabled={!!budget} // No permitir cambiar categoría al editar
            >
              <option value="">Seleccionar categoría</option>
              {expenseCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="text-red-500 text-sm mt-1">{errors.categoryId}</p>}
          </div>

          {/* Monto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Monto del Presupuesto *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                $
              </span>
              <input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                className={`input w-full pl-8 ${errors.amount ? 'border-red-500' : ''}`}
                placeholder="0.00"
              />
            </div>
            {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount}</p>}
          </div>

          {/* Período */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Período
            </label>
            <select
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.target.value as 'monthly' | 'yearly' })}
              className="input w-full"
            >
              <option value="monthly">Mensual</option>
              <option value="yearly">Anual</option>
            </select>
          </div>

          {/* Año */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Año *
            </label>
            <select
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
              className="input w-full"
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() + i).map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Mes (solo para presupuestos mensuales) */}
          {formData.period === 'monthly' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mes *
              </label>
              <select
                value={formData.month}
                onChange={(e) => setFormData({ ...formData, month: parseInt(e.target.value) })}
                className="input w-full"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                  <option key={month} value={month}>
                    {new Date(2024, month - 1).toLocaleDateString('es-ES', { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Información adicional */}
          {formData.categoryId && (
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                <span className="font-medium">Gasto actual:</span> $
                {Math.abs(state.transactions
                  .filter(t => {
                    const category = state.categories.find(cat => cat.id === formData.categoryId);
                    return t.categoria === category?.name && t.type === 'expense';
                  })
                  .reduce((sum, t) => sum + t.monto, 0)
                ).toLocaleString()}
              </p>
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
              <span>{budget ? 'Actualizar' : 'Crear'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}