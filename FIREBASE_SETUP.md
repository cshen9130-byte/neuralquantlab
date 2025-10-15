# Firebase Setup Instructions

To set up Firebase Authentication for Google Sign-In:

## 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name (e.g., "quantai-lab")
4. Continue through setup (disable Google Analytics if you don't need it)

## 2. Enable Authentication
1. In your Firebase project, go to "Authentication" in the sidebar
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Click on "Google" 
5. Toggle "Enable"
6. Select your project support email
7. Save

## 3. Add Web App
1. In Project Overview, click the web icon `</>`
2. Register app with nickname (e.g., "QuantAI Lab Web")
3. Don't check "Firebase Hosting" for now
4. Copy the Firebase config object

## 4. Configure Domain (Development)
1. In Authentication > Settings > Authorized domains
2. Make sure `localhost` is in the list (should be by default)
3. For production, add your actual domain

## 5. Update Environment Variables
Replace the placeholders in `.env.local` with your actual Firebase config:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyC...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

## 6. Google OAuth Integration
Firebase will automatically use your Google Cloud Project for OAuth. If you want to use the same Google OAuth credentials you already have:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Make sure you're in the same project as your Firebase project
3. The OAuth should work automatically with Firebase

## Benefits of Firebase Auth:
- ✅ Handles all OAuth complexity
- ✅ Built-in session management
- ✅ Automatic token refresh
- ✅ Works perfectly with Google Sign-In
- ✅ No network timeout issues
- ✅ Production-ready security

Once you add the Firebase config to `.env.local`, restart the development server and test the Google login!

## Testing
1. Restart dev server: `npm run dev`
2. Go to `/login`
3. Click "Log in with Google"
4. Should open Google OAuth popup
5. After consent, you'll be logged in and redirected to `/app`