// Script to create a demo user with premium access
// Run this in your Firebase console or with Firebase Admin SDK

const demoAccount = {
  email: "demo@neuralquantlab.com",
  password: "QuantAI2025!",
  displayName: "Demo User",
  subscription: {
    plan: "premium",
    expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 3 months from now
  }
};

console.log("Demo Account Details:");
console.log("Email:", demoAccount.email);
console.log("Password:", demoAccount.password);
console.log("Expires:", demoAccount.subscription.expiresAt.toLocaleDateString());

// For Firebase Admin SDK (server-side):
/*
const admin = require('firebase-admin');

async function createDemoUser() {
  try {
    const userRecord = await admin.auth().createUser({
      email: demoAccount.email,
      password: demoAccount.password,
      displayName: demoAccount.displayName,
      emailVerified: true
    });
    
    console.log('Successfully created demo user:', userRecord.uid);
    return userRecord.uid;
  } catch (error) {
    console.log('Error creating demo user:', error);
  }
}
*/

// For manual creation via Firebase Console:
console.log("\nTo create manually in Firebase Console:");
console.log("1. Go to Firebase Console > Authentication > Users");
console.log("2. Click 'Add user'");
console.log("3. Enter the email and password above");
console.log("4. Set email as verified");