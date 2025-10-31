import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { supabase } from '../lib/supabase';
import { CreateTransaction, Transaction } from '../types/db';
import { DetectedExpense } from '../types/local';
import { smsAnalyzerService } from './smsAnalyzer';

let notificationsConfigured = false;

async function ensureNotificationChannel() {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync('default', {
    name: 'Default',
    importance: Notifications.AndroidImportance.MAX,
    sound: 'default',
  });

  await Notifications.setNotificationChannelAsync('expense-alerts', {
    name: 'Expense Alerts',
    importance: Notifications.AndroidImportance.MAX,
    sound: 'default',
    enableVibrate: true,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

export async function configureExpenseNotifications() {
  if (notificationsConfigured) return;

  await ensureNotificationChannel();

  await Notifications.setNotificationCategoryAsync('detected-expense', [
    {
      identifier: 'MARK_EXPENSE',
      buttonTitle: 'Mark as Expense',
      options: {
        isAuthenticationRequired: false,
      },
    },
    {
      identifier: 'SPLIT_EXPENSE',
      buttonTitle: 'Split Expense',
      options: {
        isAuthenticationRequired: false,
      },
    },
  ]);

  notificationsConfigured = true;
}

export async function scheduleDetectedExpenseNotification(expense: DetectedExpense) {
  await configureExpenseNotifications();

  const displayAmount = expense.totalAmount || expense.amount;
  const merchantText = expense.merchant ? ` at ${expense.merchant}` : '';

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `${formatCurrency(displayAmount)} spent${merchantText}`,
      body: 'Would you like to record this expense?',
      categoryIdentifier: 'detected-expense',
      data: {
        detectedExpenseId: expense.id,
      },
      sound: 'default',
    },
    trigger: null,
  });
}

interface CreateTransactionOptions {
  expenseId: string;
  categoryId?: string;
  userShare?: number;
  notifyOnSuccess?: boolean;
}

export async function createTransactionForDetectedExpense({
  expenseId,
  categoryId,
  userShare,
  notifyOnSuccess = false,
}: CreateTransactionOptions): Promise<Transaction | null> {
  const expenses = await smsAnalyzerService.getDetectedExpenses();
  const expense = expenses.find((item) => item.id === expenseId);

  if (!expense) {
    if (notifyOnSuccess) {
      await scheduleStatusNotification('Expense already processed', 'We could not find this expense.');
      return null;
    }
    throw new Error('Detected expense not found');
  }

  const { data } = await supabase.auth.getUser();
  const user = data?.user;

  if (!user) {
    if (notifyOnSuccess) {
      await scheduleStatusNotification('Sign in required', 'Please open the app and sign in to record expenses.');
      return null;
    }
    throw new Error('User not authenticated');
  }

  const amountToTrack = userShare ?? expense.userShare ?? expense.amount;
  const transactionPayload: CreateTransaction = {
    amount: Number(amountToTrack),
    type: 'expense',
    category_id: categoryId || null,
    note: `${expense.description}${expense.merchant ? ` at ${expense.merchant}` : ''} (from SMS: ${expense.smsSender})`,
    occurred_at: expense.smsTimestamp,
    is_shared: expense.isShared,
  };

  const { data: created, error } = await supabase
    .from('transactions')
    .insert({
      ...transactionPayload,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error('[ExpenseAutomation] Failed to create transaction:', error);
    if (notifyOnSuccess) {
      await scheduleStatusNotification('Could not record expense', 'Please try again from the app.');
      return null;
    }
    throw error;
  }

  if (expense.isShared && expense.participants && expense.participants.length > 0 && created) {
    const total = expense.totalAmount || amountToTrack * (expense.participants.length || 1);
    const share = total / (expense.participants.length || 1);

    const splits = expense.participants.map((participant) => ({
      participant_name: participant,
      share_amount: Number(share),
      transaction_id: created.id,
    }));

    const { error: splitsError } = await supabase
      .from('transaction_splits')
      .insert(splits);

    if (splitsError) {
      console.error('[ExpenseAutomation] Failed to create splits:', splitsError);
    }
  }

  await smsAnalyzerService.removeDetectedExpense(expenseId);

  if (notifyOnSuccess) {
    await scheduleStatusNotification('Expense added', 'Expense added successfully.');
  }

  return created as Transaction;
}

async function scheduleStatusNotification(title: string, body: string) {
  await configureExpenseNotifications();

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: 'default',
    },
    trigger: null,
  });
}

function formatCurrency(value: number) {
  return `₹${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}
