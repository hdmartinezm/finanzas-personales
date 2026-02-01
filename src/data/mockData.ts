import { Transaction, Category, Budget, FinancialGoal } from '../types';

// Categorías basadas en el Excel
export const categories: Category[] = [
  { id: '1', name: 'Hogar', type: 'expense', color: '#ef4444' },
  { id: '2', name: 'Servicios', type: 'expense', color: '#f97316' },
  { id: '3', name: 'Seguros', type: 'expense', color: '#eab308' },
  { id: '4', name: 'Educacion', type: 'expense', color: '#22c55e' },
  { id: '5', name: 'Manutencion', type: 'expense', color: '#3b82f6' },
  { id: '6', name: 'Tarjetas', type: 'expense', color: '#8b5cf6' },
  { id: '7', name: 'Ingresos', type: 'income', color: '#10b981' },
  { id: '8', name: 'Otros', type: 'expense', color: '#6b7280' },
];

// Gastos fijos base del Excel - DATOS REALES DE ENERO Y FEBRERO 2026
const baseFixedExpenses = [
  {
    concepto: 'Credito Casa',
    monto: -18070,
    categoria: 'Hogar',
    moneda: 'MXN' as const,
    metodoPago: 'Transferencia' as const,
    type: 'expense' as const,
    isFixed: true,
    notas: ''
  },
  {
    concepto: 'Escuela Mia',
    monto: -4690.3,
    categoria: 'Educacion',
    moneda: 'MXN' as const,
    metodoPago: 'Transferencia' as const,
    type: 'expense' as const,
    isFixed: true,
    notas: ''
  },
  {
    concepto: 'Avril',
    monto: -4700,
    categoria: 'Manutencion',
    moneda: 'MXN' as const,
    metodoPago: 'Transferencia' as const,
    type: 'expense' as const,
    isFixed: true,
    notas: ''
  },
  {
    concepto: 'Transp - Avril',
    monto: -2950,
    categoria: 'Manutencion',
    moneda: 'MXN' as const,
    metodoPago: 'Transferencia' as const,
    type: 'expense' as const,
    isFixed: true,
    notas: ''
  },
  {
    concepto: 'Gas - Atera',
    monto: -302,
    categoria: 'Servicios',
    moneda: 'MXN' as const,
    metodoPago: 'TC' as const,
    type: 'expense' as const,
    isFixed: true,
    notas: ''
  },
  {
    concepto: 'Gas - Lincoln',
    monto: -1315,
    categoria: 'Servicios',
    moneda: 'MXN' as const,
    metodoPago: 'TC' as const,
    type: 'expense' as const,
    isFixed: true,
    notas: ''
  },
  {
    concepto: 'Seguro Auto',
    monto: -620,
    categoria: 'Seguros',
    moneda: 'MXN' as const,
    metodoPago: 'Domiciliacion' as const,
    type: 'expense' as const,
    isFixed: true,
    notas: ''
  },
  {
    concepto: 'CFE - Atera',
    monto: -0, // Monto variable, se actualizará por mes
    categoria: 'Servicios',
    moneda: 'MXN' as const,
    metodoPago: 'Efectivo' as const,
    type: 'expense' as const,
    isFixed: true,
    notas: 'Monto variable por mes'
  },
  {
    concepto: 'CFE - Lincoln',
    monto: -0, // Monto variable, se actualizará por mes
    categoria: 'Servicios',
    moneda: 'MXN' as const,
    metodoPago: 'Efectivo' as const,
    type: 'expense' as const,
    isFixed: true,
    notas: 'Monto variable por mes'
  }
];

// Generar gastos fijos para todo el año 2026 con datos específicos de enero y febrero
const generateFixedExpensesForYear = (): Transaction[] => {
  const transactions: Transaction[] = [];
  const baseTimestamp = new Date('2026-01-01').getTime();

  // Datos específicos por mes basados en el Excel
  const monthlySpecificData: Record<number, Record<string, {monto?: number, pagado?: 'SI' | 'NO', metodoPago?: string}>> = {
    0: { // Enero
      'Credito Casa': { pagado: 'SI', metodoPago: 'Efectivo' },
      'Escuela Mia': { pagado: 'SI' },
      'Avril': { pagado: 'SI' },
      'Transp - Avril': { pagado: 'SI' },
      'Gas - Atera': { monto: -302, pagado: 'SI' },
      'Gas - Lincoln': { monto: -1315, pagado: 'NO' },
      'Seguro Auto': { pagado: 'SI' },
      'CFE - Atera': { monto: -0, pagado: 'SI' }, // Sin monto específico en Excel
      'CFE - Lincoln': { monto: -0, pagado: 'SI' }
    },
    1: { // Febrero
      'Credito Casa': { pagado: 'NO', metodoPago: 'Transferencia' },
      'Escuela Mia': { pagado: 'NO' },
      'Avril': { pagado: 'NO' },
      'Transp - Avril': { pagado: 'NO' },
      'Gas - Atera': { monto: -301, pagado: 'NO' }, // Cambio de monto en febrero
      'Gas - Lincoln': { monto: -1315, pagado: 'NO' },
      'Seguro Auto': { pagado: 'NO', metodoPago: 'TC' }, // Cambio de método de pago
      'CFE - Atera': { monto: -0, pagado: 'NO' },
      'CFE - Lincoln': { monto: -0, pagado: 'NO' }
    }
  };

  // Para cada mes del año 2026
  for (let month = 0; month < 12; month++) {
    // Para cada gasto fijo base
    baseFixedExpenses.forEach((expense, expenseIndex) => {
      // Determinar el día del mes (siempre día 1 para consistencia)
      const dayOfMonth = 1;
      
      // Obtener datos específicos del mes si existen
      const monthData = monthlySpecificData[month];
      const specificData = monthData?.[expense.concepto] || {};
      
      // Determinar estado de pago
      let pagado: 'SI' | 'NO';
      if (specificData.pagado) {
        pagado = specificData.pagado;
      } else if (month <= new Date().getMonth()) {
        pagado = 'SI'; // Meses pasados - pagados por defecto
      } else {
        pagado = 'NO'; // Meses futuros - pendientes
      }

      // Determinar monto (usar específico si existe, sino el base)
      const monto = specificData.monto !== undefined ? specificData.monto : expense.monto;
      
      // Determinar método de pago
      const metodoPago = specificData.metodoPago || expense.metodoPago;

      // Generar ID único basado en timestamp base + mes + índice de gasto + random
      const uniqueId = `fixed-${baseTimestamp}-${month}-${expenseIndex}-${Math.random().toString(36).substr(2, 6)}`;

      // Solo agregar si el monto no es 0 (para CFE que no tiene monto definido)
      if (monto !== 0) {
        transactions.push({
          id: uniqueId,
          concepto: expense.concepto,
          monto: monto,
          categoria: expense.categoria,
          moneda: expense.moneda,
          metodoPago: metodoPago as any,
          pagado,
          type: expense.type,
          isFixed: expense.isFixed,
          date: `2026-${(month + 1).toString().padStart(2, '0')}-${dayOfMonth.toString().padStart(2, '0')}`,
          notas: expense.notas
        });
      }
    });
  }

  return transactions;
};

// Ingresos de ejemplo para testing - basados en datos realistas
const sampleIncomes: Transaction[] = [
  // Enero 2026
  {
    id: 'income-2026-01-001',
    concepto: 'Salario Principal',
    monto: 45000,
    categoria: 'Ingresos',
    moneda: 'MXN',
    metodoPago: 'Transferencia',
    pagado: 'SI',
    type: 'income',
    isFixed: true,
    date: '2026-01-01',
    notas: 'Salario mensual fijo'
  },
  {
    id: 'income-2026-01-002',
    concepto: 'Freelance Desarrollo',
    monto: 8500,
    categoria: 'Ingresos',
    moneda: 'MXN',
    metodoPago: 'Transferencia',
    pagado: 'SI',
    type: 'income',
    isFixed: false,
    date: '2026-01-15',
    notas: 'Proyecto web cliente'
  },
  {
    id: 'income-2026-01-003',
    concepto: 'Inglés - Clases',
    monto: 5000,
    categoria: 'Ingresos',
    moneda: 'MXN',
    metodoPago: 'Transferencia',
    pagado: 'SI',
    type: 'income',
    isFixed: false,
    date: '2026-01-20',
    notas: 'Ingresos por clases de inglés'
  },
  
  // Febrero 2026
  {
    id: 'income-2026-02-001',
    concepto: 'Salario Principal',
    monto: 45000,
    categoria: 'Ingresos',
    moneda: 'MXN',
    metodoPago: 'Transferencia',
    pagado: 'SI',
    type: 'income',
    isFixed: true,
    date: '2026-02-01',
    notas: 'Salario mensual fijo'
  },
  {
    id: 'income-2026-02-002',
    concepto: 'Bono Desempeño',
    monto: 5000,
    categoria: 'Ingresos',
    moneda: 'MXN',
    metodoPago: 'Transferencia',
    pagado: 'NO',
    type: 'income',
    isFixed: false,
    date: '2026-02-28',
    notas: 'Bono trimestral pendiente'
  },
  {
    id: 'income-2026-02-003',
    concepto: 'Consultoría IT',
    monto: 12000,
    categoria: 'Ingresos',
    moneda: 'MXN',
    metodoPago: 'Transferencia',
    pagado: 'SI',
    type: 'income',
    isFixed: false,
    date: '2026-02-15',
    notas: 'Proyecto consultoría'
  },
  
  // Marzo 2026 (mes futuro)
  {
    id: 'income-2026-03-001',
    concepto: 'Salario Principal',
    monto: 45000,
    categoria: 'Ingresos',
    moneda: 'MXN',
    metodoPago: 'Transferencia',
    pagado: 'NO',
    type: 'income',
    isFixed: true,
    date: '2026-03-01',
    notas: 'Salario mensual fijo'
  }
];

// Algunos gastos variables de ejemplo basados en el Excel
const sampleVariableExpenses: Transaction[] = [
  // Enero 2026 - Gastos variables del Excel
  {
    id: 'variable-2026-01-001',
    concepto: 'Supermercado',
    monto: -3500,
    categoria: 'Hogar',
    moneda: 'MXN',
    metodoPago: 'TC',
    pagado: 'SI',
    type: 'expense',
    isFixed: false,
    date: '2026-01-05',
    notas: 'Compras mensuales'
  },
  {
    id: 'variable-2026-01-002',
    concepto: 'Gasolina',
    monto: -1200,
    categoria: 'Manutencion',
    moneda: 'MXN',
    metodoPago: 'TC',
    pagado: 'SI',
    type: 'expense',
    isFixed: false,
    date: '2026-01-10',
    notas: 'Tanque lleno'
  },
  {
    id: 'variable-2026-01-003',
    concepto: 'Internet',
    monto: -850,
    categoria: 'Servicios',
    moneda: 'MXN',
    metodoPago: 'TC',
    pagado: 'SI',
    type: 'expense',
    isFixed: false,
    date: '2026-01-15',
    notas: 'Pago mensual internet'
  },
  {
    id: 'variable-2026-01-004',
    concepto: 'Celular',
    monto: -450,
    categoria: 'Servicios',
    moneda: 'MXN',
    metodoPago: 'TC',
    pagado: 'SI',
    type: 'expense',
    isFixed: false,
    date: '2026-01-20',
    notas: 'Plan celular'
  },
  {
    id: 'variable-2026-01-005',
    concepto: 'TC MEX',
    monto: -6705,
    categoria: 'Tarjetas',
    moneda: 'MXN',
    metodoPago: 'TC',
    pagado: 'NO',
    type: 'expense',
    isFixed: false,
    date: '2026-01-25',
    notas: 'Pago tarjeta de crédito México'
  },
  
  // Febrero 2026
  {
    id: 'variable-2026-02-001',
    concepto: 'Restaurante',
    monto: -850,
    categoria: 'Hogar',
    moneda: 'MXN',
    metodoPago: 'TC',
    pagado: 'NO',
    type: 'expense',
    isFixed: false,
    date: '2026-02-14',
    notas: 'Cena San Valentín'
  },
  {
    id: 'variable-2026-02-002',
    concepto: 'Reparación Auto',
    monto: -2500,
    categoria: 'Manutencion',
    moneda: 'MXN',
    metodoPago: 'Efectivo',
    pagado: 'SI',
    type: 'expense',
    isFixed: false,
    date: '2026-02-20',
    notas: 'Cambio de llantas'
  },
  {
    id: 'variable-2026-02-003',
    concepto: 'Supermercado',
    monto: -4200,
    categoria: 'Hogar',
    moneda: 'MXN',
    metodoPago: 'TC',
    pagado: 'SI',
    type: 'expense',
    isFixed: false,
    date: '2026-02-05',
    notas: 'Compras mensuales febrero'
  }
];

// Transacciones que incluyen todos los gastos fijos del año + ingresos y gastos variables de ejemplo
export const transactions: Transaction[] = [
  ...generateFixedExpensesForYear(),
  ...sampleIncomes,
  ...sampleVariableExpenses
];

// Sin presupuestos iniciales
export const budgets: Budget[] = [];

// Sin metas iniciales
export const financialGoals: FinancialGoal[] = [];