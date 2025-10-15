// Test to check if Google OAuth credentials are working
// You can run this in the browser console on the login page

async function testGoogleOAuth() {
  try {
    console.log('Testing Google OAuth configuration...');
    
    // Check if environment variables are loaded
    const response = await fetch('/api/auth/providers');
    const providers = await response.json();
    console.log('Available providers:', providers);
    
    if (providers.google) {
      console.log('✅ Google provider is configured');
      
      // Try to get CSRF token
      const csrfResponse = await fetch('/api/auth/csrf');
      const csrf = await csrfResponse.json();
      console.log('CSRF token:', csrf.csrfToken ? '✅ Available' : '❌ Missing');
      
      console.log('Google OAuth should work. Try clicking the button again.');
      
      // Check for common issues
      console.log('\n🔍 Troubleshooting checklist:');
      console.log('1. Make sure Google Cloud Console has the correct redirect URI:');
      console.log('   http://localhost:3000/api/auth/callback/google');
      console.log('2. Make sure your Google OAuth app is not in testing mode with restricted users');
      console.log('3. Check if your internet connection can reach Google APIs');
      
    } else {
      console.log('❌ Google provider is not configured properly');
    }
    
  } catch (error) {
    console.error('❌ Error testing OAuth:', error);
  }
}

// Run the test
testGoogleOAuth();