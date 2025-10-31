import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTransactionForDetectedExpense } from '../services/expenseAutomation';
import { smsAnalyzerService } from '../services/smsAnalyzer';

const DETECTED_EXPENSES_QUERY_KEY = 'detectedExpenses';

export function useDetectedExpenses() {
  const queryClient = useQueryClient();

  // Fetch detected expenses from local storage
  const { data: detectedExpenses, isLoading, refetch } = useQuery({
    queryKey: [DETECTED_EXPENSES_QUERY_KEY],
    queryFn: () => smsAnalyzerService.getDetectedExpenses(),
    staleTime: 1000, // 1 second - keep fresh
    refetchInterval: 5000, // Refetch every 5 seconds for real-time feel
  });

  // Accept expense - creates transaction and removes from local storage
  const acceptExpense = useMutation({
    mutationFn: async ({
      expenseId,
      categoryId,
      userShare,
    }: {
      expenseId: string;
      categoryId?: string;
      userShare?: number;
    }) => {
      console.log('[Detected Expenses] Accepting expense:', expenseId);

      const transaction = await createTransactionForDetectedExpense({
        expenseId,
        categoryId,
        userShare,
        notifyOnSuccess: false,
      });

      if (!transaction) {
        throw new Error('Failed to create transaction');
      }

      console.log('[Detected Expenses] ✅ Accepted and created transaction:', transaction.id);
      return transaction;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DETECTED_EXPENSES_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['monthlyTotals'] });
    },
    onError: (error) => {
      console.error('[Detected Expenses] Error accepting:', error);
    },
  });

  // Reject expense - just removes from local storage
  const rejectExpense = useMutation({
    mutationFn: async (expenseId: string) => {
      console.log('[Detected Expenses] Rejecting expense:', expenseId);
      
      // Simply remove from local storage
      await smsAnalyzerService.removeDetectedExpense(expenseId);
      
      console.log('[Detected Expenses] ✅ Rejected and removed:', expenseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DETECTED_EXPENSES_QUERY_KEY] });
    },
    onError: (error) => {
      console.error('[Detected Expenses] Error rejecting:', error);
    },
  });

  // Clear all detected expenses
  const clearAll = useMutation({
    mutationFn: async () => {
      console.log('[Detected Expenses] Clearing all expenses');
      await smsAnalyzerService.clearAllDetectedExpenses();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DETECTED_EXPENSES_QUERY_KEY] });
    },
  });

  return {
    // Data
    detectedExpenses: detectedExpenses || [],
    pendingCount: detectedExpenses?.length || 0,
    hasPendingExpenses: (detectedExpenses?.length || 0) > 0,
    
    // Loading states
    isLoading,
    isAccepting: acceptExpense.isPending,
    isRejecting: rejectExpense.isPending,
    
    // Actions
    acceptExpense: acceptExpense.mutate,
    rejectExpense: rejectExpense.mutate,
    clearAll: clearAll.mutate,
    refetch,
  };
}
