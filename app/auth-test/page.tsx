"use client"

import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"

export default function AuthTest() {
  const { data: session, status } = useSession()

  if (status === "loading") return <p>Loading...</p>

  if (session) {
    return (
      <div className="p-8 bg-gray-900 text-white min-h-screen">
        <h1 className="text-2xl mb-4">Authentication Test - SUCCESS!</h1>
        <p className="mb-2">Signed in as: {session.user?.email}</p>
        <p className="mb-4">Name: {session.user?.name}</p>
        <Button onClick={() => signOut()}>Sign out</Button>
        
        <div className="mt-8">
          <h2 className="text-xl mb-2">Session Data:</h2>
          <pre className="bg-gray-800 p-4 rounded overflow-auto">
            {JSON.stringify(session, null, 2)}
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
        <Button onClick={() => signIn("google")}>
          Test Direct Google Sign In
        </Button>
        
        <div className="mt-8">
          <h2 className="text-xl mb-2">Debug Info:</h2>
          <p>Status: {status}</p>
          <p>NextAuth URL: {process.env.NEXT_PUBLIC_NEXTAUTH_URL || "Not set"}</p>
        </div>
        
        <div className="mt-4">
          <Button 
            onClick={async () => {
              try {
                const response = await fetch('/api/auth/providers')
                const providers = await response.json()
                console.log('Providers:', providers)
                alert('Check console for providers')
              } catch (error) {
                console.error('Error fetching providers:', error)
                alert('Error fetching providers - check console')
              }
            }}
          >
            Test API Endpoints
          </Button>
        </div>
      </div>
    </div>
  )
}