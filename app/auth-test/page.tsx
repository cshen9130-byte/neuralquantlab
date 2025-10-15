"use client"

import { useFirebaseAuth } from "@/components/firebase-auth-provider"
import { Button } from "@/components/ui/button"

export default function AuthTest() {
  const { user, isLoading, signOut } = useFirebaseAuth()

  if (isLoading) return <p>Loading...</p>

  if (user) {
    return (
      <div className="p-8 bg-gray-900 text-white min-h-screen">
        <h1 className="text-2xl mb-4">Authentication Test - SUCCESS!</h1>
        <p className="mb-2">Signed in as: {user.email}</p>
        <p className="mb-4">Name: {user.displayName || 'Not provided'}</p>
        <Button onClick={() => signOut()}>Sign out</Button>
        
        <div className="mt-8">
          <h2 className="text-xl mb-2">User Data:</h2>
          <pre className="bg-gray-800 p-4 rounded overflow-auto">
            {JSON.stringify({
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              emailVerified: user.emailVerified
            }, null, 2)}
          </pre>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 bg-gray-900 text-white min-h-screen">
      <h1 className="text-2xl mb-4">Authentication Test</h1>
      <p className="mb-4">Not signed in</p>
      
      <div className="space-y-4">
        <Button onClick={() => window.location.href = '/login'}>
          Go to Login Page
        </Button>
        
        <div className="mt-8">
          <h2 className="text-xl mb-2">Debug Info:</h2>
          <p>Loading: {isLoading ? 'true' : 'false'}</p>
          <p>User: {user ? 'Authenticated' : 'Not authenticated'}</p>
          <p>Firebase Project: {process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "Not set"}</p>
        </div>
      </div>
    </div>
  )
}