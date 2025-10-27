-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users (profiles) - linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  display_name text,
  monthly_budget numeric(12,2) default 0,
  created_at timestamp with time zone default now()
);

-- Categories
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  icon text,
  created_at timestamp with time zone default now()
);

-- Transactions
create table if not exists public.transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0),
  type text not null check (type in ('expense','income')),
  category_id uuid references public.categories(id) on delete set null,
  note text,
  occurred_at timestamp with time zone not null default now(),
  is_shared boolean default false,
  created_at timestamp with time zone default now()
);

-- Transaction participants (if shared)
create table if not exists public.transaction_splits (
  id uuid primary key default uuid_generate_v4(),
  transaction_id uuid references public.transactions(id) on delete cascade,
  participant_name text not null,
  share_amount numeric(12,2) not null check (share_amount >= 0)
);

-- Indexes
create index if not exists idx_transactions_user_date on public.transactions (user_id, occurred_at desc);
create index if not exists idx_categories_user on public.categories (user_id);
create index if not exists idx_transaction_splits_transaction on public.transaction_splits (transaction_id);

-- RLS
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.transaction_splits enable row level security;

-- Policies for profiles
drop policy if exists "profiles own row" on public.profiles;
create policy "profiles own row" on public.profiles
  for all using (auth.uid() = id);

-- Policies for categories
drop policy if exists "categories by owner" on public.categories;
create policy "categories by owner" on public.categories
  for all using (auth.uid() = user_id);

-- Policies for transactions
drop policy if exists "transactions by owner" on public.transactions;
create policy "transactions by owner" on public.transactions
  for all using (auth.uid() = user_id);

-- Policies for splits
drop policy if exists "splits by owner via transaction" on public.transaction_splits;
create policy "splits by owner via transaction" on public.transaction_splits
  for all using (
    exists (select 1 from public.transactions t where t.id = transaction_id and t.user_id = auth.uid())
  );

-- Function to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Seed default categories (optional - can be done in app)
-- Example:
-- insert into public.categories (user_id, name, icon) values
--   ('user-uuid', 'Food', '🍔'),
--   ('user-uuid', 'Travel', '✈️'),
--   ('user-uuid', 'Groceries', '🛒'),
--   ('user-uuid', 'Shopping', '🛍️'),
--   ('user-uuid', 'Bills', '📄');

