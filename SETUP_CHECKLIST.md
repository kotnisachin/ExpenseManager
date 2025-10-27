# 📋 Setup Checklist - Expense Tracker App

Follow these steps to get your Expense Tracker app up and running.

## ✅ Pre-Implementation (Completed)

- [x] Install all dependencies (NativeWind, Supabase, TanStack Query, Zustand, dayjs)
- [x] Configure NativeWind/Tailwind
- [x] Create project structure (src/, app/ directories)
- [x] Set up Supabase client with placeholder env vars
- [x] Create database schema (supabase.sql)
- [x] Build all screens and components
- [x] Implement authentication flow
- [x] Create hooks for data management
- [x] Set up navigation with Expo Router

## 🚀 Manual Setup Steps (Do This Now)

### 1. Create Supabase Project

- [ ] Go to [https://supabase.com](https://supabase.com)
- [ ] Click "New Project"
- [ ] Choose your organization
- [ ] Enter project name: `expense-tracker` (or your choice)
- [ ] Generate a strong database password (save it somewhere safe)
- [ ] Select a region (closest to your users)
- [ ] Wait for project to be provisioned (~2 minutes)

### 2. Configure Database

- [ ] In Supabase dashboard, navigate to **SQL Editor**
- [ ] Click "New Query"
- [ ] Open the `supabase.sql` file from this project
- [ ] Copy ALL contents of `supabase.sql`
- [ ] Paste into the SQL Editor
- [ ] Click **RUN** button (or press Ctrl/Cmd + Enter)
- [ ] Verify success message appears
- [ ] Go to **Database** → **Tables** to confirm tables were created:
  - `profiles`
  - `categories`
  - `transactions`
  - `transaction_splits`

### 3. Get Supabase Credentials

- [ ] In Supabase dashboard, go to **Project Settings** (gear icon)
- [ ] Click **API** in the sidebar
- [ ] Find and copy the **Project URL**
  - Example: `https://abcdefghijklm.supabase.co`
- [ ] Find and copy the **anon/public key** (the long key)
  - Starts with `eyJ...`

### 4. Create Environment File

- [ ] Create a file named `.env` in the project root (same level as `package.json`)
- [ ] Add the following content (replace with YOUR values):

```bash
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxxxxxxxxxxxxxxxxxxx
```

- [ ] Save the file
- [ ] **Important**: Never commit `.env` to git (it's already in `.gitignore`)

### 5. Verify Installation

- [ ] Run `npm install` (if you haven't already)
- [ ] Check that `node_modules` folder exists
- [ ] Verify no error messages during install

### 6. Start the App

- [ ] Run `npx expo start`
- [ ] Wait for Metro bundler to start
- [ ] You should see a QR code in the terminal

### 7. Run on Android

Choose ONE of these options:

**Option A: Android Emulator**
- [ ] Make sure Android Studio is installed
- [ ] Start an Android emulator (AVD)
- [ ] Press `a` in the Expo terminal
- [ ] Wait for app to build and launch (~1-2 minutes first time)

**Option B: Physical Android Device**
- [ ] Install "Expo Go" from Google Play Store
- [ ] Scan the QR code from the terminal
- [ ] Wait for app to load

### 8. First-Time App Setup

- [ ] On the login screen, click **"Sign Up"**
- [ ] Enter your email and password
- [ ] Enter a display name
- [ ] Click **"Sign Up"** button
- [ ] Check your email for verification (if enabled in Supabase)
- [ ] Sign in with your credentials

### 9. Initialize Your Account

- [ ] After login, you'll be on the **Dashboard**
- [ ] Navigate to **Settings** tab (⚙️ icon at bottom)
- [ ] Click **"Seed Default Categories"** button
- [ ] Wait for success message
- [ ] Enter your **Monthly Budget** (e.g., 50000)
- [ ] Click **"Save Changes"**

### 10. Test the App

- [ ] Go to **Transactions** tab (💳 icon)
- [ ] Click the **+** button (bottom right)
- [ ] Add your first expense:
  - Amount: 500
  - Category: Food
  - Note: "Lunch at cafe"
  - Click "Add Expense"
- [ ] Verify expense appears in the list
- [ ] Go to **Dashboard** tab
- [ ] Verify the expense shows in monthly totals

## ✨ Optional Configuration

### Enable Email Confirmation (Recommended for Production)

- [ ] In Supabase: **Authentication** → **Email Templates**
- [ ] Customize confirmation email template
- [ ] Enable "Confirm email" in Authentication settings

### Customize Categories

You can add/edit categories in the Supabase dashboard:
- [ ] Go to **Database** → **Table Editor** → `categories`
- [ ] Click "Insert row" to add custom categories
- [ ] Add: name, icon (emoji), user_id (your user ID from `profiles` table)

### Set Up Deep Linking (Optional)

For production apps, configure deep linking in `app.json`:
- [ ] Add `scheme` in `expo.scheme`
- [ ] Configure Android intent filters

## 🐛 Troubleshooting

### "Unable to connect to Supabase"
- Verify `.env` file exists and has correct values
- Ensure keys start with `EXPO_PUBLIC_` prefix
- Restart Expo dev server: `npx expo start -c`

### "Authentication failed"
- Check Supabase dashboard for auth logs
- Verify RLS policies are enabled (should be automatic)
- Try creating user directly in Supabase dashboard

### "Categories not loading"
- Make sure you clicked "Seed Default Categories" in Settings
- Check Supabase logs for RLS policy errors
- Verify your user ID exists in the `profiles` table

### App crashes on startup
- Clear cache: `npx expo start -c`
- Delete and reinstall: `rm -rf node_modules && npm install`
- Check for TypeScript errors: `npx tsc --noEmit`

## 📞 Need Help?

- Check the main [README.md](./README.md) for detailed documentation
- Review Supabase logs in dashboard: **Logs** section
- Check Expo logs in terminal for error messages
- Verify all dependencies installed correctly: `npm list`

## 🎉 You're Done!

Once all checkboxes are ticked, your Expense Tracker app is fully set up and ready to use!

Start tracking your expenses and managing your budget! 💰

