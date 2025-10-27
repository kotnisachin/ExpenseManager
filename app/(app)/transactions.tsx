import { Card } from '@/src/components/ui/Card';
import { useCategories } from '@/src/hooks/useCategories';
import { useDeleteTransaction, useTransactions, useUpdateTransaction } from '@/src/hooks/useTransactions';
import { Transaction } from '@/src/types/db';
import { formatCurrency } from '@/src/utils/currency';
import { formatDate } from '@/src/utils/dates';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TransactionsScreen() {
  const router = useRouter();
  const [selectedMonth] = useState<Date | undefined>(undefined); // undefined = all transactions
  const [selectedTransactions, setSelectedTransactions] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [editNote, setEditNote] = useState('');
  const [editCategoryId, setEditCategoryId] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    isRefetching,
  } = useTransactions({ month: selectedMonth });

  const { data: categories } = useCategories();
  const deleteTransaction = useDeleteTransaction();
  const updateTransaction = useUpdateTransaction();

  const transactions = data?.pages.flatMap((page) => page) || [];

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setEditNote(transaction.note || '');
    setEditCategoryId(transaction.category_id);
  };

  const handleSaveEdit = async () => {
    if (!editingTransaction) return;

    try {
      await updateTransaction.mutateAsync({
        transactionId: editingTransaction.id,
        updates: {
          note: editNote || null,
          category_id: editCategoryId,
        },
      });
      setEditingTransaction(null);
      Alert.alert('Success', 'Transaction updated successfully');
    } catch (err) {
      console.error('Failed to update transaction:', err);
      Alert.alert('Error', 'Failed to update transaction. Please try again.');
    }
  };

  const handleDeleteTransaction = (transaction: Transaction) => {
    Alert.alert(
      'Delete Transaction',
      `Are you sure you want to delete this ${transaction.type} of ${formatCurrency(transaction.amount)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTransaction.mutateAsync(transaction.id);
              Alert.alert('Success', 'Transaction deleted successfully');
            } catch (err) {
              console.error('Failed to delete transaction:', err);
              Alert.alert('Error', 'Failed to delete transaction. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleBulkDelete = () => {
    const count = selectedTransactions.size;
    Alert.alert(
      'Delete Transactions',
      `Are you sure you want to delete ${count} transaction${count > 1 ? 's' : ''}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const deletePromises = Array.from(selectedTransactions).map(id =>
                deleteTransaction.mutateAsync(id)
              );
              await Promise.all(deletePromises);
              setSelectedTransactions(new Set());
              setIsSelectionMode(false);
              Alert.alert('Success', `${count} transaction${count > 1 ? 's' : ''} deleted successfully`);
            } catch (err) {
              console.error('Failed to delete transactions:', err);
              Alert.alert('Error', 'Failed to delete some transactions. Please try again.');
            }
          },
        },
      ]
    );
  };

  const toggleSelection = (transactionId: string) => {
    const newSelection = new Set(selectedTransactions);
    if (newSelection.has(transactionId)) {
      newSelection.delete(transactionId);
    } else {
      newSelection.add(transactionId);
    }
    setSelectedTransactions(newSelection);
  };

  const renderEmpty = () => (
    <View className="items-center justify-center py-12">
      <Text className="text-6xl mb-4">💸</Text>
      <Text className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        No Transactions Yet
      </Text>
      <Text className="text-gray-500 dark:text-gray-400 text-center px-6">
        Start tracking your expenses by tapping the + button below
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (!isFetchingNextPage) return null;
    return (
      <View className="py-4">
        <ActivityIndicator color="#3B82F6" />
      </View>
    );
  };

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const isSelected = selectedTransactions.has(item.id);

    return (
      <Card className={`mb-3 ${isSelected ? 'bg-blue-50 dark:bg-blue-900 border-blue-200 dark:border-blue-800' : ''}`}>
        <TouchableOpacity
          onLongPress={() => !isSelectionMode ? handleDeleteTransaction(item) : null}
          onPress={() => isSelectionMode ? toggleSelection(item.id) : null}
          delayLongPress={1000}
          className="flex-row items-center justify-between"
        >
          <View className="flex-1">
            <View className="flex-row items-center mb-1">
              {isSelectionMode && (
                <View className="w-6 h-6 mr-3 border-2 border-gray-300 dark:border-gray-600 rounded-full items-center justify-center">
                  {isSelected && (
                    <Text className="text-blue-500 text-sm">✓</Text>
                  )}
                </View>
              )}
              {item.category?.icon && (
                <Text className="text-xl mr-2">{item.category.icon}</Text>
              )}
              <Text className="text-base font-semibold text-gray-900 dark:text-white">
                {item.note || 'No description'}
              </Text>
            </View>

            <View className="flex-row items-center">
              {item.category && (
                <View className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded-lg mr-2">
                  <Text className="text-xs font-medium text-blue-700 dark:text-blue-300">
                    {item.category.name}
                  </Text>
                </View>
              )}
              {item.is_shared && (
                <View className="bg-purple-100 dark:bg-purple-900 px-2 py-1 rounded-lg mr-2">
                  <Text className="text-xs font-medium text-purple-700 dark:text-purple-300">
                    Shared
                  </Text>
                </View>
              )}
            </View>

            <View className="flex-row items-center justify-between mt-1">
              <Text className="text-xs text-gray-500 dark:text-gray-400">
                {formatDate(item.occurred_at)}
              </Text>
              <Text className="text-xs text-gray-400 dark:text-gray-500">
                {isSelectionMode ? 'Tap to select' : 'Long press to delete'}
              </Text>
            </View>

            {item.splits && item.splits.length > 0 && (
              <View className="mt-2 pt-2 border-t border-gray-200 dark:border-neutral-800">
                <Text className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Split with {item.splits.length} {item.splits.length === 1 ? 'person' : 'people'}:
                </Text>
                {item.splits.map((split) => (
                  <Text key={split.id} className="text-xs text-gray-600 dark:text-gray-400">
                    • {split.participant_name}: {formatCurrency(split.share_amount)}
                  </Text>
                ))}
              </View>
            )}
          </View>

          <View className="ml-4 items-end">
            <Text
              className={`text-xl font-bold ${item.type === 'expense'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-green-600 dark:text-green-400'
                }`}
            >
              {item.type === 'expense' ? '-' : '+'}{formatCurrency(item.amount)}
            </Text>

            {!isSelectionMode && (
              <View>
                <TouchableOpacity
                  onPress={() => handleEditTransaction(item)}
                  className="mb-2 p-2 rounded-lg bg-blue-100 dark:bg-blue-900"
                  disabled={updateTransaction.isPending}
                >
                  <Text className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                    Edit
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteTransaction(item)}
                  className="p-2 rounded-lg bg-red-100 dark:bg-red-900"
                  disabled={deleteTransaction.isPending}
                >
                  <Text className="text-red-600 dark:text-red-400 text-sm font-medium">
                    {deleteTransaction.isPending ? 'Deleting...' : 'Delete'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Card>
    );
  };





  return (
    <View className="flex-1 bg-gray-50 dark:bg-neutral-950">
      {/* Header with bulk actions */}
      {isSelectionMode && (
        <View className="flex-row items-center justify-between px-4 py-3 bg-blue-500">
          <Text className="text-white font-medium">
            {selectedTransactions.size} selected
          </Text>
          <View className="flex-row space-x-2">
            <TouchableOpacity
              onPress={handleBulkDelete}
              className="px-4 py-2 bg-red-500 rounded-lg"
            >
              <Text className="text-white font-medium">Delete</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setIsSelectionMode(false);
                setSelectedTransactions(new Set());
              }}
              className="px-4 py-2 bg-gray-500 rounded-lg"
            >
              <Text className="text-white font-medium">Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Selection mode toggle */}
      {!isSelectionMode && (
        <View 
          className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-800"
          style={{ paddingTop: insets.top + 12 }}
        >
          <Text className="text-lg font-semibold text-gray-900 dark:text-white">
            Transactions
          </Text>
          <TouchableOpacity
            onPress={() => setIsSelectionMode(true)}
            className="px-3 py-2 bg-gray-100 dark:bg-neutral-800 rounded-lg"
          >
            <Text className="text-gray-700 dark:text-gray-300 font-medium">Select</Text>
          </TouchableOpacity>
        </View>
      )}

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      ) : (
        <FlatList
          data={transactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#3B82F6"
            />
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        onPress={() => router.push('/add-expense')}
        className="absolute bottom-6 right-6 bg-blue-500 w-16 h-16 rounded-full items-center justify-center shadow-lg active:bg-blue-600"
        style={{
          elevation: 5,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
        }}
      >
        <Text className="text-white text-3xl font-bold">+</Text>
      </TouchableOpacity>

      {/* Edit Transaction Modal */}
      <Modal
        visible={!!editingTransaction}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingTransaction(null)}
      >
        <View className="flex-1 bg-black/50">
          <View className="flex-1 justify-end">
            <View className="bg-white dark:bg-neutral-900 rounded-t-3xl p-6" style={{ paddingBottom: insets.bottom + 24 }}>
              <View className="flex-row items-center justify-between mb-6">
                <Text className="text-2xl font-bold text-gray-900 dark:text-white">
                  Edit Transaction
                </Text>
                <TouchableOpacity onPress={() => setEditingTransaction(null)}>
                  <Text className="text-gray-500 dark:text-gray-400 text-2xl">✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Amount (read-only) */}
                {editingTransaction && (
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Amount
                    </Text>
                    <View className="bg-gray-100 dark:bg-neutral-800 rounded-lg p-4">
                      <Text className="text-lg font-bold text-gray-900 dark:text-white">
                        {editingTransaction.type === 'expense' ? '-' : '+'}{formatCurrency(editingTransaction.amount)}
                      </Text>
                    </View>
                  </View>
                )}

                {/* Note */}
                <View className="mb-4">
                  <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </Text>
                  <TextInput
                    value={editNote}
                    onChangeText={setEditNote}
                    placeholder="Add a note..."
                    placeholderTextColor="#9CA3AF"
                    className="bg-white dark:bg-neutral-800 border border-gray-300 dark:border-neutral-700 rounded-lg p-4 text-gray-900 dark:text-white"
                    multiline
                    numberOfLines={3}
                  />
                </View>

                {/* Category */}
                <View className="mb-4">
                  <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View className="flex-row space-x-2">
                      {/* No Category Option */}
                      <TouchableOpacity
                        onPress={() => setEditCategoryId(null)}
                        className={`px-4 py-3 rounded-lg border-2 min-w-24 items-center justify-center ${
                          !editCategoryId
                            ? 'bg-blue-50 dark:bg-blue-900 border-blue-500'
                            : 'bg-white dark:bg-neutral-800 border-gray-300 dark:border-neutral-700'
                        }`}
                      >
                        <Text className="text-2xl mb-1">❓</Text>
                        <Text className={`text-sm font-medium ${
                          !editCategoryId
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-gray-700 dark:text-gray-300'
                        }`}>
                          None
                        </Text>
                      </TouchableOpacity>

                      {categories?.map((category, idx) => (
                        <TouchableOpacity
                          key={category.id}
                          onPress={() => setEditCategoryId(category.id)}
                          className={`px-4 py-3 rounded-lg border-2 ml-2 min-w-24 items-center justify-center ${
                            editCategoryId === category.id
                              ? 'bg-blue-50 dark:bg-blue-900 border-blue-500'
                              : 'bg-white dark:bg-neutral-800 border-gray-300 dark:border-neutral-700'
                          }`}
                        >
                          <Text className="text-2xl mb-1">{category.icon}</Text>
                          <Text className={`text-sm font-medium ${
                            editCategoryId === category.id
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-gray-700 dark:text-gray-300'
                          }`}>
                            {category.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>

                {/* Action Buttons */}
                <View className="flex-row space-x-3 mt-4">
                  <TouchableOpacity
                    onPress={() => setEditingTransaction(null)}
                    className="flex-1 bg-gray-200 dark:bg-neutral-800 rounded-lg p-4"
                  >
                    <Text className="text-center text-gray-700 dark:text-gray-300 font-semibold">
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSaveEdit}
                    disabled={updateTransaction.isPending}
                    className="flex-1 bg-blue-500 rounded-lg p-4 disabled:bg-gray-400"
                  >
                    <Text className="text-center text-white font-semibold">
                      {updateTransaction.isPending ? 'Saving...' : 'Save Changes'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
