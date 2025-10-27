import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { CategorySpending, CreateTransaction, CreateTransactionSplit, MonthlyTotals, Transaction } from '../types/db';
import { getMonthEnd, getMonthStart } from '../utils/dates';

const TRANSACTIONS_QUERY_KEY = 'transactions';
const MONTHLY_TOTALS_QUERY_KEY = 'monthlyTotals';
const PAGE_SIZE = 20;

interface UseTransactionsParams {
  month?: Date;
}

export function useTransactions({ month }: UseTransactionsParams = {}) {
  const user = useAuthStore((state) => state.user);
  const monthStart = month ? getMonthStart(month) : undefined;
  const monthEnd = month ? getMonthEnd(month) : undefined;

  return useInfiniteQuery({
    queryKey: [TRANSACTIONS_QUERY_KEY, user?.id, monthStart, monthEnd],
    queryFn: async ({ pageParam = 0 }) => {
      if (!user) throw new Error('User not authenticated');

      let query = supabase
        .from('transactions')
        .select(`
          *,
          category:categories(*),
          splits:transaction_splits(*)
        `)
        .eq('user_id', user.id)
        .order('occurred_at', { ascending: false })
        .range(pageParam * PAGE_SIZE, (pageParam + 1) * PAGE_SIZE - 1);

      // Filter by month if provided
      if (monthStart && monthEnd) {
        query = query
          .gte('occurred_at', monthStart)
          .lte('occurred_at', monthEnd);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Transaction[];
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.length === PAGE_SIZE ? allPages.length : undefined;
    },
    enabled: !!user,
  });
}

export function useMonthlyTotals(month: Date) {
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const monthStart = getMonthStart(month);
  const monthEnd = getMonthEnd(month);

  return useQuery({
    queryKey: [MONTHLY_TOTALS_QUERY_KEY, user?.id, monthStart, monthEnd, profile?.monthly_budget],
    queryFn: async () => {
      if (!user) throw new Error('User not authenticated');

      // Fetch profile to ensure we have the latest budget
      let budget = 0;
      if (profile) {
        budget = profile.monthly_budget || 0;
      } else {
        // If profile not in store, fetch it directly
        const { data: profileData } = await supabase
          .from('profiles')
          .select('monthly_budget')
          .eq('id', user.id)
          .single();
        budget = profileData?.monthly_budget || 0;
      }

      // Fetch all transactions for the month
      const { data: transactions, error } = await supabase
        .from('transactions')
        .select(`
          *,
          category:categories(*)
        `)
        .eq('user_id', user.id)
        .gte('occurred_at', monthStart)
        .lte('occurred_at', monthEnd);

      if (error) throw error;

      // Calculate totals
      const totalSpent = transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const totalIncome = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const budgetRemaining = budget - totalSpent;

      // Calculate category breakdown
      const categoryMap = new Map<string, CategorySpending>();
      
      transactions
        .filter((t) => t.type === 'expense')
        .forEach((t) => {
          const categoryId = t.category_id || 'uncategorized';
          const categoryName = t.category?.name || 'Uncategorized';
          const categoryIcon = t.category?.icon || '📌';
          
          if (!categoryMap.has(categoryId)) {
            categoryMap.set(categoryId, {
              category_id: t.category_id,
              category_name: categoryName,
              category_icon: categoryIcon,
              total: 0,
            });
          }
          
          const existing = categoryMap.get(categoryId)!;
          existing.total += Number(t.amount);
        });

      const categoriesBreakdown = Array.from(categoryMap.values())
        .sort((a, b) => b.total - a.total)
        .slice(0, 5); // Top 5

      return {
        totalSpent,
        totalIncome,
        monthlyBudget: budget,
        budgetRemaining,
        categoriesBreakdown,
      } as MonthlyTotals;
    },
    enabled: !!user,
  });
}

interface CreateTransactionParams {
  transaction: CreateTransaction;
  splits?: Omit<CreateTransactionSplit, 'transaction_id'>[];
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: async ({ transaction, splits }: CreateTransactionParams) => {
      if (!user) throw new Error('User not authenticated');

      // Create the transaction
      const { data: newTransaction, error: transactionError } = await supabase
        .from('transactions')
        .insert({
          ...transaction,
          user_id: user.id,
        })
        .select()
        .single();

      if (transactionError) throw transactionError;

      // Create splits if provided
      if (splits && splits.length > 0 && newTransaction) {
        const splitsWithTransactionId = splits.map((split) => ({
          ...split,
          transaction_id: newTransaction.id,
        }));

        const { error: splitsError } = await supabase
          .from('transaction_splits')
          .insert(splitsWithTransactionId);

        if (splitsError) throw splitsError;
      }

      return newTransaction as Transaction;
    },
    onSuccess: () => {
      // Invalidate all transaction-related queries
      queryClient.invalidateQueries({ queryKey: [TRANSACTIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MONTHLY_TOTALS_QUERY_KEY] });
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      transactionId, 
      updates 
    }: { 
      transactionId: string; 
      updates: Partial<Omit<CreateTransaction, 'user_id'>>
    }) => {
      const { data, error } = await supabase
        .from('transactions')
        .update(updates)
        .eq('id', transactionId)
        .select()
        .single();

      if (error) throw error;
      return data as Transaction;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TRANSACTIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MONTHLY_TOTALS_QUERY_KEY] });
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (transactionId: string) => {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', transactionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TRANSACTIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MONTHLY_TOTALS_QUERY_KEY] });
    },
  });
}

