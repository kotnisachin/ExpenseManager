import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { Category, CreateCategory } from '../types/db';

const CATEGORIES_QUERY_KEY = 'categories';

export function useCategories() {
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: [CATEGORIES_QUERY_KEY, user?.id],
    queryFn: async () => {
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id)
        .order('name', { ascending: true });

      if (error) throw error;
      return data as Category[];
    },
    enabled: !!user,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: async (category: Omit<CreateCategory, 'user_id'>) => {
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('categories')
        .insert({
          ...category,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Category;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CATEGORIES_QUERY_KEY] });
    },
  });
}

export function useSeedDefaultCategories() {
  const createCategory = useCreateCategory();

  const seedCategories = async () => {
    const defaultCategories = [
      { name: 'Food', icon: '🍔' },
      { name: 'Travel', icon: '✈️' },
      { name: 'Groceries', icon: '🛒' },
      { name: 'Shopping', icon: '🛍️' },
      { name: 'Bills', icon: '📄' },
      { name: 'Entertainment', icon: '🎬' },
      { name: 'Health', icon: '💊' },
      { name: 'Other', icon: '📌' },
    ];

    for (const category of defaultCategories) {
      try {
        await createCategory.mutateAsync(category);
      } catch (error) {
        console.error('Error seeding category:', category.name, error);
      }
    }
  };

  return { seedCategories, isLoading: createCategory.isPending };
}

