import React from 'react';
import { View, ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  variant?: 'default' | 'outlined';
}

export function Card({ children, variant = 'default', className = '', ...props }: CardProps) {
  const baseClasses = 'rounded-2xl p-4';
  
  const variantClasses = {
    default: 'bg-white dark:bg-neutral-900 shadow-sm',
    outlined: 'bg-transparent border border-gray-200 dark:border-neutral-800',
  };

  return (
    <View className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </View>
  );
}

