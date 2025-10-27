import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Input } from '@/src/components/ui/Input';
import { useAuth } from '@/src/hooks/useAuth';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '', displayName: '' });
  
  const { signIn, signUp, isLoading } = useAuth();

  const validateForm = () => {
    const newErrors = { email: '', password: '', displayName: '' };
    let isValid = true;

    if (!email.trim()) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
      isValid = false;
    }

    if (!password) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    if (isSignUp && !displayName.trim()) {
      newErrors.displayName = 'Display name is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    if (isSignUp) {
      const { error } = await signUp(email, password, displayName);
      if (error) {
        Alert.alert('Sign Up Error', error);
      } else {
        Alert.alert('Success', 'Account created! Please check your email to verify.');
      }
    } else {
      const { error } = await signIn(email, password);
      if (error) {
        Alert.alert('Sign In Error', error);
      }
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setErrors({ email: '', password: '', displayName: '' });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView
        className="flex-1 bg-gray-50 dark:bg-neutral-950"
        contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, paddingHorizontal: 24 }}
      >
        <View className="mb-8">
          <Text className="text-4xl font-bold text-gray-900 dark:text-white text-center mb-2">
            💰 Expense Tracker
          </Text>
          <Text className="text-base text-gray-600 dark:text-gray-400 text-center">
            {isSignUp ? 'Create your account' : 'Welcome back!'}
          </Text>
        </View>

        <Card className="mb-6">
          {isSignUp && (
            <Input
              label="Display Name"
              placeholder="John Doe"
              value={displayName}
              onChangeText={setDisplayName}
              error={errors.displayName}
              autoCapitalize="words"
            />
          )}

          <Input
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <Input
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
            autoComplete={isSignUp ? 'password-new' : 'password'}
          />

          <Button
            title={isSignUp ? 'Sign Up' : 'Sign In'}
            onPress={handleSubmit}
            isLoading={isLoading}
            className="mt-2"
          />
        </Card>

        <View className="flex-row justify-center items-center">
          <Text className="text-gray-600 dark:text-gray-400 mr-2">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          </Text>
          <Button
            title={isSignUp ? 'Sign In' : 'Sign Up'}
            variant="outline"
            size="sm"
            onPress={toggleMode}
            disabled={isLoading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

