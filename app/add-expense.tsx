import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Input } from '@/src/components/ui/Input';
import { useCategories } from '@/src/hooks/useCategories';
import { useCreateTransaction } from '@/src/hooks/useTransactions';
import { formatCurrencyInput } from '@/src/utils/currency';
import { getCurrentDateTime } from '@/src/utils/dates';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AddExpenseModal() {
  const router = useRouter();
  const createTransaction = useCreateTransaction();
  const { data: categories = [] } = useCategories();
  const insets = useSafeAreaInsets();

  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [isShared, setIsShared] = useState(false);
  const [numParticipants, setNumParticipants] = useState('2');
  const [participants, setParticipants] = useState<{ name: string; share: string }[]>([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const selectedCategory = categories.find((c) => c.id === categoryId);

  const handleAmountChange = (text: string) => {
    setAmount(formatCurrencyInput(text));
  };

  const handleSharedToggle = () => {
    setIsShared(!isShared);
    if (!isShared) {
      // Initialize participants with equal split
      const count = parseInt(numParticipants) || 2;
      const amountNum = parseFloat(amount) || 0;
      const equalShare = amountNum / count;
      
      const newParticipants = Array.from({ length: count }, (_, i) => ({
        name: `Person ${i + 1}`,
        share: equalShare.toFixed(2),
      }));
      setParticipants(newParticipants);
    }
  };

  const handleParticipantsChange = (text: string) => {
    const count = parseInt(text) || 2;
    setNumParticipants(text);
    
    if (isShared) {
      const amountNum = parseFloat(amount) || 0;
      const equalShare = amountNum / count;
      
      const newParticipants = Array.from({ length: count }, (_, i) => ({
        name: participants[i]?.name || `Person ${i + 1}`,
        share: equalShare.toFixed(2),
      }));
      setParticipants(newParticipants);
    }
  };

  const updateParticipant = (index: number, field: 'name' | 'share', value: string) => {
    const updated = [...participants];
    if (field === 'share') {
      updated[index][field] = formatCurrencyInput(value);
    } else {
      updated[index][field] = value;
    }
    setParticipants(updated);
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (isShared && participants.some((p) => !p.name.trim())) {
      Alert.alert('Error', 'Please enter names for all participants');
      return;
    }

    const splits = isShared
      ? participants.map((p) => ({
          participant_name: p.name,
          share_amount: parseFloat(p.share) || 0,
        }))
      : undefined;

    try {
      await createTransaction.mutateAsync({
        transaction: {
          amount: parseFloat(amount),
          type: 'expense',
          category_id: categoryId || null,
          note: note.trim() || null,
          occurred_at: getCurrentDateTime(),
          is_shared: isShared,
        },
        splits,
      });

      Alert.alert('Success', 'Expense added successfully!');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add expense');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <View className="flex-1 bg-gray-50 dark:bg-neutral-950">
        {/* Header */}
        <View className="bg-white dark:bg-neutral-900 px-6 border-b border-gray-200 dark:border-neutral-800" style={{ paddingTop: insets.top + 16, paddingBottom: 16 }}>
          <View className="flex-row items-center justify-between">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-blue-500 text-base font-medium">Cancel</Text>
            </TouchableOpacity>
            <Text className="text-xl font-bold text-gray-900 dark:text-white">Add Expense</Text>
            <View style={{ width: 60 }} />
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerClassName="px-6 py-6">
          <Card className="mb-4">
            <Input
              label="Amount (₹)"
              value={amount}
              onChangeText={handleAmountChange}
              placeholder="0.00"
              keyboardType="decimal-pad"
              leftIcon={<Text className="text-xl">₹</Text>}
            />

            <TouchableOpacity
              onPress={() => setShowCategoryPicker(true)}
              className="mb-4"
            >
              <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </Text>
              <View className="flex-row items-center bg-white dark:bg-neutral-800 rounded-xl px-4 py-3 border border-gray-200 dark:border-neutral-700">
                {selectedCategory ? (
                  <>
                    <Text className="text-xl mr-2">{selectedCategory.icon}</Text>
                    <Text className="text-base text-gray-900 dark:text-white">
                      {selectedCategory.name}
                    </Text>
                  </>
                ) : (
                  <Text className="text-base text-gray-400">Select category</Text>
                )}
              </View>
            </TouchableOpacity>

            <Input
              label="Note / Merchant"
              value={note}
              onChangeText={setNote}
              placeholder="Coffee at Starbucks"
              autoCapitalize="sentences"
            />
          </Card>

          <Card className="mb-4">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-base font-semibold text-gray-900 dark:text-white">
                Split Expense?
              </Text>
              <TouchableOpacity
                onPress={handleSharedToggle}
                className={`w-12 h-6 rounded-full ${isShared ? 'bg-blue-500' : 'bg-gray-300'}`}
              >
                <View
                  className={`w-6 h-6 rounded-full bg-white ${
                    isShared ? 'ml-6' : 'ml-0'
                  }`}
                  style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.2,
                    shadowRadius: 2,
                  }}
                />
              </TouchableOpacity>
            </View>

            {isShared && (
              <>
                <Input
                  label="Number of Participants"
                  value={numParticipants}
                  onChangeText={handleParticipantsChange}
                  keyboardType="number-pad"
                  containerClassName="mb-4"
                />

                <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Split Details
                </Text>
                {participants.map((participant, index) => (
                  <View key={index} className="mb-3">
                    <Input
                      placeholder="Name"
                      value={participant.name}
                      onChangeText={(text) => updateParticipant(index, 'name', text)}
                      containerClassName="mb-2"
                    />
                    <Input
                      placeholder="Share amount"
                      value={participant.share}
                      onChangeText={(text) => updateParticipant(index, 'share', text)}
                      keyboardType="decimal-pad"
                      leftIcon={<Text>₹</Text>}
                      containerClassName="mb-0"
                    />
                  </View>
                ))}
              </>
            )}
          </Card>

          <Button
            title="Add Expense"
            onPress={handleSubmit}
            isLoading={createTransaction.isPending}
            size="lg"
          />
        </ScrollView>

        {/* Category Picker Modal */}
        <Modal
          visible={showCategoryPicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowCategoryPicker(false)}
        >
          <View className="flex-1 justify-end bg-black/50">
            <View className="bg-white dark:bg-neutral-900 rounded-t-3xl p-6 max-h-96" style={{ paddingBottom: insets.bottom + 24 }}>
              <Text className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Select Category
              </Text>
              <ScrollView>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => {
                      setCategoryId(category.id);
                      setShowCategoryPicker(false);
                    }}
                    className="flex-row items-center py-3 border-b border-gray-200 dark:border-neutral-800"
                  >
                    <Text className="text-2xl mr-3">{category.icon}</Text>
                    <Text className="text-base text-gray-900 dark:text-white">
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Button
                title="Close"
                variant="outline"
                onPress={() => setShowCategoryPicker(false)}
                className="mt-4"
              />
            </View>
          </View>
        </Modal>
      </View>
    </KeyboardAvoidingView>
  );
}

