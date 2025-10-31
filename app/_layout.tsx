import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import '../global.css';
import '../src/services/smsListener';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/src/hooks/useAuth';
import { queryClient } from '@/src/lib/queryClient';
import { configureExpenseNotifications, createTransactionForDetectedExpense } from '@/src/services/expenseAutomation';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function RootLayoutNav() {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(async (response) => {
      const expenseId = response.notification.request.content.data?.detectedExpenseId as string | undefined;
      if (!expenseId) return;

      try {
        if (response.actionIdentifier === 'MARK_EXPENSE') {
          await createTransactionForDetectedExpense({
            expenseId,
            notifyOnSuccess: true,
          });
          queryClient.invalidateQueries({ queryKey: ['transactions'] });
          queryClient.invalidateQueries({ queryKey: ['monthlyTotals'] });
          queryClient.invalidateQueries({ queryKey: ['detectedExpenses'] });
          await Notifications.dismissNotificationAsync(response.notification.request.identifier);
        } else {
          router.push({
            pathname: '/(app)/dashboard',
            params: { focusExpenseId: expenseId },
          });
        }
      } catch (error) {
        console.error('[Notifications] Failed to handle notification action', error);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [router]);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      // Redirect to app if authenticated
      router.replace('/(app)/dashboard');
    }
  }, [isAuthenticated, isLoading, segments, router]);

  return <Slot />;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    void (async () => {
      try {
        await configureExpenseNotifications();
        const settings = await Notifications.getPermissionsAsync();
        if (!settings.granted) {
          await Notifications.requestPermissionsAsync();
        }
      } catch (error) {
        console.warn('[Notifications] Failed to initialize notification settings', error);
      }
    })();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <RootLayoutNav />
        <StatusBar style="auto" />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
