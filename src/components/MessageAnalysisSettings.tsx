import { useState } from 'react';
import {
    Alert,
    Platform,
    ScrollView,
    Switch,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useDetectedExpenses } from '../hooks/useDetectedExpenses';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { PERMISSIONS, RESULTS, requestMultiple } from 'react-native-permissions';

interface MessageAnalysisSettingsProps {
  onClose?: () => void;
}

export function MessageAnalysisSettings({ onClose }: MessageAnalysisSettingsProps) {
  const [autoAnalysis, setAutoAnalysis] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [analysisFrequency, setAnalysisFrequency] = useState<'hourly' | 'daily' | 'manual'>('daily');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const {
    hasPendingExpenses,
    clearAll,
    refetch,
  } = useDetectedExpenses();

  const handleRunManualAnalysis = async () => {
    Alert.alert(
      'Run Analysis',
      'This will analyze your recent SMS messages for expenses. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run Analysis',
          onPress: async () => {
            setIsAnalyzing(true);
            try {
              // This is where you'd call your SMS analyzer
              // For now, we'll show a placeholder
              Alert.alert(
                'Analysis Started',
                'We\'re analyzing your messages. Check the detected expenses section to review them.'
              );
              await refetch();
            } catch (_error) {
              Alert.alert('Error', 'Failed to analyze messages');
            } finally {
              setIsAnalyzing(false);
            }
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear Analysis Data',
      'This will clear all detected expenses. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: () => {
            clearAll();
            Alert.alert('Data Cleared', 'All detected expenses have been cleared.');
          },
        },
      ]
    );
  };

  const handleRequestPermissions = async () => {
    if (Platform.OS !== 'android') {
      Alert.alert('Unavailable', 'SMS analysis is only supported on Android devices.');
      return;
    }

    try {
      const statuses = await requestMultiple([
        PERMISSIONS.ANDROID.READ_SMS,
        PERMISSIONS.ANDROID.RECEIVE_SMS,
        PERMISSIONS.ANDROID.POST_NOTIFICATIONS,
      ]);

      const denied = Object.values(statuses).filter((status) => status !== RESULTS.GRANTED);

      if (denied.length === 0) {
        Alert.alert('Permissions Granted', 'SMS and notification access have been enabled.');
      } else {
        Alert.alert(
          'Action Needed',
          'Some permissions were not granted. Please enable SMS and notification access in system settings to detect expenses automatically.'
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to request permissions. Please try again from system settings.');
      console.error('[Permissions] Failed to request SMS permissions', error);
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-neutral-950">
      <View className="p-4">
        {/* Header */}
        <Card className="mb-6">
          <View className="flex-row items-center mb-4">
            <Text className="text-2xl mr-3">🤖</Text>
            <View className="flex-1">
              <Text className="text-xl font-semibold text-gray-900 dark:text-white">
                Smart Expense Detection
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400">
                Automatically detect expenses from your SMS messages
              </Text>
            </View>
          </View>

          {hasPendingExpenses && (
            <View className="bg-blue-50 dark:bg-blue-900 p-3 rounded-lg mb-4">
              <Text className="text-blue-800 dark:text-blue-200 text-sm font-medium">
                💡 New expenses detected! Check the notification drawer.
              </Text>
            </View>
          )}
        </Card>

        {/* Permissions */}
        <Card className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Permissions
          </Text>
          
          <TouchableOpacity
            onPress={handleRequestPermissions}
            className="flex-row items-center justify-between p-4 bg-gray-50 dark:bg-neutral-800 rounded-lg"
          >
            <View className="flex-1">
              <Text className="text-base font-medium text-gray-900 dark:text-white">
                SMS Access
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Required to read SMS messages for expense detection
              </Text>
            </View>
            <Text className="text-blue-500 font-medium">Grant</Text>
          </TouchableOpacity>
        </Card>

        {/* Settings */}
        <Card className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Settings
          </Text>

          {/* Auto Analysis */}
          <View className="flex-row items-center justify-between py-3 border-b border-gray-200 dark:border-neutral-800">
            <View className="flex-1">
              <Text className="text-base font-medium text-gray-900 dark:text-white">
                Automatic Analysis
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400">
                Automatically analyze messages in the background
              </Text>
            </View>
            <Switch
              value={autoAnalysis}
              onValueChange={setAutoAnalysis}
              trackColor={{ false: '#767577', true: '#3B82F6' }}
              thumbColor={autoAnalysis ? '#ffffff' : '#f4f3f4'}
            />
          </View>

          {/* Notifications */}
          <View className="flex-row items-center justify-between py-3 border-b border-gray-200 dark:border-neutral-800">
            <View className="flex-1">
              <Text className="text-base font-medium text-gray-900 dark:text-white">
                Notifications
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400">
                Get notified when expenses are detected
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#767577', true: '#3B82F6' }}
              thumbColor={notificationsEnabled ? '#ffffff' : '#f4f3f4'}
            />
          </View>

          {/* Analysis Frequency */}
          <View className="py-3">
            <Text className="text-base font-medium text-gray-900 dark:text-white mb-3">
              Analysis Frequency
            </Text>
            <View className="flex-row space-x-2">
              {[
                { key: 'hourly', label: 'Hourly' },
                { key: 'daily', label: 'Daily' },
                { key: 'manual', label: 'Manual' },
              ].map((option) => (
                <TouchableOpacity
                  key={option.key}
                  onPress={() => setAnalysisFrequency(option.key as any)}
                  className={`px-4 py-2 rounded-lg border ${
                    analysisFrequency === option.key
                      ? 'bg-blue-500 border-blue-500'
                      : 'bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700'
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      analysisFrequency === option.key
                        ? 'text-white'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Card>

        {/* Actions */}
        <Card className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Actions
          </Text>

          <Button
            title={isAnalyzing ? 'Analyzing...' : 'Run Analysis Now'}
            onPress={handleRunManualAnalysis}
            disabled={isAnalyzing}
            className="mb-3 bg-blue-500"
          />

          <Button
            title="Clear Detected Expenses"
            onPress={handleClearData}
            variant="outline"
            className="border-red-500"
          />
        </Card>

        {/* Info */}
        <Card>
          <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            How It Works
          </Text>
          <View className="space-y-3">
            <View className="flex-row items-start">
              <Text className="text-blue-500 mr-2">1.</Text>
              <Text className="text-sm text-gray-600 dark:text-gray-400 flex-1">
                We analyze your SMS messages for expense-related content
              </Text>
            </View>
            <View className="flex-row items-start">
              <Text className="text-blue-500 mr-2">2.</Text>
              <Text className="text-sm text-gray-600 dark:text-gray-400 flex-1">
                AI identifies potential expenses and stores them locally
              </Text>
            </View>
            <View className="flex-row items-start">
              <Text className="text-blue-500 mr-2">3.</Text>
              <Text className="text-sm text-gray-600 dark:text-gray-400 flex-1">
                You review and confirm which expenses to track
              </Text>
            </View>
            <View className="flex-row items-start">
              <Text className="text-blue-500 mr-2">4.</Text>
              <Text className="text-sm text-gray-600 dark:text-gray-400 flex-1">
                Confirmed expenses are automatically added to your transactions
              </Text>
            </View>
          </View>
          
          <View className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <Text className="text-green-800 dark:text-green-200 text-xs font-medium">
              🔒 Privacy: All SMS data is processed locally on your device. Nothing is uploaded to the cloud.
            </Text>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}
