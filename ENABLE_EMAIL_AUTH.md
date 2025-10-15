# Enable Email Authentication in Firebase

## Steps to Enable Email/Password Authentication:

### 1. Go to Firebase Console
1. Open [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `quantlab-7a24d`

### 2. Enable Email/Password Authentication
1. In the Firebase Console, go to **Authentication** in the left sidebar
2. Click on **Sign-in method** tab
3. Look for **Email/Password** in the list
4. Click on it to configure
5. **Toggle "Enable"** for Email/Password
6. **Toggle "Enable"** for Email link (passwordless sign-in) if you want that too
7. Click **Save**

### 3. Test the New Signup Flow

Now you can test the complete signup flow:

1. **Go to** `/signup`
2. **Fill in the form:**
   - Full Name (optional)
   - Email address
   - Password (min 6 chars)
   - Confirm password
3. **Click "Create Account"**
4. **Check your email** for verification link
5. **Click the verification link** in your email
6. **Return to the app** and click "Continue to App"

### 4. Test the Login Flow

After creating an account:

1. **Go to** `/login`
2. **Enter your email and password**
3. **Click "Log In"**
4. **You should be redirected to** `/app`

### Features Included:

✅ **Email validation** - checks format and required fields
✅ **Password validation** - minimum 6 characters, passwords must match
✅ **Email verification** - sends confirmation email automatically
✅ **Error handling** - specific messages for different error types
✅ **Resend verification** - if email not received
✅ **Google OAuth backup** - still available as alternative
✅ **Authentication state** - proper login/logout across the app

The email verification ensures that only users with valid email addresses can access the app, providing security and preventing fake accounts.