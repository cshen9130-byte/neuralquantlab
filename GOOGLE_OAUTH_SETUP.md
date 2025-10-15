# Google OAuth Setup Instructions

To enable real Google login, you need to set up Google OAuth credentials:

## 1. Go to Google Cloud Console
- Visit: https://console.developers.google.com/
- Create a new project or select an existing one

## 2. Enable Google+ API
- Go to "APIs & Services" > "Library"
- Search for "Google+ API" and enable it
- Also enable "Google People API" if needed

## 3. Create OAuth 2.0 Credentials
- Go to "APIs & Services" > "Credentials"
- Click "Create Credentials" > "OAuth 2.0 Client IDs"
- Choose "Web application"
- Add these authorized redirect URIs:
  - http://localhost:3000/api/auth/callback/google
  - https://yourdomain.com/api/auth/callback/google (for production)

## 4. Get Client ID and Secret
- Copy the Client ID and Client Secret
- Add them to your `.env.local` file:

```bash
GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-actual-client-secret
```

## 5. Test the Integration
- Restart your development server
- Click "Log in with Google" on the login page
- It should redirect to Google's OAuth consent screen

## Current Status
- ✅ NextAuth.js installed and configured
- ✅ Google provider set up
- ✅ Authentication pages created
- ✅ Session management implemented
- ⚠️ Need to replace placeholder Google credentials with real ones

Replace the placeholder values in `.env.local` with your actual Google OAuth credentials to make login work.