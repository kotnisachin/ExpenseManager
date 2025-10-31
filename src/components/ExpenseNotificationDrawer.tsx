import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DetectedExpense } from '../types/local';
import { formatCurrency } from '../utils/currency';
import { formatDate } from '../utils/dates';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

interface ExpenseNotificationDrawerProps {
  visible: boolean;
  onClose: () => void;
  detectedExpenses: DetectedExpense[];
  onConfirmExpense: (expense: DetectedExpense, userShare: number, category?: string) => void;
  onDismissExpense: (expenseId: string) => void;
  initialExpenseId?: string;
  onInitialExpenseHandled?: () => void;
}

// const { height: screenHeight } = Dimensions.get('window');

export function ExpenseNotificationDrawer({
  visible,
  onClose,
  detectedExpenses,
  onConfirmExpense,
  onDismissExpense,
  initialExpenseId,
  onInitialExpenseHandled,
}: ExpenseNotificationDrawerProps) {
  const insets = useSafeAreaInsets();
  const [editingExpense, setEditingExpense] = useState<DetectedExpense | null>(null);
  const [userShare, setUserShare] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [hasOpenedInitial, setHasOpenedInitial] = useState(false);

  const categories = [
    { id: 'food', name: 'Food & Dining', icon: '🍽️' },
    { id: 'transport', name: 'Transportation', icon: '🚗' },
    { id: 'shopping', name: 'Shopping', icon: '🛍️' },
    { id: 'entertainment', name: 'Entertainment', icon: '🎬' },
    { id: 'utilities', name: 'Utilities', icon: '⚡' },
    { id: 'healthcare', name: 'Healthcare', icon: '🏥' },
    { id: 'other', name: 'Other', icon: '📌' },
  ];

  const handleEditExpense = (expense: DetectedExpense) => {
    setEditingExpense(expense);
    setUserShare(expense.userShare?.toString() || expense.amount.toString());
    setSelectedCategory(expense.category || '');
  };

  useEffect(() => {
    if (!visible) {
      setHasOpenedInitial(false);
      return;
    }

    if (initialExpenseId && !hasOpenedInitial) {
      const target = detectedExpenses.find((expense) => expense.id === initialExpenseId);
      if (target) {
        setEditingExpense(target);
        setUserShare(target.userShare?.toString() || target.amount.toString());
        setSelectedCategory(target.category || '');
        setHasOpenedInitial(true);
        onInitialExpenseHandled?.();
      }
    }
  }, [visible, initialExpenseId, detectedExpenses, hasOpenedInitial, onInitialExpenseHandled]);

  const handleConfirmEdit = () => {
    if (!editingExpense || !userShare) return;

    const shareAmount = parseFloat(userShare);
    if (isNaN(shareAmount) || shareAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    onConfirmExpense(editingExpense, shareAmount, selectedCategory || undefined);
    setEditingExpense(null);
    setUserShare('');
    setSelectedCategory('');
  };

  const handleDismiss = (expenseId: string) => {
    onDismissExpense(expenseId);
  };

  const renderExpenseCard = (expense: DetectedExpense) => (
    <Card key={expense.id} className="mb-4">
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {expense.description}
          </Text>
          {expense.merchant && (
            <Text className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              at {expense.merchant}
            </Text>
          )}
          <Text className="text-sm text-gray-500 dark:text-gray-400">
            {formatDate(expense.smsTimestamp)}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-xl font-bold text-red-600 dark:text-red-400">
            -{formatCurrency(expense.amount)}
          </Text>
          {expense.totalAmount && expense.totalAmount !== expense.amount && (
            <Text className="text-xs text-gray-500 dark:text-gray-400">
              Total: {formatCurrency(expense.totalAmount)}
            </Text>
          )}
        </View>
      </View>

      <View className="mb-3 p-3 bg-gray-50 dark:bg-neutral-800 rounded-lg">
        <Text className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          Original message:
        </Text>
        <Text className="text-sm text-gray-800 dark:text-gray-200 italic">
          &quot;{expense.smsContent}&quot;
        </Text>
      </View>

      {expense.participants && expense.participants.length > 0 && (
        <View className="mb-3">
          <Text className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            Split with: {expense.participants.join(', ')}
          </Text>
          <Text className="text-sm text-gray-600 dark:text-gray-400">
            Your share: {formatCurrency(expense.userShare || expense.amount)}
          </Text>
        </View>
      )}

      <View className="flex-row gap-4">
        <Button
          title="Track This"
          onPress={() => handleEditExpense(expense)}
          className="flex-1 bg-blue-500"
        />
        <Button
          title="Dismiss"
          onPress={() => handleDismiss(expense.id)}
          variant="outline"
          className="flex-1"
        />
      </View>
    </Card>
  );

  const renderEditModal = () => (
      <Modal
        visible={!!editingExpense}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-gray-50 dark:bg-neutral-950" style={{ paddingTop: insets.top }}>
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200 dark:border-neutral-800">
          <Text className="text-xl font-semibold text-gray-900 dark:text-white">
            Edit Expense
          </Text>
          <TouchableOpacity
            onPress={() => setEditingExpense(null)}
            className="p-2"
          >
            <Text className="text-xl">✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-4">
          {editingExpense && (
            <>
              <Card className="mb-4">
                <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {editingExpense.description}
                </Text>
                <Text className="text-sm text-gray-600 dark:text-gray-400">
                  Original: {formatCurrency(editingExpense.totalAmount || editingExpense.amount)}
                </Text>
              </Card>

              <Card className="mb-4">
                <Text className="text-base font-medium text-gray-900 dark:text-white mb-3">
                  Your Share Amount
                </Text>
                <TextInput
                  value={userShare}
                  onChangeText={setUserShare}
                  placeholder="Enter your share"
                  keyboardType="numeric"
                  className="border border-gray-300 dark:border-neutral-700 rounded-lg p-3 text-gray-900 dark:text-white bg-white dark:bg-neutral-900"
                />
                <Text className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Enter the amount you&apos;re responsible for
                </Text>
              </Card>

              <Card className="mb-6">
                <Text className="text-base font-medium text-gray-900 dark:text-white mb-3">
                  Category
                </Text>
                <View className="flex-row flex-wrap">
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category.id}
                      onPress={() => setSelectedCategory(category.id)}
                      className={`mr-2 mb-2 px-3 py-2 rounded-lg border ${
                        selectedCategory === category.id
                          ? 'bg-blue-500 border-blue-500'
                          : 'bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700'
                      }`}
                    >
                      <Text className={`text-sm ${
                        selectedCategory === category.id
                          ? 'text-white'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}>
                        {category.icon} {category.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </Card>

              <View className="flex-row gap-3">
                <Button
                  title="Confirm & Track"
                  onPress={handleConfirmEdit}
                  className="flex-1 bg-green-500"
                />
                <Button
                  title="Cancel"
                  onPress={() => setEditingExpense(null)}
                  variant="outline"
                  className="flex-1"
                />
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <View className="flex-1 bg-gray-50 dark:bg-neutral-950" style={{ paddingTop: insets.top }}>
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200 dark:border-neutral-800">
            <View>
              <Text className="text-xl font-semibold text-gray-900 dark:text-white">
                Detected Expenses
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400">
                {detectedExpenses.length} expense{detectedExpenses.length !== 1 ? 's' : ''} found
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="p-2 rounded-lg bg-gray-100 dark:bg-neutral-800"
            >
              <Text className="text-xl">✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1 p-4 mb-8">
            {detectedExpenses.length === 0 ? (
              <View className="items-center justify-center py-12">
                <Text className="text-6xl mb-4">🔍</Text>
                <Text className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  No Expenses Detected
                </Text>
                <Text className="text-gray-500 dark:text-gray-400 text-center px-6">
                  We didn&apos;t find any expenses in your recent messages. Try again later!
                </Text>
              </View>
            ) : (
              detectedExpenses.map(renderExpenseCard)
            )}
          </ScrollView>
        </View>
      </Modal>

      {renderEditModal()}
    </>
  );
}
