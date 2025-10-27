import { useState } from 'react';
import {
    Alert,
    ScrollView,
    Text,
    View
} from 'react-native';
import { useMessageAnalysis } from '../hooks/useMessageAnalysis';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

interface MessageAnalysisDemoProps {
  onClose?: () => void;
}

export function MessageAnalysisDemo({ onClose }: MessageAnalysisDemoProps) {
  const [isRunningDemo, setIsRunningDemo] = useState(false);
  const { handleRunAnalysis, isLoading } = useMessageAnalysis();

  const handleRunDemo = async () => {
    setIsRunningDemo(true);
    
    // Simulate analysis delay
    setTimeout(() => {
      setIsRunningDemo(false);
      Alert.alert(
        'Demo Analysis Complete',
        'Found 3 potential expenses in your recent messages:\n\n• $25.50 lunch at McDonald\'s\n• $40 share of $120 dinner bill\n• $15.30 Uber ride (split 3 ways)\n\nCheck the notification drawer to review and confirm these expenses.',
        [
          {
            text: 'View Results',
            onPress: () => {
              handleRunAnalysis();
            },
          },
        ]
      );
    }, 2000);
  };

  const mockMessages = [
    {
      id: '1',
      content: 'Paid $25.50 for lunch at McDonald\'s with John',
      timestamp: '2 hours ago',
      type: 'SMS',
    },
    {
      id: '2',
      content: 'Split the $120 dinner bill - your share is $40',
      timestamp: '4 hours ago',
      type: 'WhatsApp',
    },
    {
      id: '3',
      content: 'Uber ride cost $15.30, split between 3 people',
      timestamp: '6 hours ago',
      type: 'SMS',
    },
  ];

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-neutral-950">
      <View className="p-4">
        {/* Header */}
        <Card className="mb-6">
          <View className="flex-row items-center mb-4">
            <Text className="text-3xl mr-3">🔍</Text>
            <View className="flex-1">
              <Text className="text-xl font-semibold text-gray-900 dark:text-white">
                Message Analysis Demo
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400">
                See how AI detects expenses from your messages
              </Text>
            </View>
          </View>

          <Button
            onPress={handleRunDemo}
            disabled={isLoading || isRunningDemo}
            className="bg-blue-500"
          >
            <Text className="text-white font-medium">
              {isRunningDemo ? 'Analyzing Messages...' : 'Run Demo Analysis'}
            </Text>
          </Button>
        </Card>

        {/* Sample Messages */}
        <Card className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Sample Messages (Last 24 Hours)
          </Text>
          
          {mockMessages.map((message, index) => (
            <View
              key={message.id}
              className={`p-4 rounded-lg mb-3 ${
                index % 2 === 0 
                  ? 'bg-blue-50 dark:bg-blue-900' 
                  : 'bg-green-50 dark:bg-green-900'
              }`}
            >
              <View className="flex-row items-start justify-between mb-2">
                <Text className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {message.type}
                </Text>
                <Text className="text-xs text-gray-500 dark:text-gray-400">
                  {message.timestamp}
                </Text>
              </View>
              <Text className="text-base text-gray-800 dark:text-gray-200">
                "{message.content}"
              </Text>
            </View>
          ))}
        </Card>

        {/* How It Works */}
        <Card className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            How AI Detection Works
          </Text>
          
          <View className="space-y-4">
            <View className="flex-row items-start">
              <View className="w-8 h-8 bg-blue-500 rounded-full items-center justify-center mr-3 mt-1">
                <Text className="text-white font-bold text-sm">1</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900 dark:text-white mb-1">
                  Message Scanning
                </Text>
                <Text className="text-sm text-gray-600 dark:text-gray-400">
                  AI scans your recent SMS, WhatsApp, and other messages for expense-related content
                </Text>
              </View>
            </View>

            <View className="flex-row items-start">
              <View className="w-8 h-8 bg-blue-500 rounded-full items-center justify-center mr-3 mt-1">
                <Text className="text-white font-bold text-sm">2</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900 dark:text-white mb-1">
                  Pattern Recognition
                </Text>
                <Text className="text-sm text-gray-600 dark:text-gray-400">
                  Identifies amounts, merchants, and shared expenses using natural language processing
                </Text>
              </View>
            </View>

            <View className="flex-row items-start">
              <View className="w-8 h-8 bg-blue-500 rounded-full items-center justify-center mr-3 mt-1">
                <Text className="text-white font-bold text-sm">3</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900 dark:text-white mb-1">
                  Smart Categorization
                </Text>
                <Text className="text-sm text-gray-600 dark:text-gray-400">
                  Automatically categorizes expenses (Food, Transport, etc.) and calculates your share
                </Text>
              </View>
            </View>

            <View className="flex-row items-start">
              <View className="w-8 h-8 bg-blue-500 rounded-full items-center justify-center mr-3 mt-1">
                <Text className="text-white font-bold text-sm">4</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900 dark:text-white mb-1">
                  User Confirmation
                </Text>
                <Text className="text-sm text-gray-600 dark:text-gray-400">
                  You review and confirm which expenses to track, with the ability to edit amounts and categories
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Privacy Notice */}
        <Card>
          <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Privacy & Security
          </Text>
          <View className="space-y-2">
            <Text className="text-sm text-gray-600 dark:text-gray-400">
              🔒 All message analysis happens locally on your device
            </Text>
            <Text className="text-sm text-gray-600 dark:text-gray-400">
              🚫 No messages are sent to external servers
            </Text>
            <Text className="text-sm text-gray-600 dark:text-gray-400">
              ✅ You control which expenses to track
            </Text>
            <Text className="text-sm text-gray-600 dark:text-gray-400">
              🗑️ You can clear analysis data anytime
            </Text>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}
