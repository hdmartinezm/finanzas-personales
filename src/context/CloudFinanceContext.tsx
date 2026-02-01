import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, Category, Budget, FinancialGoal } from '../types';

interface CloudFinanceState {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  goals: FinancialGoal[];
  loading: boolean;
  error: string | null;
}

interface CloudFinanceContextType {
  state: CloudFinanceState;
  refreshData: () => Promise<void>;
  
  // Transactions
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  
  // Categories
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  
  // Budgets
  addBudget: (budget: Omit<Budget, 'id' | 'spent'>) => Promise<void>;
  updateBudget: (budget: Budget) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  
  // Goals
  addGoal: (goal: Omit<FinancialGoal, 'id'>) => Promise<void>;
  updateGoal: (goal: FinancialGoal) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  
  // Fixed expenses helpers
  addFixedExpenseFromMonth: (transaction: Omit<Transaction, 'id'>, fromYear: number, fromMonth: number) => Promise<void>;
  deleteFixedExpenseFromMonth: (transaction: Transaction, fromYear: number, fromMonth: number) => Promise<void>;
  updateFixedTransactionAmount: (transaction: Transaction, newAmount: number) => Promise<void>;
}

const CloudFinanceContext = createContext<CloudFinanceContextType | undefined>(undefined);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://3rq77fnlv1.execute-api.us-east-1.amazonaws.com/dev/api/v1';

// Categorías por defecto que se crearán automáticamente si no existen
const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'Hogar', type: 'expense', color: '#ef4444' },
  { name: 'Servicios', type: 'expense', color: '#f97316' },
  { name: 'Seguros', type: 'expense', color: '#eab308' },
  { name: 'Educación', type: 'expense', color: '#22c55e' },
  { name: 'Mantenimiento', type: 'expense', color: '#3b82f6' },
  { name: 'Tarjetas', type: 'expense', color: '#8b5cf6' },
  { name: 'Otros', type: 'expense', color: '#6b7280' },
  { name: 'Ingresos', type: 'income', color: '#10b981' },
];

export function CloudFinanceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CloudFinanceState>({
    transactions: [],
    categories: [],
    budgets: [],
    goals: [],
    loading: true,
    error: null
  });

  console.log('🌩️ CLOUD FINANCE CONTEXT INICIALIZADO - Python 3.13 Backend');
  console.log('🔗 API_BASE_URL:', API_BASE_URL);

  // Cargar datos al inicializar
  useEffect(() => {
    refreshData();
  }, []);

  // Función principal para refrescar datos
  const refreshData = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      console.log('🚀 Cargando datos desde AWS...');
      console.log('🔗 API_BASE_URL:', API_BASE_URL);

      // Cargar todos los datos en paralelo
      const [transactions, categories, budgets, goals] = await Promise.all([
        loadTransactions(),
        loadCategories(),
        loadBudgets(),
        loadGoals()
      ]);

      console.log('📊 Datos cargados antes de setState:', {
        transactions: transactions.length,
        categories: categories.length,
        budgets: budgets.length,
        goals: goals.length
      });

      setState({
        transactions,
        categories,
        budgets,
        goals,
        loading: false,
        error: null
      });

      console.log('✅ Estado actualizado exitosamente');

    } catch (error) {
      console.error('❌ Error cargando datos:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Error desconocido'
      }));
    }
  };

  // ========================================
  // FUNCIONES DE CARGA DE DATOS
  // ========================================

  const loadTransactions = async (): Promise<Transaction[]> => {
    try {
      console.log('📥 Cargando transacciones...');
      
      const response = await fetch(`${API_BASE_URL}/transactions`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📦 Respuesta transacciones:', data);

      // Extraer transacciones del response
      const transactionsData = data.success ? data.data.transactions : [];

      // Mapear a formato frontend
      const transactions = transactionsData.map((trans: any) => ({
        id: trans.transactionId,
        concepto: trans.concepto,
        monto: trans.monto,
        categoria: trans.categoria,
        date: trans.date,
        type: trans.type,
        isFixed: trans.isFixed || false,
        pagado: trans.pagado || 'NO',
        metodoPago: trans.metodoPago || 'TC',
        moneda: trans.moneda || 'MXN',
        notas: trans.notas || ''
      }));

      console.log('✅ Transacciones mapeadas:', transactions.length);
      return transactions;

    } catch (error) {
      console.error('❌ Error cargando transacciones:', error);
      return [];
    }
  };

  const loadCategories = async (): Promise<Category[]> => {
    try {
      console.log('📥 Cargando categorías...');
      
      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📦 Respuesta categorías:', data);

      // Extraer categorías del response
      const categoriesData = data.success ? data.data : [];

      // Si no hay categorías, crear las por defecto
      if (categoriesData.length === 0) {
        console.log('📝 Creando categorías por defecto...');
        await createDefaultCategories();
        return await loadCategories(); // Recargar después de crear
      }

      // Mapear a formato frontend
      const categories = categoriesData.map((cat: any) => ({
        id: cat.categoryId,
        name: cat.name,
        type: cat.type,
        color: cat.color
      }));

      console.log('✅ Categorías mapeadas:', categories.length);
      return categories;

    } catch (error) {
      console.error('❌ Error cargando categorías:', error);
      // En caso de error, usar categorías por defecto con IDs temporales
      return DEFAULT_CATEGORIES.map((cat, index) => ({
        ...cat,
        id: `temp-cat-${index + 1}`
      }));
    }
  };

  const loadBudgets = async (): Promise<Budget[]> => {
    try {
      console.log('📥 Cargando presupuestos...');
      
      const response = await fetch(`${API_BASE_URL}/budgets`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📦 Respuesta presupuestos:', data);

      // Extraer presupuestos del response
      const budgetsData = data.success ? data.data : [];

      // Mapear a formato frontend
      const budgets = budgetsData.map((budget: any) => ({
        id: budget.budgetId,
        categoryId: budget.categoryId,
        amount: budget.amount,
        period: budget.period,
        spent: budget.spent || 0,
        year: budget.year,
        month: budget.month
      }));

      console.log('✅ Presupuestos mapeados:', budgets.length);
      return budgets;

    } catch (error) {
      console.error('❌ Error cargando presupuestos:', error);
      return [];
    }
  };

  const loadGoals = async (): Promise<FinancialGoal[]> => {
    try {
      console.log('📥 Cargando metas...');
      
      const response = await fetch(`${API_BASE_URL}/goals`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📦 Respuesta metas:', data);

      // Extraer metas del response
      const goalsData = data.success ? data.data : [];

      // Mapear a formato frontend
      const goals = goalsData.map((goal: any) => ({
        id: goal.goalId,
        name: goal.name,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        deadline: goal.deadline,
        description: goal.description
      }));

      console.log('✅ Metas mapeadas:', goals.length);
      return goals;

    } catch (error) {
      console.error('❌ Error cargando metas:', error);
      return [];
    }
  };

  // ========================================
  // FUNCIONES DE TRANSACCIONES
  // ========================================

  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    try {
      console.log('� === INICIANDO CREACIÓN DE TRANSACCIÓN ===');
      console.log('📝 Datos recibidos:', transaction);
      console.log('🔗 URL completa:', `${API_BASE_URL}/transactions`);
      console.log('🌐 Fetch disponible:', typeof fetch);
      
      setState(prev => ({ ...prev, loading: true }));

      const requestBody = {
        concepto: transaction.concepto,
        monto: transaction.monto,
        categoria: transaction.categoria,
        date: transaction.date,
        type: transaction.type,
        isFixed: transaction.isFixed || false,
        pagado: transaction.pagado || 'NO',
        metodoPago: transaction.metodoPago || 'TC',
        moneda: transaction.moneda || 'MXN',
        notas: transaction.notas || ''
      };

      console.log('📤 Request body preparado:', requestBody);
      console.log('📤 Request body JSON:', JSON.stringify(requestBody, null, 2));

      console.log('🔄 Iniciando fetch request...');
      const response = await fetch(`${API_BASE_URL}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      console.log('📡 Response recibido:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries())
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error response body:', errorText);
        throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Response data:', data);

      // Recargar datos
      console.log('🔄 Recargando datos después de crear transacción...');
      await refreshData();
      console.log('✅ Datos recargados exitosamente');

    } catch (error) {
      console.error('❌ ERROR COMPLETO EN addTransaction:', error);
      console.error('❌ Error stack:', error instanceof Error ? error.stack : 'No stack available');
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error agregando transacción: ${error}` 
      }));
      throw error;
    }
  };

  const updateTransaction = async (transaction: Transaction) => {
    try {
      console.log('📝 Actualizando transacción:', transaction);
      setState(prev => ({ ...prev, loading: true }));

      const response = await fetch(`${API_BASE_URL}/transactions/${transaction.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          concepto: transaction.concepto,
          monto: transaction.monto,
          categoria: transaction.categoria,
          date: transaction.date,
          type: transaction.type,
          isFixed: transaction.isFixed,
          pagado: transaction.pagado,
          metodoPago: transaction.metodoPago,
          moneda: transaction.moneda,
          notas: transaction.notas
        })
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Transacción actualizada');
      await refreshData();

    } catch (error) {
      console.error('❌ Error actualizando transacción:', error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error actualizando transacción: ${error}` 
      }));
      throw error;
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      console.log('📝 Eliminando transacción:', id);
      setState(prev => ({ ...prev, loading: true }));

      const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Transacción eliminada');
      await refreshData();

    } catch (error) {
      console.error('❌ Error eliminando transacción:', error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error eliminando transacción: ${error}` 
      }));
      throw error;
    }
  };

  // ========================================
  // FUNCIONES DE CATEGORÍAS
  // ========================================

  const createDefaultCategories = async () => {
    try {
      console.log('📝 Creando categorías por defecto...');
      
      for (const category of DEFAULT_CATEGORIES) {
        await fetch(`${API_BASE_URL}/categories`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(category)
        });
      }

      console.log('✅ Categorías por defecto creadas');

    } catch (error) {
      console.error('❌ Error creando categorías por defecto:', error);
    }
  };

  const addCategory = async (category: Omit<Category, 'id'>) => {
    try {
      console.log('📝 Agregando categoría:', category);
      setState(prev => ({ ...prev, loading: true }));

      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(category)
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Categoría creada');
      await refreshData();

    } catch (error) {
      console.error('❌ Error agregando categoría:', error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error agregando categoría: ${error}` 
      }));
      throw error;
    }
  };

  // ========================================
  // FUNCIONES DE PRESUPUESTOS
  // ========================================

  const addBudget = async (budget: Omit<Budget, 'id' | 'spent'>) => {
    try {
      console.log('📝 Agregando presupuesto:', budget);
      setState(prev => ({ ...prev, loading: true }));

      const response = await fetch(`${API_BASE_URL}/budgets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(budget)
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Presupuesto creado');
      await refreshData();

    } catch (error) {
      console.error('❌ Error agregando presupuesto:', error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error agregando presupuesto: ${error}` 
      }));
      throw error;
    }
  };

  const updateBudget = async (budget: Budget) => {
    try {
      console.log('📝 Actualizando presupuesto:', budget);
      setState(prev => ({ ...prev, loading: true }));

      const response = await fetch(`${API_BASE_URL}/budgets/${budget.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(budget)
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Presupuesto actualizado');
      await refreshData();

    } catch (error) {
      console.error('❌ Error actualizando presupuesto:', error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error actualizando presupuesto: ${error}` 
      }));
      throw error;
    }
  };

  const deleteBudget = async (id: string) => {
    try {
      console.log('📝 Eliminando presupuesto:', id);
      setState(prev => ({ ...prev, loading: true }));

      const response = await fetch(`${API_BASE_URL}/budgets/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Presupuesto eliminado');
      await refreshData();

    } catch (error) {
      console.error('❌ Error eliminando presupuesto:', error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error eliminando presupuesto: ${error}` 
      }));
      throw error;
    }
  };

  // ========================================
  // FUNCIONES DE METAS
  // ========================================

  const addGoal = async (goal: Omit<FinancialGoal, 'id'>) => {
    try {
      console.log('📝 Agregando meta:', goal);
      setState(prev => ({ ...prev, loading: true }));

      const response = await fetch(`${API_BASE_URL}/goals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goal)
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Meta creada');
      await refreshData();

    } catch (error) {
      console.error('❌ Error agregando meta:', error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error agregando meta: ${error}` 
      }));
      throw error;
    }
  };

  const updateGoal = async (goal: FinancialGoal) => {
    try {
      console.log('📝 Actualizando meta:', goal);
      setState(prev => ({ ...prev, loading: true }));

      const response = await fetch(`${API_BASE_URL}/goals/${goal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goal)
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Meta actualizada');
      await refreshData();

    } catch (error) {
      console.error('❌ Error actualizando meta:', error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error actualizando meta: ${error}` 
      }));
      throw error;
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      console.log('📝 Eliminando meta:', id);
      setState(prev => ({ ...prev, loading: true }));

      const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Meta eliminada');
      await refreshData();

    } catch (error) {
      console.error('❌ Error eliminando meta:', error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: `Error eliminando meta: ${error}` 
      }));
      throw error;
    }
  };

  // ========================================
  // FUNCIONES DE GASTOS FIJOS
  // ========================================

  const addFixedExpenseFromMonth = async (transaction: Omit<Transaction, 'id'>, fromYear: number, fromMonth: number) => {
    try {
      console.log('📝 Agregando gasto fijo desde mes:', transaction, fromYear, fromMonth);
      setState(prev => ({ ...prev, loading: true }));

      // Crear múltiples transacciones para cada mes desde fromMonth hasta diciembre
      const transactionsToCreate = [];
      const today = new Date();
      
      for (let month = fromMonth; month <= 11; month++) {
        const dayOfMonth = (fromYear === today.getFullYear() && month === today.getMonth()) 
          ? today.getDate() 
          : 1;
        
        // Determinar estado de pago basado en si es mes pasado o futuro
        let pagado: 'SI' | 'NO';
        if (fromYear < today.getFullYear() || 
            (fromYear === today.getFullYear() && month < today.getMonth())) {
          pagado = 'SI';
        } else {
          pagado = 'NO';
        }

        transactionsToCreate.push({
          ...transaction,
          date: `${fromYear}-${(month + 1).toString().padStart(2, '0')}-${dayOfMonth.toString().padStart(2, '0')}`,
          pagado,
          isFixed: true,
          type: 'expense' as const
        });
      }

      // Crear todas las transacciones una por una
      for (const trans of transactionsToCreate) {
        await addTransaction(trans);
      }

      console.log(`✅ ${transactionsToCreate.length} gastos fijos creados`);

    } catch (error) {
      console.error('❌ Error creando gastos fijos:', error);
      throw error;
    }
  };

  const deleteFixedExpenseFromMonth = async (transaction: Transaction, fromYear: number, fromMonth: number) => {
    try {
      console.log('📝 Eliminando gasto fijo desde mes:', transaction, fromYear, fromMonth);
      setState(prev => ({ ...prev, loading: true }));

      // Encontrar todas las transacciones fijas similares desde el mes especificado
      const transactionsToDelete = state.transactions.filter(t => {
        if (!t.isFixed || t.concepto !== transaction.concepto || t.categoria !== transaction.categoria) {
          return false;
        }
        
        const transactionDate = new Date(t.date.replace(/-/g, '/'));
        const transactionYear = transactionDate.getFullYear();
        const transactionMonth = transactionDate.getMonth();
        
        return transactionYear >= fromYear && 
               (transactionYear > fromYear || transactionMonth >= fromMonth);
      });

      // Eliminar cada transacción
      for (const trans of transactionsToDelete) {
        await deleteTransaction(trans.id);
      }

      console.log(`✅ ${transactionsToDelete.length} gastos fijos eliminados`);

    } catch (error) {
      console.error('❌ Error eliminando gastos fijos:', error);
      throw error;
    }
  };

  const updateFixedTransactionAmount = async (transaction: Transaction, newAmount: number) => {
    try {
      console.log('📝 Actualizando monto de gasto fijo:', transaction, newAmount);
      setState(prev => ({ ...prev, loading: true }));

      // Encontrar todas las transacciones fijas futuras con el mismo concepto
      const transactionsToUpdate = state.transactions.filter(t => {
        if (!t.isFixed || t.concepto !== transaction.concepto || t.categoria !== transaction.categoria) {
          return false;
        }
        
        const transactionDate = new Date(t.date.replace(/-/g, '/'));
        const referenceDate = new Date(transaction.date.replace(/-/g, '/'));
        
        return transactionDate >= referenceDate;
      });

      // Actualizar cada transacción
      for (const trans of transactionsToUpdate) {
        const updatedTransaction = {
          ...trans,
          monto: transaction.type === 'expense' ? -Math.abs(newAmount) : Math.abs(newAmount)
        };
        await updateTransaction(updatedTransaction);
      }

      console.log(`✅ ${transactionsToUpdate.length} gastos fijos actualizados`);

    } catch (error) {
      console.error('❌ Error actualizando gastos fijos:', error);
      throw error;
    }
  };

  return (
    <CloudFinanceContext.Provider value={{
      state,
      refreshData,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      addBudget,
      updateBudget,
      deleteBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      addFixedExpenseFromMonth,
      deleteFixedExpenseFromMonth,
      updateFixedTransactionAmount
    }}>
      {children}
    </CloudFinanceContext.Provider>
  );
}

export function useCloudFinance() {
  const context = useContext(CloudFinanceContext);
  if (context === undefined) {
    throw new Error('useCloudFinance must be used within a CloudFinanceProvider');
  }
  return context;
}