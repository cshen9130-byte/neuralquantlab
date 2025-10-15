"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"

export default function GoogleCallback() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState("Processing...")

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get("code")
      const state = searchParams.get("state")
      const error = searchParams.get("error")
      const storedState = localStorage.getItem("oauth_state")

      if (error) {
        setStatus(`❌ Error: ${error}`)
        return
      }

      if (!code) {
        setStatus("❌ No authorization code received")
        return
      }

      if (state !== storedState) {
        setStatus("❌ State mismatch - possible CSRF attack")
        return
      }

      try {
        setStatus("🔄 Exchanging code for user info...")

        // Exchange code for access token
        const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID!,
            client_secret: process.env.GOOGLE_CLIENT_SECRET!,
            code: code,
            grant_type: "authorization_code",
            redirect_uri: process.env.NEXTAUTH_URL + "/auth/google/callback",
          }),
        })

        const tokenData = await tokenResponse.json()

        if (!tokenResponse.ok) {
          throw new Error(tokenData.error_description || "Token exchange failed")
        }

        // Get user info
        const userResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
          },
        })

        const userData = await userResponse.json()

        if (!userResponse.ok) {
          throw new Error("Failed to get user info")
        }

        // Store user data
        const user = {
          id: userData.id,
          email: userData.email,
          name: userData.name,
          image: userData.picture,
        }

        localStorage.setItem("auth_user", JSON.stringify(user))
        localStorage.removeItem("oauth_state")

        setStatus("✅ Login successful! Redirecting...")
        
        // Redirect to app
        setTimeout(() => {
          router.push("/app")
        }, 1000)

      } catch (error) {
        console.error("OAuth callback error:", error)
        setStatus(`❌ Login failed: ${error instanceof Error ? error.message : "Unknown error"}`)
      }
    }

    handleCallback()
  }, [searchParams, router])

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-2xl font-bold">Completing Login</h1>
        
        <div className="bg-gray-800 p-4 rounded-lg">
          {status.includes("🔄") && (
            <div className="animate-spin h-8 w-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
          )}
          <p className="text-sm">{status}</p>
        </div>

        {status.includes("❌") && (
          <div className="space-y-2">
            <button
              onClick={() => router.push("/login")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
            >
              Back to Login
            </button>
          </div>
        )}
      </div>
    </div>
  )
}