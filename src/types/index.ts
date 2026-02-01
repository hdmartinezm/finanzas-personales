export interface Transaction {
  id: string;
  date: string;
  concepto: string;
  monto: number;
  categoria: string;
  moneda: 'MXN' | 'USD';
  metodoPago: 'Efectivo' | 'TC' | 'Transferencia' | 'Domiciliacion';
  pagado: 'SI' | 'NO';
  type: 'income' | 'expense';
  isFixed: boolean;
  notas?: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  type: 'income' | 'expense';
  budget?: number;
  isFixed?: boolean;
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  period: 'monthly' | 'yearly';
  spent: number;
  year: number;
  month?: number;
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  description?: string;
}

export interface MonthlyReport {
  month: string;
  totalIncome: number;
  totalExpenses: number;
  fixedExpenses: number;
  variableExpenses: number;
  savings: number;
  categories: Record<string, number>;
}