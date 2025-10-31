import { AppRegistry } from 'react-native';
import { smsAnalyzerService } from './smsAnalyzer';
import { scheduleDetectedExpenseNotification } from './expenseAutomation';

interface SmsTaskData {
  sender?: string;
  message?: string;
  timestamp?: number;
}

AppRegistry.registerHeadlessTask('SmsListener', () => async (taskData: SmsTaskData) => {
  try {
    const sender = taskData?.sender || 'Unknown sender';
    const message = taskData?.message || '';
    const timestamp = taskData?.timestamp || Date.now();

    if (!message) {
      console.log('[SmsListener] Ignoring empty SMS payload');
      return;
    }

    console.log('[SmsListener] Received new SMS:', { sender, timestamp });

    const detectedExpense = await smsAnalyzerService.analyzeSingleMessage({
      sender,
      content: message,
      timestamp: new Date(timestamp).toISOString(),
    });

    if (detectedExpense) {
      console.log('[SmsListener] Expense detected. Scheduling notification...');
      await scheduleDetectedExpenseNotification(detectedExpense);
    } else {
      console.log('[SmsListener] Message ignored (non-transactional)');
    }
  } catch (error) {
    console.error('[SmsListener] Error handling SMS task', error);
  }
});
