import { ExpenseNotificationDrawer } from '@/src/components/ExpenseNotificationDrawer';
import { Card } from '@/src/components/ui/Card';
import { useDetectedExpenses } from '@/src/hooks/useDetectedExpenses';
import { useMonthlyTotals } from '@/src/hooks/useTransactions';
import { formatCurrency } from '@/src/utils/currency';
import { formatMonth, getNextMonth, getPreviousMonth } from '@/src/utils/dates';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function DashboardScreen() {
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [showDrawer, setShowDrawer] = useState(false);
  const [focusedExpenseId, setFocusedExpenseId] = useState<string | undefined>(undefined);
  const { data: totals, isLoading, error } = useMonthlyTotals(selectedMonth);
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ focusExpenseId?: string }>();
  const router = useRouter();
  
  // Detected expenses hook
  const {
    detectedExpenses,
    hasPendingExpenses,
    acceptExpense,
    rejectExpense,
    isAccepting,
    isRejecting,
  } = useDetectedExpenses();

  const handlePreviousMonth = () => {
    setSelectedMonth(getPreviousMonth(selectedMonth));
  };

  const handleNextMonth = () => {
    setSelectedMonth(getNextMonth(selectedMonth));
  };

  const handleToggleDrawer = () => {
    if (showDrawer) {
      setFocusedExpenseId(undefined);
    }
    setShowDrawer(!showDrawer);
  };

  useEffect(() => {
    if (typeof params.focusExpenseId === 'string' && params.focusExpenseId.length > 0) {
      setFocusedExpenseId(params.focusExpenseId);
      setShowDrawer(true);
      router.replace({ pathname: '/(app)/dashboard', params: {} });
    }
  }, [params.focusExpenseId, router]);

  const budgetProgress = totals && totals.monthlyBudget > 0
    ? Math.min((totals.totalSpent / totals.monthlyBudget) * 100, 100)
    : 0;

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-neutral-950">
      {/* Dashboard Header */}
      <View 
        className="flex-row items-center justify-between px-6 py-4 bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-800"
        style={{ paddingTop: insets.top + 16 }}
      >
        <View className="flex-row items-center">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </Text>
          {hasPendingExpenses && (
            <View className="ml-3 flex-row items-center">
              <View className="w-3 h-3 bg-red-500 rounded-full" />
              <Text className="ml-1 text-xs text-red-500 font-medium">
                {detectedExpenses.length} new
              </Text>
            </View>
          )}
        </View>
        
        <TouchableOpacity
          onPress={handleToggleDrawer}
          disabled={isAccepting || isRejecting}
          className="p-2 rounded-lg bg-blue-500 active:bg-blue-600 disabled:bg-gray-300"
          style={{ minWidth: 40, minHeight: 40 }}
        >
          {(isAccepting || isRejecting) ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text className="text-white text-lg">🔔</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Month Selector */}
      <View className="flex-row items-center justify-between px-6 py-4 bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-800">
        <TouchableOpacity
          onPress={handlePreviousMonth}
          className="p-2 rounded-lg bg-gray-100 dark:bg-neutral-800"
        >
          <Text className="text-xl">◀</Text>
        </TouchableOpacity>
        
        <Text className="text-xl font-semibold text-gray-900 dark:text-white">
          {formatMonth(selectedMonth)}
        </Text>
        
        <TouchableOpacity
          onPress={handleNextMonth}
          className="p-2 rounded-lg bg-gray-100 dark:bg-neutral-800"
        >
          <Text className="text-xl">▶</Text>
        </TouchableOpacity>
      </View>


      <View className="px-6 py-6">
        {isLoading ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : error ? (
          <Card>
            <Text className="text-red-500 text-center">Error loading data</Text>
          </Card>
        ) : totals ? (
          <>
            {/* Summary Card */}
            <Card className="mb-6">
              <Text className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                Total Spent This Month
              </Text>
              <Text className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {formatCurrency(totals.totalSpent)}
              </Text>

              <View className="mb-2">
                <View className="flex-row justify-between mb-1">
                  <Text className="text-sm text-gray-600 dark:text-gray-400">Budget Progress</Text>
                  <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                    {budgetProgress.toFixed(0)}%
                  </Text>
                </View>
                <View className="h-2 bg-gray-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <View
                    className={`h-full ${budgetProgress > 90 ? 'bg-red-500' : budgetProgress > 70 ? 'bg-yellow-500' : 'bg-green-500'}`}
                    style={{ width: `${budgetProgress}%` }}
                  />
                </View>
              </View>

              <View className="flex-row justify-between mt-4 pt-4 border-t border-gray-200 dark:border-neutral-800">
                <View>
                  <Text className="text-xs text-gray-500 dark:text-gray-400">Remaining</Text>
                  <Text className={`text-lg font-semibold ${totals.budgetRemaining >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {formatCurrency(Math.abs(totals.budgetRemaining))}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-gray-500 dark:text-gray-400">Income</Text>
                  <Text className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                    {formatCurrency(totals.totalIncome)}
                  </Text>
                </View>
              </View>
            </Card>

            {/* Categories Breakdown */}
            <Card>
              <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Top Categories
              </Text>
              {totals.categoriesBreakdown.length > 0 ? (
                totals.categoriesBreakdown.map((category, index) => (
                  <View
                    key={category.category_id || 'uncategorized'}
                    className={`flex-row items-center justify-between py-3 ${
                      index < totals.categoriesBreakdown.length - 1 ? 'border-b border-gray-200 dark:border-neutral-800' : ''
                    }`}
                  >
                    <View className="flex-row items-center flex-1">
                      <Text className="text-2xl mr-3">{category.category_icon || '📌'}</Text>
                      <Text className="text-base text-gray-900 dark:text-white font-medium">
                        {category.category_name}
                      </Text>
                    </View>
                    <Text className="text-base font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(category.total)}
                    </Text>
                  </View>
                ))
              ) : (
                <Text className="text-center text-gray-500 dark:text-gray-400 py-4">
                  No expenses this month
                </Text>
              )}
            </Card>
          </>
        ) : null}
      </View>

      {/* Expense Notification Drawer */}
      <ExpenseNotificationDrawer
        visible={showDrawer}
        onClose={() => {
          setShowDrawer(false);
          setFocusedExpenseId(undefined);
        }}
        detectedExpenses={detectedExpenses}
        initialExpenseId={focusedExpenseId}
        onInitialExpenseHandled={() => setFocusedExpenseId(undefined)}
        onConfirmExpense={async (expense, userShare, categoryId) => {
          await acceptExpense({ expenseId: expense.id, categoryId, userShare });
        }}
        onDismissExpense={(expenseId) => {
          rejectExpense(expenseId);
        }}
      />
    </ScrollView>
  );
}

