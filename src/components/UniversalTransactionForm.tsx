import React, { useState, useEffect } from 'react';
import { X, Save, DollarSign, Calendar, Tag, CreditCard, FileText, ToggleLeft, ToggleRight } from 'lucide-react';
import { Transaction } from '../types';
import { useFinanceContext } from '../hooks/useFinanceContext';

interface UniversalTransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id'>) => void;
  transaction?: Transaction;
  defaultType?: 'income' | 'expense';
  defaultIsFixed?: boolean;
  title?: string;
}

export default function UniversalTransactionForm({ 
  isOpen, 
  onClose, 
  onSave, 
  transaction, 
  defaultType = 'expense',
  defaultIsFixed = false,
  title
}: UniversalTransactionFormProps) {
  const { state } = useFinanceContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    concepto: transaction?.concepto || '',
    monto: transaction ? Math.abs(transaction.monto) : 0,
    categoria: transaction?.categoria || '',
    moneda: transaction?.moneda || 'MXN' as 'MXN' | 'USD',
    metodoPago: transaction?.metodoPago || 'TC' as 'Efectivo' | 'TC' | 'Transferencia' | 'Domiciliacion',
    pagado: transaction?.pagado || 'SI' as 'SI' | 'NO',
    type: transaction?.type || defaultType as 'income' | 'expense',
    isFixed: transaction?.isFixed !== undefined ? transaction.isFixed : defaultIsFixed,
    date: transaction?.date || new Date().toISOString().split('T')[0],
    notas: transaction?.notas || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when transaction changes
  useEffect(() => {
    if (transaction) {
      setFormData({
        concepto: transaction.concepto,
        monto: Math.abs(transaction.monto),
        categoria: transaction.categoria,
        moneda: transaction.moneda,
        metodoPago: transaction.metodoPago,
        pagado: transaction.pagado,
        type: transaction.type,
        isFixed: transaction.isFixed,
        date: transaction.date,
        notas: transaction.notas || '',
      });
    } else {
      setFormData({
        concepto: '',
        monto: 0,
        categoria: '',
        moneda: 'MXN',
        metodoPago: 'TC',
        pagado: 'SI',
        type: defaultType,
        isFixed: defaultIsFixed,
        date: new Date().toISOString().split('T')[0],
        notas: '',
      });
    }
    setErrors({});
  }, [transaction, defaultType, defaultIsFixed, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.concepto.trim()) {
      newErrors.concepto = 'El concepto es requerido';
    }
    if (formData.monto <= 0) {
      newErrors.monto = 'El monto debe ser mayor a 0';
    }
    if (!formData.categoria) {
      newErrors.categoria = 'La categoría es requerida';
    }
    if (!formData.date) {
      newErrors.date = 'La fecha es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSubmitting) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      if (!validateForm()) return;

      const transactionData: Omit<Transaction, 'id'> = {
        ...formData,
        concepto: formData.concepto.trim(),
        monto: formData.type === 'expense' ? -Math.abs(formData.monto) : Math.abs(formData.monto),
        notas: formData.notas.trim(),
      };

      await onSave(transactionData);
      onClose();
      
      // Reset form
      setFormData({
        concepto: '',
        monto: 0,
        categoria: '',
        moneda: 'MXN',
        metodoPago: 'TC',
        pagado: 'SI',
        type: defaultType,
        isFixed: defaultIsFixed,
        date: new Date().toISOString().split('T')[0],
        notas: '',
      });
    } catch (error) {
      console.error('Error submitting transaction:', error);
    } finally {
      setTimeout(() => {
        setIsSubmitting(false);
      }, 500);
    }
  };

  const availableCategories = state.categories.filter(cat => cat.type === formData.type);

  // Get form title
  const getFormTitle = () => {
    if (title) return title;
    
    if (transaction) {
      return '✏️ Editar Transacción';
    }
    
    if (formData.type === 'income') {
      return formData.isFixed ? '💰 Nuevo Ingreso Fijo' : '💰 Nuevo Ingreso Variable';
    } else {
      return formData.isFixed ? '🏠 Nuevo Gasto Fijo' : '🛒 Nuevo Gasto Variable';
    }
  };

  // Get type label
  const getTypeLabel = (type: 'income' | 'expense') => {
    return type === 'income' ? '💰 Ingreso' : '💸 Gasto';
  };

  // Get fixed/variable label
  const getFixedLabel = (isFixed: boolean) => {
    return isFixed ? '🔒 Fijo (Recurrente)' : '🔄 Variable (Una vez)';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {getFormTitle()}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Tipo de transacción y Fijo/Variable */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Transacción
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    value="expense"
                    checked={formData.type === 'expense'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'expense', categoria: '' })}
                    className="mr-2"
                  />
                  <span className="text-red-600 font-medium">{getTypeLabel('expense')}</span>
                </label>
                <label className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    value="income"
                    checked={formData.type === 'income'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'income', categoria: '' })}
                    className="mr-2"
                  />
                  <span className="text-green-600 font-medium">{getTypeLabel('income')}</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Frecuencia
              </label>
              <div className="flex items-center space-x-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, isFixed: !formData.isFixed })}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                    formData.isFixed 
                      ? 'border-blue-500 bg-blue-50 text-blue-700' 
                      : 'border-gray-300 bg-gray-50 text-gray-700'
                  }`}
                >
                  {formData.isFixed ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                  <span className="font-medium">{getFixedLabel(formData.isFixed)}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Concepto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="w-4 h-4 inline mr-1" />
              Concepto *
            </label>
            <input
              type="text"
              value={formData.concepto}
              onChange={(e) => setFormData({ ...formData, concepto: e.target.value })}
              className={`input w-full ${errors.concepto ? 'border-red-500' : ''}`}
              placeholder={formData.type === 'income' ? 'Ej: Salario, Freelance, Bonos...' : 'Ej: Supermercado, Gasolina, Seguro...'}
            />
            {errors.concepto && <p className="text-red-500 text-sm mt-1">{errors.concepto}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Monto */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                💵 Monto *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.monto}
                onChange={(e) => setFormData({ ...formData, monto: parseFloat(e.target.value) || 0 })}
                className={`input w-full ${errors.monto ? 'border-red-500' : ''}`}
                placeholder="0.00"
              />
              {errors.monto && <p className="text-red-500 text-sm mt-1">{errors.monto}</p>}
            </div>

            {/* Moneda */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🌍 Moneda
              </label>
              <select
                value={formData.moneda}
                onChange={(e) => setFormData({ ...formData, moneda: e.target.value as 'MXN' | 'USD' })}
                className="input w-full"
              >
                <option value="MXN">🇲🇽 MXN (Pesos Mexicanos)</option>
                <option value="USD">🇺🇸 USD (Dólares)</option>
              </select>
            </div>

            {/* Categoría */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Tag className="w-4 h-4 inline mr-1" />
                Categoría *
              </label>
              <select
                value={formData.categoria}
                onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                className={`input w-full ${errors.categoria ? 'border-red-500' : ''}`}
              >
                <option value="">Seleccionar categoría</option>
                {availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoria && <p className="text-red-500 text-sm mt-1">{errors.categoria}</p>}
            </div>

            {/* Método de Pago */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <CreditCard className="w-4 h-4 inline mr-1" />
                Método de Pago
              </label>
              <select
                value={formData.metodoPago}
                onChange={(e) => setFormData({ ...formData, metodoPago: e.target.value as any })}
                className="input w-full"
              >
                <option value="Efectivo">💵 Efectivo</option>
                <option value="TC">💳 Tarjeta de Crédito</option>
                <option value="Transferencia">🏦 Transferencia</option>
                <option value="Domiciliacion">🔄 Domiciliación</option>
              </select>
            </div>

            {/* Fecha */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Fecha *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className={`input w-full ${errors.date ? 'border-red-500' : ''}`}
              />
              {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
            </div>

            {/* Estado de Pago */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ✅ Estado
              </label>
              <select
                value={formData.pagado}
                onChange={(e) => setFormData({ ...formData, pagado: e.target.value as 'SI' | 'NO' })}
                className="input w-full"
              >
                <option value="SI">✅ {formData.type === 'income' ? 'Recibido' : 'Pagado'}</option>
                <option value="NO">⏳ {formData.type === 'income' ? 'Pendiente de recibir' : 'Pendiente de pagar'}</option>
              </select>
            </div>
          </div>

          {/* Notas */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4 inline mr-1" />
              Notas (opcional)
            </label>
            <textarea
              value={formData.notas}
              onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
              className="input w-full h-20 resize-none"
              placeholder="Información adicional sobre esta transacción..."
            />
          </div>

          {/* Información contextual */}
          <div className={`p-4 rounded-lg border-2 ${
            formData.type === 'income' 
              ? 'bg-green-50 border-green-200' 
              : 'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex items-start space-x-2">
              <div className="flex-shrink-0 mt-0.5">
                {formData.type === 'income' ? '💰' : formData.isFixed ? '🏠' : '🛒'}
              </div>
              <div className="text-sm">
                <p className={`font-medium mb-1 ${
                  formData.type === 'income' ? 'text-green-800' : 'text-blue-800'
                }`}>
                  {formData.type === 'income' ? 'Ingreso' : 'Gasto'} {formData.isFixed ? 'Fijo' : 'Variable'}
                </p>
                <p className={formData.type === 'income' ? 'text-green-700' : 'text-blue-700'}>
                  {formData.isFixed 
                    ? formData.type === 'income'
                      ? 'Este ingreso se repetirá automáticamente cada mes'
                      : 'Este gasto se repetirá automáticamente cada mes'
                    : formData.type === 'income'
                      ? 'Este es un ingreso único para la fecha especificada'
                      : 'Este es un gasto único para la fecha especificada'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`btn-primary flex items-center space-x-2 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Guardando...' : (transaction ? 'Actualizar' : 'Guardar')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}