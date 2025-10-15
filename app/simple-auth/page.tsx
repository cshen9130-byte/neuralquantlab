"use client"

import { Button } from "@/components/ui/button"
import { useState } from "react"

export default function SimpleGoogleAuth() {
  const [isLoading, setIsLoading] = useState(false)

  const handleGoogleLogin = () => {
    setIsLoading(true)
    
    const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!
    const redirectUri = encodeURIComponent(process.env.NEXT_PUBLIC_NEXTAUTH_URL + "/auth/callback")
    const scope = encodeURIComponent("openid email profile")
    const responseType = "code"
    const state = Math.random().toString(36).substring(7) // Simple state for CSRF protection
    
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${googleClientId}&` +
      `redirect_uri=${redirectUri}&` +
      `response_type=${responseType}&` +
      `scope=${scope}&` +
      `state=${state}`
    
    console.log("Redirecting to:", googleAuthUrl)
    
    // Store state in localStorage for verification
    localStorage.setItem("oauth_state", state)
    
    // Redirect to Google OAuth
    window.location.href = googleAuthUrl
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-8">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Simple Google OAuth Test</h1>
          <p className="text-gray-400">Direct Google OAuth without NextAuth</p>
        </div>
        
        <Button 
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          {isLoading ? "Redirecting..." : "Sign in with Google (Direct)"}
        </Button>
        
        <div className="text-xs text-gray-500 space-y-1">
          <p>This bypasses NextAuth and goes directly to Google OAuth.</p>
          <p>Redirect URI: http://localhost:3000/auth/callback</p>
          <p>If this works, we know the Google credentials are correct.</p>
        </div>
      </div>
    </div>
  )
}