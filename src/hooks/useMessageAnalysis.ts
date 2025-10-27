import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { DetectedExpense, messageAnalysisService } from '../services/messageAnalysis';
import { useCategories } from './useCategories';
import { useCreateTransaction } from './useTransactions';

const MESSAGE_ANALYSIS_QUERY_KEY = 'messageAnalysis';

export function useMessageAnalysis() {
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);
  const [pendingExpenses, setPendingExpenses] = useState<DetectedExpense[]>([]);
  const [dismissedExpenses, setDismissedExpenses] = useState<Set<string>>(new Set());

  const queryClient = useQueryClient();
  const createTransaction = useCreateTransaction();
  const { data: categories } = useCategories();

  // Query for stored analysis results
  const { data: analysisResults, isLoading, refetch } = useQuery({
    queryKey: [MESSAGE_ANALYSIS_QUERY_KEY],
    queryFn: () => messageAnalysisService.getStoredAnalysisResults(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Mutation to run new analysis
  const runAnalysisMutation = useMutation({
    mutationFn: () => messageAnalysisService.analyzeMessagesForExpenses(),
    onSuccess: (results) => {
      if (results.expenses.length > 0) {
        setPendingExpenses(results.expenses);
        setShowNotificationDrawer(true);
      }
      // Note: If no expenses found, the UI will show the feedback message
    },
    onError: (error) => {
      console.error('Analysis failed:', error);
    },
  });

  // Auto-run analysis on mount if needed
  useEffect(() => {
    const checkAndRunAnalysis = async () => {
      const shouldRun = await messageAnalysisService.shouldRunAnalysis();
      if (shouldRun) {
        runAnalysisMutation.mutate();
      } else if (analysisResults && analysisResults.expenses.length > 0) {
        setPendingExpenses(analysisResults.expenses);
      }
    };

    checkAndRunAnalysis();
  }, []);

  // Filter out dismissed expenses
  const filteredExpenses = pendingExpenses.filter(
    expense => !dismissedExpenses.has(expense.id)
  );

  const handleConfirmExpense = useCallback(
    async (expense: DetectedExpense, userShare: number, categoryId?: string) => {
      try {
        // Find or create category
        let finalCategoryId = null;
        if (categoryId && categories) {
          const existingCategory = categories.find(cat => cat.id === categoryId);
          if (existingCategory) {
            finalCategoryId = existingCategory.id;
          }
        }

        // Create transaction
        await createTransaction.mutateAsync({
          transaction: {
            amount: userShare,
            type: 'expense',
            category_id: finalCategoryId,
            note: `${expense.description}${expense.merchant ? ` at ${expense.merchant}` : ''}`,
            occurred_at: expense.timestamp,
            is_shared: !!(expense.participants && expense.participants.length > 0),
          },
          splits: expense.participants && expense.participants.length > 0 ? 
            expense.participants.map(participant => ({
              participant_name: participant,
              share_amount: (expense.totalAmount || expense.amount) / (expense.participants?.length || 1),
            })) : undefined,
        });

        // Remove from pending
        setPendingExpenses(prev => prev.filter(e => e.id !== expense.id));
        
        // Close drawer if no more expenses
        if (filteredExpenses.length <= 1) {
          setShowNotificationDrawer(false);
        }
      } catch (error) {
        console.error('Error creating transaction:', error);
        // You might want to show an error toast here
      }
    },
    [createTransaction, categories, filteredExpenses.length]
  );

  const handleDismissExpense = useCallback((expenseId: string) => {
    setDismissedExpenses(prev => new Set(Array.from(prev).concat(expenseId)));
    setPendingExpenses(prev => prev.filter(e => e.id !== expenseId));
    
    // Close drawer if no more expenses
    if (filteredExpenses.length <= 1) {
      setShowNotificationDrawer(false);
    }
  }, [filteredExpenses.length]);

  const handleCloseDrawer = useCallback(() => {
    setShowNotificationDrawer(false);
  }, []);

  const handleRunAnalysis = useCallback(() => {
    runAnalysisMutation.mutate();
  }, [runAnalysisMutation]);

  const handleClearResults = useCallback(async () => {
    await messageAnalysisService.clearStoredResults();
    setPendingExpenses([]);
    setDismissedExpenses(new Set());
    queryClient.invalidateQueries({ queryKey: [MESSAGE_ANALYSIS_QUERY_KEY] });
  }, [queryClient]);

  return {
    // State
    showNotificationDrawer,
    detectedExpenses: filteredExpenses,
    isLoading: isLoading || runAnalysisMutation.isPending,
    
    // Actions
    handleConfirmExpense,
    handleDismissExpense,
    handleCloseDrawer,
    handleRunAnalysis,
    handleClearResults,
    
    // Analysis results
    analysisResults,
    hasNewExpenses: filteredExpenses.length > 0,
  };
}
