import { MessageAnalysisSettings } from '@/src/components/MessageAnalysisSettings';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Input } from '@/src/components/ui/Input';
import { useAuth } from '@/src/hooks/useAuth';
import { useSeedDefaultCategories } from '@/src/hooks/useCategories';
import { formatCurrencyInput } from '@/src/utils/currency';
import { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const { user, profile, signOut, updateProfile, isLoading } = useAuth();
  const { seedCategories, isLoading: isSeedingCategories } = useSeedDefaultCategories();
  const insets = useSafeAreaInsets();
  
  const [budget, setBudget] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showMessageAnalysis, setShowMessageAnalysis] = useState(false);

  useEffect(() => {
    if (profile) {
      setBudget(profile.monthly_budget.toString());
      setDisplayName(profile.display_name || '');
    }
  }, [profile]);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    const { error } = await updateProfile({
      monthly_budget: parseFloat(budget) || 0,
      display_name: displayName,
    });

    setIsSaving(false);

    if (error) {
      Alert.alert('Error', error);
    } else {
      Alert.alert('Success', 'Profile updated successfully');
    }
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            const { error } = await signOut();
            if (error) {
              Alert.alert('Error', error);
            }
          },
        },
      ]
    );
  };

  const handleSeedCategories = async () => {
    Alert.alert(
      'Seed Categories',
      'This will create default categories (Food, Travel, etc.). Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create',
          onPress: async () => {
            await seedCategories();
            Alert.alert('Success', 'Default categories created!');
          },
        },
      ]
    );
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-neutral-950">
      <View className="px-6" style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }}>
        {/* Profile Section */}
        <Card className="mb-6">
          <Text className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Profile
          </Text>
          
          <View className="mb-2">
            <Text className="text-sm text-gray-500 dark:text-gray-400">Email</Text>
            <Text className="text-base text-gray-900 dark:text-white font-medium mt-1">
              {user?.email}
            </Text>
          </View>

          <Input
            label="Display Name"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your name"
            autoCapitalize="words"
          />

          <Input
            label="Monthly Budget (₹)"
            value={budget}
            onChangeText={(text) => setBudget(formatCurrencyInput(text))}
            placeholder="50000"
            keyboardType="decimal-pad"
          />

          <Button
            title="Save Changes"
            onPress={handleSaveProfile}
            isLoading={isSaving}
          />
        </Card>

        {/* Categories Section */}
        <Card className="mb-6">
          <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Categories
          </Text>
          <Text className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Create default expense categories to get started
          </Text>
          
          <Button
            title="Seed Default Categories"
            variant="outline"
            onPress={handleSeedCategories}
            isLoading={isSeedingCategories}
          />
        </Card>

        {/* Smart Features Section */}
        <Card className="mb-6">
          <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Smart Features
          </Text>
          <Text className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Automatically detect expenses from your messages
          </Text>
          
          <TouchableOpacity
            onPress={() => setShowMessageAnalysis(true)}
            className="flex-row items-center justify-between p-4 bg-gray-50 dark:bg-neutral-800 rounded-lg"
          >
            <View className="flex-row items-center">
              <Text className="text-2xl mr-3">🤖</Text>
              <View>
                <Text className="text-base font-medium text-gray-900 dark:text-white">
                  Message Analysis
                </Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400">
                  Auto-detect expenses from SMS and messages
                </Text>
              </View>
            </View>
            <Text className="text-gray-400">›</Text>
          </TouchableOpacity>
        </Card>

        {/* App Info */}
        <Card className="mb-6">
          <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            About
          </Text>
          <Text className="text-sm text-gray-600 dark:text-gray-400">
            Expense Tracker App
          </Text>
          <Text className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            Version 1.0.0
          </Text>
        </Card>

        {/* Sign Out */}
        <Button
          title="Sign Out"
          variant="danger"
          onPress={handleSignOut}
          isLoading={isLoading}
        />
      </View>

      {/* Message Analysis Settings Modal */}
      <Modal
        visible={showMessageAnalysis}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowMessageAnalysis(false)}
      >
        <View className="flex-1 bg-gray-50 dark:bg-neutral-950" style={{ paddingTop: insets.top }}>
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200 dark:border-neutral-800">
            <Text className="text-xl font-semibold text-gray-900 dark:text-white">
              Message Analysis
            </Text>
            <TouchableOpacity
              onPress={() => setShowMessageAnalysis(false)}
              className="p-2 rounded-lg bg-gray-100 dark:bg-neutral-800"
            >
              <Text className="text-xl">✕</Text>
            </TouchableOpacity>
          </View>
          <MessageAnalysisSettings onClose={() => setShowMessageAnalysis(false)} />
        </View>
      </Modal>
    </ScrollView>
  );
}

