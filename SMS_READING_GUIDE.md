# SMS Reading Setup Guide

This guide explains how to build and run the Expense Tracker app with real SMS reading capabilities.

## Important Notes

- **SMS reading only works on Android** (iOS doesn't allow apps to access SMS for privacy reasons)
- **Requires Development Build** (won't work with Expo Go)
- **Real device recommended** (emulators may have limited SMS access)

## Prerequisites

1. **Android Studio** installed with Android SDK
2. **JDK** (Java Development Kit) installed
3. **Physical Android device** or Android emulator with SMS access
4. **USB debugging enabled** on your Android device

## Step 1: Install Dependencies

The required package is already installed:
```bash
npm install
```

## Step 2: Setup Android Environment Variables

Make sure you have these environment variables set:

```bash
# Add to your ~/.zshrc or ~/.bashrc
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

Then reload your shell:
```bash
source ~/.zshrc  # or ~/.bashrc
```

## Step 3: Build Development Build

Instead of using Expo Go, you need to create a development build:

### Option A: Local Build (Recommended)

```bash
# Build and run on connected Android device
npx expo run:android
```

This will:
1. Build the native Android app
2. Install it on your connected device/emulator
3. Start the Metro bundler

### Option B: EAS Build (Cloud Build)

If you prefer cloud builds:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure EAS
eas build:configure

# Build for Android
eas build --profile development --platform android
```

## Step 4: Run the App

Once built, you can run the app with:

```bash
npx expo start --dev-client
```

Or directly with:
```bash
npx expo run:android
```

## Step 5: Grant SMS Permissions

When you first use the message analysis feature:

1. The app will request SMS permission
2. Tap **"Allow"** when prompted
3. The app will then read your actual SMS messages

## Testing SMS Reading

1. Open the app
2. Navigate to **Settings**
3. Enable **"Message Analysis"**
4. Tap **"Analyze Messages"**
5. Check the logs to see real SMS messages being read

## Troubleshooting

### Build Fails

If the build fails, try:

```bash
# Clean and rebuild
cd android
./gradlew clean
cd ..
npx expo run:android
```

### Permission Denied

If permission is denied:
1. Go to Android Settings > Apps > ExpenseTracker
2. Go to Permissions
3. Enable SMS permission manually

### No Messages Found

If no messages are found:
- Ensure you have SMS messages in your inbox
- Check that the date filter isn't excluding your messages
- Look at the console logs for debugging info

### Module Not Found Error

If you get "Module not found: react-native-get-sms-android":
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
npx expo run:android
```

## Understanding the SMS Filter

The app filters SMS messages based on:
- **Time Range**: Last 24 hours by default
- **Box**: Inbox messages only
- **Max Count**: Up to 100 messages

You can modify these in `src/services/messageAnalysis.ts`:

```typescript
const filter = {
  box: 'inbox',          // 'inbox', 'sent', 'draft', 'all'
  minDate: sinceTimestamp,
  maxCount: 100,
};
```

## Development vs Production

### Development Mode
- Uses development build with hot reloading
- Full logging and debugging
- Easier to test

### Production Mode
To build for production:

```bash
# Build APK for testing
cd android
./gradlew assembleRelease

# Or build AAB for Play Store
./gradlew bundleRelease
```

## Privacy & Security

⚠️ **Important Privacy Considerations:**

1. **User Consent**: Always ask for explicit user permission
2. **Data Security**: SMS data is sensitive - handle with care
3. **Local Storage**: Messages are processed locally, not sent to servers
4. **Minimal Access**: Only read messages, never send or delete
5. **Transparency**: Be clear about what data you're accessing

## Features Working with Real SMS

Once SMS reading is enabled, these features will work with real data:

✅ **Detect expenses** from bank SMS notifications  
✅ **Extract amounts** from payment messages  
✅ **Identify merchants** from transaction SMS  
✅ **Parse split payments** from group expense messages  
✅ **Auto-categorize** expenses based on SMS content  

## Sample SMS Messages That Work Well

The LLM analysis works best with messages like:

- "You spent $25.50 at McDonald's on 01/15/2024"
- "Payment of ₹1,500 made to Uber"
- "Split the $120 dinner bill - your share is $40"
- "Transaction of $15.30 at Starbucks successful"

## Next Steps

1. ✅ Build the development version
2. ✅ Test on real device with real SMS
3. 🔄 Integrate with actual LLM API (currently using mock analysis)
4. 🔄 Fine-tune expense detection patterns
5. 🔄 Add support for multiple SMS formats

## Support

If you encounter issues:
1. Check the Metro bundler logs
2. Check Android logcat: `adb logcat | grep ExpenseTracker`
3. Enable verbose logging in the app
4. Check console output for detailed SMS reading logs

---

**Note**: This feature requires a development build and will NOT work with Expo Go. You must build the native app as described above.

