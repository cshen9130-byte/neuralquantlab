"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AuthCallback() {
  const searchParams = useSearchParams()
  const [result, setResult] = useState<string>("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const code = searchParams.get("code")
    const state = searchParams.get("state")
    const error = searchParams.get("error")
    const storedState = localStorage.getItem("oauth_state")

    if (error) {
      setResult(`❌ Error: ${error}`)
      setLoading(false)
      return
    }

    if (!code) {
      setResult("❌ No authorization code received")
      setLoading(false)
      return
    }

    if (state !== storedState) {
      setResult("❌ State mismatch - possible CSRF attack")
      setLoading(false)
      return
    }

    setResult(`✅ Success! Received authorization code: ${code.substring(0, 20)}...`)
    setLoading(false)
    
    // Clean up
    localStorage.removeItem("oauth_state")
  }, [searchParams])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Processing OAuth callback...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-2xl font-bold">OAuth Callback Result</h1>
        
        <div className="bg-gray-800 p-4 rounded-lg">
          <pre className="text-sm whitespace-pre-wrap">{result}</pre>
        </div>

        {result.includes("✅") && (
          <div className="bg-green-900/50 border border-green-500 p-4 rounded-lg">
            <p className="text-green-300 font-semibold">Google OAuth is working!</p>
            <p className="text-sm text-green-400 mt-2">
              Your Google Cloud Console configuration is correct. 
              The NextAuth issue is likely a configuration problem.
            </p>
          </div>
        )}

        <div className="space-y-2">
          <Link href="/simple-auth">
            <Button variant="outline" className="w-full">
              Try Again
            </Button>
          </Link>
          <Link href="/login">
            <Button className="w-full">
              Back to Main Login
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}