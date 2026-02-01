import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, Category, Budget, FinancialGoal } from '../types';

interface SimpleFinanceState {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  goals: FinancialGoal[];
  loading: boolean;
  error: string | null;
}

interface SimpleFinanceContextType {
  state: SimpleFinanceState;
  refreshData: () => Promise<void>;
  
  // Transactions
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  
  // Categories
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  
  // Budgets (placeholder)
  addBudget: (budget: Omit<Budget, 'id' | 'spent'>) => Promise<void>;
  updateBudget: (budget: Budget) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  
  // Goals (placeholder)
  addGoal: (goal: Omit<FinancialGoal, 'id'>) => Promise<void>;
  updateGoal: (goal: FinancialGoal) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  
  // Fixed expenses helpers (placeholder)
  addFixedExpenseFromMonth: (transaction: Omit<Transaction, 'id'>, fromYear: number, fromMonth: number) => Promise<void>;
  deleteFixedExpenseFromMonth: (transaction: Transaction, fromYear: number, fromMonth: number) => Promise<void>;
  updateFixedTransactionAmount: (transaction: Transaction, newAmount: number) => Promise<void>;
}

const SimpleFinanceContext = createContext<SimpleFinanceContextType | undefined>(undefined);

const API_BASE_URL = 'https://jp94t3dldf.execute-api.us-east-1.amazonaws.com/prod/api/v1';

export function SimpleFinanceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SimpleFinanceState>({
    transactions: [],
    categories: [],
    budgets: [],
    goals: [],
    loading: true,
    error: null
  });

  // Función para cargar categorías directamente
  const loadCategories = async (): Promise<Category[]> => {
    try {
      console.log('🔄 Cargando categorías...');
      
      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📦 Respuesta cruda:', data);

      // Extraer datos
      const categoriesData = data.success ? data.data : data;
      
      // Mapear a formato frontend
      const categories = categoriesData.map((cat: any) => ({
        id: cat.categoryId,
        name: cat.name,
        type: cat.type,
        color: cat.color
      }));

      console.log('✅ Categorías mapeadas:', categories);
      return categories;

    } catch (error) {
      console.error('❌ Error cargando categorías:', error);
      throw error;
    }
  };

  // Función para crear categorías por defecto
  const createDefaultCategories = async (): Promise<Category[]> => {
    const defaultCategories = [
      { name: 'Hogar', type: 'expense' as const, color: '#ef4444' },
      { name: 'Servicios', type: 'expense' as const, color: '#f97316' },
      { name: 'Seguros', type: 'expense' as const, color: '#eab308' },
      { name: 'Educacion', type: 'expense' as const, color: '#22c55e' },
      { name: 'Manutencion', type: 'expense' as const, color: '#3b82f6' },
      { name: 'Tarjetas', type: 'expense' as const, color: '#8b5cf6' },
      { name: 'Otros', type: 'expense' as const, color: '#6b7280' },
      { name: 'Ingresos', type: 'income' as const, color: '#10b981' },
    ];

    const createdCategories: Category[] = [];

    for (const category of defaultCategories) {
      try {
        const response = await fetch(`${API_BASE_URL}/categories`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(category)
        });

        if (response.ok) {
          const data = await response.json();
          const categoryData = data.success ? data.data : data;
          
          createdCategories.push({
            id: categoryData.categoryId,
            name: categoryData.name,
            type: categoryData.type,
            color: categoryData.color
          });
          
          console.log(`✅ Categoría creada: ${category.name}`);
        }
      } catch (error) {
        console.error(`❌ Error creando ${category.name}:`, error);
      }
    }

    return createdCategories;
  };

  // Función principal para refrescar datos
  const refreshData = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      console.log('🚀 Iniciando carga de datos...');

      // Cargar categorías
      let categories = await loadCategories();
      
      // Si no hay categorías, crear las por defecto
      if (categories.length === 0) {
        console.log('📝 No hay categorías, creando por defecto...');
        categories = await createDefaultCategories();
      }

      // Por ahora, solo cargar categorías (las otras entidades después)
      setState({
        transactions: [],
        categories,
        budgets: [],
        goals: [],
        loading: false,
        error: null
      });

      console.log('✅ Datos cargados exitosamente:', {
        categories: categories.length
      });

    } catch (error) {
      console.error('❌ Error general:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Error desconocido'
      }));
    }
  };

  // Cargar datos al inicializar
  useEffect(() => {
    refreshData();
  }, []);

  // Función para agregar transacción (placeholder)
  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    console.log('📝 Agregando transacción:', transaction);
    // TODO: Implementar
  };

  // Función para actualizar transacción (placeholder)
  const updateTransaction = async (transaction: Transaction) => {
    console.log('📝 Actualizando transacción:', transaction);
    // TODO: Implementar
  };

  // Función para eliminar transacción (placeholder)
  const deleteTransaction = async (id: string) => {
    console.log('📝 Eliminando transacción:', id);
    // TODO: Implementar
  };

  // Función para agregar categoría
  const addCategory = async (category: Omit<Category, 'id'>) => {
    try {
      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(category)
      });

      if (response.ok) {
        await refreshData(); // Recargar datos
      }
    } catch (error) {
      console.error('Error agregando categoría:', error);
    }
  };

  // Funciones placeholder para budgets
  const addBudget = async (budget: Omit<Budget, 'id' | 'spent'>) => {
    console.log('📝 Agregando presupuesto:', budget);
    // TODO: Implementar
  };

  const updateBudget = async (budget: Budget) => {
    console.log('📝 Actualizando presupuesto:', budget);
    // TODO: Implementar
  };

  const deleteBudget = async (id: string) => {
    console.log('📝 Eliminando presupuesto:', id);
    // TODO: Implementar
  };

  // Funciones placeholder para goals
  const addGoal = async (goal: Omit<FinancialGoal, 'id'>) => {
    console.log('📝 Agregando meta:', goal);
    // TODO: Implementar
  };

  const updateGoal = async (goal: FinancialGoal) => {
    console.log('📝 Actualizando meta:', goal);
    // TODO: Implementar
  };

  const deleteGoal = async (id: string) => {
    console.log('📝 Eliminando meta:', id);
    // TODO: Implementar
  };

  // Funciones placeholder para fixed expenses
  const addFixedExpenseFromMonth = async (transaction: Omit<Transaction, 'id'>, fromYear: number, fromMonth: number) => {
    console.log('📝 Agregando gasto fijo desde mes:', transaction, fromYear, fromMonth);
    // TODO: Implementar
  };

  const deleteFixedExpenseFromMonth = async (transaction: Transaction, fromYear: number, fromMonth: number) => {
    console.log('📝 Eliminando gasto fijo desde mes:', transaction, fromYear, fromMonth);
    // TODO: Implementar
  };

  const updateFixedTransactionAmount = async (transaction: Transaction, newAmount: number) => {
    console.log('📝 Actualizando monto de gasto fijo:', transaction, newAmount);
    // TODO: Implementar
  };

  return (
    <SimpleFinanceContext.Provider value={{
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
    </SimpleFinanceContext.Provider>
  );
}

export function useSimpleFinance() {
  const context = useContext(SimpleFinanceContext);
  if (context === undefined) {
    throw new Error('useSimpleFinance must be used within a SimpleFinanceProvider');
  }
  return context;
}