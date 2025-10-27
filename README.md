# 💰 Expense Tracker App

A modern, full-featured expense tracking application built with React Native, Expo, and Supabase. Track your expenses, split bills with friends, and stay on top of your budget with a beautiful, minimal UI.

## ✨ Features

- 🔐 **Email/Password Authentication** - Secure user authentication with Supabase
- 📊 **Dashboard** - Monthly spending overview with budget progress tracking
- 💳 **Transaction Management** - Add, view, and categorize expenses/income
- 🔄 **Infinite Scroll** - Smooth pagination for transaction lists
- 🤝 **Expense Splitting** - Split expenses with friends and track individual shares
- 📱 **Categories** - Organize expenses with customizable categories
- 📨 **SMS Reading & Analysis** - Auto-detect expenses from SMS messages (Android only)
- 🤖 **AI Expense Detection** - Smart expense extraction from messages
- 🌙 **Dark Mode** - Beautiful dark mode support
- ⚡ **Optimistic Updates** - Fast, responsive UI with TanStack Query

## 🛠️ Tech Stack

- **Framework**: React Native with Expo
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Backend**: Supabase (Authentication + PostgreSQL)
- **State Management**: Zustand (lightweight state)
- **Data Fetching**: TanStack Query (React Query)
- **Date Utilities**: dayjs
- **Navigation**: Expo Router (file-based routing)

## 📂 Project Structure

```
ExpenseTracker/
├── app/                          # Expo Router screens
│   ├── _layout.tsx              # Root layout with providers
│   ├── (auth)/                  # Auth route group
│   │   ├── _layout.tsx
│   │   └── login.tsx            # Login/Signup screen
│   ├── (app)/                   # Main app route group
│   │   ├── _layout.tsx          # Tabs layout
│   │   ├── dashboard.tsx        # Dashboard screen
│   │   ├── transactions.tsx     # Transactions list
│   │   └── settings.tsx         # Settings & profile
│   └── add-expense.tsx          # Add expense modal
├── src/
│   ├── lib/
│   │   ├── supabase.ts          # Supabase client
│   │   └── queryClient.ts       # TanStack Query config
│   ├── stores/
│   │   └── authStore.ts         # Zustand auth store
│   ├── hooks/
│   │   ├── useAuth.ts           # Authentication hooks
│   │   ├── useCategories.ts     # Category management
│   │   └── useTransactions.ts   # Transaction management
│   ├── utils/
│   │   ├── currency.ts          # Currency formatting
│   │   └── dates.ts             # Date utilities
│   ├── types/
│   │   └── db.ts                # TypeScript types
│   └── components/ui/
│       ├── Button.tsx
│       ├── Input.tsx
│       └── Card.tsx
├── supabase.sql                 # Database schema & RLS
└── global.css                   # Tailwind CSS
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- Android Studio (for Android emulator) or physical Android device
- [Supabase account](https://supabase.com)

### 1. Clone and Install Dependencies

```bash
cd ExpenseTracker
npm install
```

### 2. Set Up Supabase

1. **Create a Supabase Project**
   - Go to [https://supabase.com](https://supabase.com)
   - Click "New Project"
   - Fill in your project details

2. **Run the SQL Migration**
   - In your Supabase dashboard, go to "SQL Editor"
   - Click "New Query"
   - Copy and paste the contents of `supabase.sql`
   - Click "Run" to execute the migration
   - This will create:
     - Tables: `profiles`, `categories`, `transactions`, `transaction_splits`
     - Row Level Security (RLS) policies
     - Indexes for performance
     - A trigger to auto-create user profiles

3. **Get Your Supabase Credentials**
   - Go to Project Settings → API
   - Copy your **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - Copy your **anon/public key**

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

⚠️ **Important**: Replace the placeholder values with your actual Supabase credentials.

### 4. Run the App

```bash
npx expo start
```

In the terminal output, you'll see options to:
- Press `a` to open on Android emulator/device
- Scan QR code with Expo Go app (for testing)

### 5. First-Time Setup

After launching the app:

1. **Create an account** - Use the Sign Up form
2. **Verify email** (if Supabase email verification is enabled)
3. **Seed categories** - Go to Settings → "Seed Default Categories"
4. **Set your budget** - Go to Settings → Enter your monthly budget
5. **Start tracking** - Add your first expense!

## 📱 Usage Guide

### Adding Expenses

1. Tap the **+** button on the Transactions screen
2. Enter amount, select category, add a note
3. Toggle "Split Expense" if sharing with others
4. Enter participant names and amounts
5. Tap "Add Expense"

### Viewing Dashboard

- View monthly spending totals
- Track budget progress with visual indicators
- See top 5 spending categories
- Navigate between months with arrow buttons

### Managing Settings

- Update your display name
- Set/adjust monthly budget
- Create default categories
- Enable/disable message analysis
- Analyze SMS messages for expenses (Android only)
- Sign out

### SMS Message Analysis (Android Only)

The app can read and analyze your SMS messages to automatically detect expenses. This feature:

- **Requires Development Build** (doesn't work with Expo Go)
- **Only works on Android** (iOS doesn't allow SMS access)
- **Requires SMS permission** from the user
- **Processes messages locally** (no data sent to servers)

📖 **For detailed setup instructions, see [SMS_READING_GUIDE.md](./SMS_READING_GUIDE.md)**

Quick start:
1. Build development version: `npx expo run:android`
2. Enable in Settings → "Message Analysis"
3. Grant SMS permission when prompted
4. Tap "Analyze Messages" to detect expenses

## 🗄️ Database Schema

### Tables

- **profiles** - User profiles (linked to auth.users)
- **categories** - Expense categories (user-specific)
- **transactions** - Individual transactions (expenses/income)
- **transaction_splits** - Split expense participants

### Security

All tables have Row Level Security (RLS) enabled, ensuring users can only access their own data.

## 🎨 Customization

### Adding New Categories

You can add categories programmatically or through the app:

```typescript
const { mutate } = useCreateCategory();
mutate({ name: 'Dining', icon: '🍽️' });
```

### Adjusting Tailwind Styles

Edit `tailwind.config.js` to customize colors, spacing, etc:

```javascript
theme: {
  extend: {
    colors: {
      primary: '#3B82F6',
      // Add custom colors
    },
  },
},
```

## 📋 Manual Setup Checklist

After cloning/setting up the project, complete these steps:

- [ ] Create a Supabase project at https://supabase.com
- [ ] Run `supabase.sql` in the Supabase SQL Editor
- [ ] Verify RLS is enabled on all tables (should be automatic)
- [ ] Copy Supabase URL and anon key
- [ ] Create `.env` file with your Supabase credentials
- [ ] Run `npm install` to install dependencies
- [ ] Run `npx expo start` to start the development server
- [ ] Test on Android emulator or device
- [ ] Create your first user account
- [ ] Seed default categories in Settings
- [ ] Set your monthly budget
- [ ] Add your first expense to test functionality

## 🐛 Troubleshooting

### App won't connect to Supabase

- Verify `.env` file exists and has correct values
- Ensure values start with `EXPO_PUBLIC_` prefix
- Restart the Expo dev server after changing `.env`

### Authentication errors

- Check that the `profiles` table trigger is created in Supabase
- Verify RLS policies are enabled
- Check Supabase Auth settings (email confirmation, etc.)

### Categories not showing

- Make sure you've seeded categories in Settings
- Check Supabase logs for RLS policy issues

### Build errors

- Clear cache: `npx expo start -c`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check that all dependencies are installed correctly

## 📦 Building for Production

### Android APK

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build APK for Android
eas build --platform android --profile preview
```

For more details, see [Expo EAS Build documentation](https://docs.expo.dev/build/introduction/).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with [Expo](https://expo.dev)
- Backend powered by [Supabase](https://supabase.com)
- Styled with [NativeWind](https://www.nativewind.dev)
- State management with [Zustand](https://github.com/pmndrs/zustand)
- Data fetching with [TanStack Query](https://tanstack.com/query)

---

Made with ❤️ using React Native & Supabase
