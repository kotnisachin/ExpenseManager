import { useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useMessageAnalysis } from '../hooks/useMessageAnalysis';
import { MessageAnalysisDemo } from './MessageAnalysisDemo';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

interface MessageAnalysisSettingsProps {
  onClose?: () => void;
}

export function MessageAnalysisSettings({ onClose }: MessageAnalysisSettingsProps) {
  const [autoAnalysis, setAutoAnalysis] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [analysisFrequency, setAnalysisFrequency] = useState<'hourly' | 'daily' | 'manual'>('daily');
  const [showDemo, setShowDemo] = useState(false);

  const {
    handleRunAnalysis,
    handleClearResults,
    isLoading,
    hasNewExpenses,
  } = useMessageAnalysis();

  const handleRunManualAnalysis = () => {
    Alert.alert(
      'Run Analysis',
      'This will analyze your recent messages for expenses. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run Analysis',
          onPress: () => {
            handleRunAnalysis();
            Alert.alert('Analysis Started', 'We\'re analyzing your messages. You\'ll be notified if any expenses are found.');
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear Analysis Data',
      'This will clear all stored message analysis data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: () => {
            handleClearResults();
            Alert.alert('Data Cleared', 'All message analysis data has been cleared.');
          },
        },
      ]
    );
  };

  const handleRequestPermissions = () => {
    Alert.alert(
      'SMS Access Required',
      'To analyze your SMS messages for expenses, we need permission to read your SMS inbox. This data stays on your device and is not shared with external servers.',
      [
        { text: 'Not Now', style: 'cancel' },
        {
          text: 'Grant Permission',
          onPress: async () => {
            try {
              // This will trigger the permission request in the message analysis service
              await handleRunAnalysis();
              Alert.alert(
                'Permission Requested',
                'The app will now request SMS permission. You can grant or deny access in the system dialog.'
              );
            } catch (error) {
              Alert.alert(
                'Permission Error',
                'Unable to request SMS permission. Please check your device settings.'
              );
            }
          },
        },
      ]
    );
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
                Automatically detect expenses from your messages
              </Text>
            </View>
          </View>

          {hasNewExpenses && (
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
            title={isLoading ? 'Analyzing...' : 'Run Analysis Now'}
            onPress={handleRunManualAnalysis}
            disabled={isLoading}
            className="mb-3 bg-blue-500"
          />

          <TouchableOpacity
            onPress={() => setShowDemo(true)}
            className="mb-3 p-4 bg-gray-50 dark:bg-neutral-800 rounded-lg"
          >
            <View className="flex-row items-center">
              <Text className="text-2xl mr-3">🎯</Text>
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900 dark:text-white">
                  Try Demo
                </Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400">
                  See how message analysis works with sample data
                </Text>
              </View>
              <Text className="text-gray-400">›</Text>
            </View>
          </TouchableOpacity>

          <Button
            title="Clear Analysis Data"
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
                We analyze your recent messages for expense-related content
              </Text>
            </View>
            <View className="flex-row items-start">
              <Text className="text-blue-500 mr-2">2.</Text>
              <Text className="text-sm text-gray-600 dark:text-gray-400 flex-1">
                AI identifies potential expenses and calculates your share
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
                Confirmed expenses are automatically added to your tracker
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Demo Modal */}
      <Modal
        visible={showDemo}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDemo(false)}
      >
        <View className="flex-1 bg-gray-50 dark:bg-neutral-950">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200 dark:border-neutral-800">
            <Text className="text-xl font-semibold text-gray-900 dark:text-white">
              Message Analysis Demo
            </Text>
            <TouchableOpacity
              onPress={() => setShowDemo(false)}
              className="p-2 rounded-lg bg-gray-100 dark:bg-neutral-800"
            >
              <Text className="text-xl">✕</Text>
            </TouchableOpacity>
          </View>
          <MessageAnalysisDemo onClose={() => setShowDemo(false)} />
        </View>
      </Modal>
    </ScrollView>
  );
}
