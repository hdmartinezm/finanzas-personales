import { useState } from 'react';
import { X, Save, AlertTriangle } from 'lucide-react';
import { Transaction } from '../types';

interface FixedTransactionEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newAmount: number) => void;
  onDelete: () => void;
  transaction: Transaction;
}

export default function FixedTransactionEditor({ 
  isOpen, 
  onClose, 
  onSave, 
  onDelete, 
  transaction 
}: FixedTransactionEditorProps) {
  const [newAmount, setNewAmount] = useState(Math.abs(transaction.monto));
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSave = () => {
    if (newAmount > 0) {
      onSave(newAmount);
      onClose();
    }
  };

  const handleDelete = () => {
    onDelete();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Editar Gasto Fijo
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Información del gasto */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">
              {transaction.concepto}
            </h4>
            <div className="text-sm text-blue-700 space-y-1">
              <p><span className="font-medium">Categoría:</span> {transaction.categoria}</p>
              <p><span className="font-medium">Método de pago:</span> {transaction.metodoPago}</p>
              <p><span className="font-medium">Moneda:</span> {transaction.moneda}</p>
            </div>
          </div>

          {/* Advertencia sobre gastos fijos */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">Gasto Fijo Recurrente</p>
                <p>
                  Al cambiar el monto, se actualizará automáticamente en todos los meses 
                  futuros. Los meses anteriores no se verán afectados.
                </p>
              </div>
            </div>
          </div>

          {/* Editor de monto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nuevo Monto
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                $
              </span>
              <input
                type="number"
                step="0.01"
                value={newAmount}
                onChange={(e) => setNewAmount(parseFloat(e.target.value) || 0)}
                className="input w-full pl-8"
                placeholder="0.00"
                autoFocus
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
                {transaction.moneda}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Monto actual: ${Math.abs(transaction.monto).toLocaleString()} {transaction.moneda}
            </p>
          </div>

          {/* Botones de acción */}
          <div className="flex flex-col space-y-3">
            <div className="flex justify-end space-x-3">
              <button
                onClick={onClose}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={newAmount <= 0}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                <span>Actualizar Monto</span>
              </button>
            </div>

            {/* Botón de eliminar */}
            <div className="pt-3 border-t border-gray-200">
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full text-red-600 hover:text-red-700 text-sm font-medium py-2"
                >
                  Eliminar este gasto fijo permanentemente
                </button>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800 mb-3">
                    ¿Estás seguro? Esto eliminará este gasto de todos los meses (pasados y futuros).
                  </p>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="flex-1 px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleDelete}
                      className="flex-1 px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                      Sí, eliminar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}