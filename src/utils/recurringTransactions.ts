import { Transaction } from '../types';

export interface RecurringTransaction {
  id: string;
  concepto: string;
  categoria: string;
  moneda: 'MXN' | 'USD';
  metodoPago: 'Efectivo' | 'TC' | 'Transferencia' | 'Domiciliacion';
  type: 'income' | 'expense';
  lastAmount: number;
  isActive: boolean;
  createdDate: string;
}

// Función para obtener gastos fijos únicos (plantillas)
export const getRecurringTransactions = (transactions: Transaction[]): RecurringTransaction[] => {
  const fixedTransactions = transactions.filter(t => t.isFixed);
  const uniqueFixed = new Map<string, RecurringTransaction>();

  fixedTransactions.forEach(transaction => {
    const key = `${transaction.concepto}-${transaction.categoria}-${transaction.type}`;
    
    if (!uniqueFixed.has(key)) {
      uniqueFixed.set(key, {
        id: `recurring-${Date.now()}-${Math.random()}`,
        concepto: transaction.concepto,
        categoria: transaction.categoria,
        moneda: transaction.moneda,
        metodoPago: transaction.metodoPago,
        type: transaction.type,
        lastAmount: Math.abs(transaction.monto),
        isActive: true,
        createdDate: transaction.date,
      });
    } else {
      // Actualizar con el monto más reciente
      const existing = uniqueFixed.get(key)!;
      const transactionDate = new Date(transaction.date);
      const existingDate = new Date(existing.createdDate);
      
      if (transactionDate > existingDate) {
        existing.lastAmount = Math.abs(transaction.monto);
        existing.createdDate = transaction.date;
        existing.moneda = transaction.moneda;
        existing.metodoPago = transaction.metodoPago;
      }
    }
  });

  return Array.from(uniqueFixed.values());
};

// Función para generar transacciones fijas para un mes específico
export const generateFixedTransactionsForMonth = (
  recurringTransactions: RecurringTransaction[],
  year: number,
  month: number,
  existingTransactions: Transaction[]
): Transaction[] => {
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);

  // Verificar qué gastos fijos ya existen en este mes
  const existingFixedInMonth = existingTransactions.filter(t => {
    const transactionDate = new Date(t.date);
    return t.isFixed && 
           transactionDate >= monthStart && 
           transactionDate <= monthEnd;
  });

  const existingKeys = new Set(
    existingFixedInMonth.map(t => `${t.concepto}-${t.categoria}-${t.type}`)
  );

  // Generar transacciones faltantes
  const newTransactions: Transaction[] = [];

  recurringTransactions
    .filter(rt => rt.isActive)
    .forEach(recurringTransaction => {
      const key = `${recurringTransaction.concepto}-${recurringTransaction.categoria}-${recurringTransaction.type}`;
      
      if (!existingKeys.has(key)) {
        const newTransaction: Transaction = {
          id: `${Date.now()}-${Math.random()}`,
          date: `${year}-${String(month + 1).padStart(2, '0')}-01`,
          concepto: recurringTransaction.concepto,
          monto: recurringTransaction.type === 'expense' 
            ? -recurringTransaction.lastAmount 
            : recurringTransaction.lastAmount,
          categoria: recurringTransaction.categoria,
          moneda: recurringTransaction.moneda,
          metodoPago: recurringTransaction.metodoPago,
          pagado: 'NO', // Por defecto pendiente para el nuevo mes
          type: recurringTransaction.type,
          isFixed: true,
          notas: 'Generado automáticamente como gasto fijo'
        };
        
        newTransactions.push(newTransaction);
      }
    });

  return newTransactions;
};

// Función para obtener el último monto de un gasto fijo
export const getLastAmountForFixedTransaction = (
  transactions: Transaction[],
  concepto: string,
  categoria: string,
  type: 'income' | 'expense'
): number => {
  const fixedTransactions = transactions
    .filter(t => 
      t.isFixed && 
      t.concepto === concepto && 
      t.categoria === categoria && 
      t.type === type
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return fixedTransactions.length > 0 ? Math.abs(fixedTransactions[0].monto) : 0;
};

// Función para actualizar el monto de todas las instancias futuras de un gasto fijo
export const updateFutureFixedTransactions = (
  transactions: Transaction[],
  transactionToUpdate: Transaction,
  newAmount: number
): Transaction[] => {
  if (!transactionToUpdate.isFixed) return transactions;

  const updateDate = new Date(transactionToUpdate.date);
  
  return transactions.map(transaction => {
    const transactionDate = new Date(transaction.date);
    
    // Actualizar transacciones del mismo concepto/categoría que sean posteriores o iguales
    if (
      transaction.isFixed &&
      transaction.concepto === transactionToUpdate.concepto &&
      transaction.categoria === transactionToUpdate.categoria &&
      transaction.type === transactionToUpdate.type &&
      transactionDate >= updateDate
    ) {
      return {
        ...transaction,
        monto: transaction.type === 'expense' ? -Math.abs(newAmount) : Math.abs(newAmount)
      };
    }
    
    return transaction;
  });
};