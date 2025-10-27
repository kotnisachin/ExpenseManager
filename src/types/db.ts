// Database types for Supabase tables

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  monthly_budget: number;
  created_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  icon: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  type: 'expense' | 'income';
  category_id: string | null;
  note: string | null;
  occurred_at: string;
  is_shared: boolean;
  created_at: string;
  // Joined data
  category?: Category;
  splits?: TransactionSplit[];
}

export interface TransactionSplit {
  id: string;
  transaction_id: string;
  participant_name: string;
  share_amount: number;
}

// Helper types for creating/updating records
export type CreateProfile = Omit<Profile, 'id' | 'created_at'>;
export type UpdateProfile = Partial<Omit<Profile, 'id' | 'created_at'>>;

export type CreateCategory = Omit<Category, 'id' | 'created_at'>;
export type UpdateCategory = Partial<Omit<Category, 'id' | 'user_id' | 'created_at'>>;

export type CreateTransaction = Omit<Transaction, 'id' | 'user_id' | 'created_at' | 'category' | 'splits'>;
export type UpdateTransaction = Partial<Omit<Transaction, 'id' | 'user_id' | 'created_at' | 'category' | 'splits'>>;

export type CreateTransactionSplit = Omit<TransactionSplit, 'id'>;

// Query result types
export interface MonthlyTotals {
  totalSpent: number;
  totalIncome: number;
  monthlyBudget: number;
  budgetRemaining: number;
  categoriesBreakdown: CategorySpending[];
}

export interface CategorySpending {
  category_id: string | null;
  category_name: string;
  category_icon: string | null;
  total: number;
}

