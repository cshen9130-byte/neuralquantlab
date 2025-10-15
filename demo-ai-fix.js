// === DEMO ACCOUNT AI ACCESS FIXER ===
// Copy and paste this into browser console on neuralquantlab.com

console.log('🚀 Setting up Demo Account AI Access...');

// Get Firebase auth user
const checkAuth = () => {
    // Try multiple ways to get current user
    let user = null;
    
    // Method 1: Check if Firebase is available globally
    if (window.firebase && window.firebase.auth) {
        user = window.firebase.auth().currentUser;
    }
    
    // Method 2: Check React context (if available)
    if (!user && window.React) {
        console.log('Checking React context...');
    }
    
    // Method 3: Check localStorage for user session
    const authKeys = Object.keys(localStorage).filter(key => 
        key.includes('firebase') || key.includes('auth') || key.includes('user')
    );
    
    if (authKeys.length > 0) {
        console.log('Found auth keys:', authKeys);
    }
    
    return user;
};

const setupDemo = () => {
    try {
        // Calculate 90 days from now
        const expiryDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
        
        // Try to find user ID from localStorage patterns
        let userId = null;
        
        // Look for existing subscription keys
        const subKeys = Object.keys(localStorage).filter(key => key.startsWith('subscription_'));
        
        if (subKeys.length > 0) {
            userId = subKeys[0].replace('subscription_', '');
            console.log('🔍 Found existing user ID:', userId);
        } else {
            // Generate a demo user ID if not found
            userId = 'demo-user-' + Date.now();
            console.log('🆕 Created demo user ID:', userId);
        }
        
        // Create premium subscription
        const subscription = {
            plan: "premium",
            expiresAt: expiryDate.toISOString(),
            isActive: true
        };
        
        // Store subscription
        localStorage.setItem(`subscription_${userId}`, JSON.stringify(subscription));
        
        // Verify it worked
        const saved = localStorage.getItem(`subscription_${userId}`);
        const parsed = JSON.parse(saved);
        const hasAccess = parsed.plan !== "free" && parsed.isActive && new Date() < new Date(parsed.expiresAt);
        
        console.log('✅ Demo Setup Results:');
        console.log('📧 User ID:', userId);
        console.log('💎 Plan:', parsed.plan);
        console.log('📅 Expires:', new Date(parsed.expiresAt).toLocaleDateString());
        console.log('🟢 Active:', parsed.isActive);
        console.log('🤖 AI Access:', hasAccess ? '✅ ENABLED' : '❌ DISABLED');
        
        if (hasAccess) {
            console.log('🎉 SUCCESS! Refresh the page to use AI features');
            console.log('🔄 Press F5 or Ctrl+R to reload');
            return true;
        } else {
            console.error('❌ Setup failed');
            return false;
        }
        
    } catch (error) {
        console.error('❌ Error setting up demo:', error);
        return false;
    }
};

// Run setup
const success = setupDemo();

// Also create a function to manually retry
window.fixDemoAI = setupDemo;

if (success) {
    console.log('💡 Type fixDemoAI() to run setup again if needed');
} else {
    console.log('💡 Try running fixDemoAI() manually');
}