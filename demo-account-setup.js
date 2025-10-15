// Demo Account Setup Script
// Run this in the browser console on neuralquantlab.com after logging in as demo user
// This ensures the demo account gets proper premium access

const setupDemoAccount = () => {
    // Get current user from Firebase (should be demo user)
    const user = window.firebase?.auth?.currentUser;
    
    if (!user) {
        console.error('❌ No user logged in. Please log in as demo@neuralquantlab.com first');
        return;
    }
    
    if (user.email !== 'demo@neuralquantlab.com') {
        console.error('❌ Wrong user. Please log in as demo@neuralquantlab.com');
        return;
    }
    
    console.log('👤 Setting up demo account for:', user.email);
    
    // Calculate 90 days from now
    const expiryDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
    
    // Create premium subscription
    const subscription = {
        plan: "premium",
        expiresAt: expiryDate.toISOString(),
        isActive: true
    };
    
    // Store in localStorage
    const userId = user.uid;
    localStorage.setItem(`subscription_${userId}`, JSON.stringify(subscription));
    
    console.log('✅ Demo account setup complete!');
    console.log('📧 Email:', user.email);
    console.log('🆔 User ID:', userId);
    console.log('💎 Plan:', subscription.plan);
    console.log('📅 Expires:', expiryDate.toLocaleDateString());
    console.log('🟢 Active:', subscription.isActive);
    
    // Verify the setup
    const savedSub = localStorage.getItem(`subscription_${userId}`);
    const parsedSub = JSON.parse(savedSub);
    const hasAIAccess = parsedSub.plan !== "free" && parsedSub.isActive && new Date() < new Date(parsedSub.expiresAt);
    
    console.log('🤖 AI Access:', hasAIAccess ? '✅ ENABLED' : '❌ DISABLED');
    
    if (hasAIAccess) {
        console.log('🎉 SUCCESS! Demo account now has full AI access for 90 days');
        console.log('🔄 Please refresh the page to see the changes');
    } else {
        console.error('❌ Setup failed. AI access not properly configured');
    }
    
    return {
        success: hasAIAccess,
        userId,
        subscription: parsedSub,
        aiAccess: hasAIAccess
    };
};

// Auto-run setup
setupDemoAccount();

// Also expose function for manual use
window.setupDemoAccount = setupDemoAccount;