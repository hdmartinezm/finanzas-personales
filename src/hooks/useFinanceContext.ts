// Hook principal para el contexto de finanzas en la nube
import { useCloudFinance } from '../context/CloudFinanceContext';

export function useFinanceContext() {
  return useCloudFinance();
}