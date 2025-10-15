"use client"

import { useState } from "react"
import { useUnifiedAuth } from "./unified-auth-provider"
import { useRegion } from "./region-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { TrendingUp, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle, Globe } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { RegionSelector } from "./region-selector"
import { ChinaLoginForm } from "./china-login-form"

export function UnifiedLoginPage() {
  const router = useRouter()
  const { region, isLoading: regionLoading } = useRegion()
  const { 
    user, 
    isLoading: authLoading, 
    signInWithGoogle, 
    signInWithEmail, 
    resetPassword, 
    authProvider 
  } = useUnifiedAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [error, setError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState("")
  const [showRegionSelector, setShowRegionSelector] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  })

  // Redirect if already logged in
  useEffect(() => {
    if (user && !authLoading) {
      router.push("/dashboard")
    }
  }, [user, authLoading, router])

  // Show loading while detecting region
  if (regionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-center space-x-2">
              <Globe className="h-4 w-4 animate-pulse" />
              <span>检测网络环境...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show region selector if user wants to change
  if (showRegionSelector) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
        <div className="w-full max-w-md space-y-4">
          <RegionSelector />
          <Button 
            variant="outline" 
            onClick={() => setShowRegionSelector(false)}
            className="w-full"
          >
            返回登录
          </Button>
        </div>
      </div>
    )
  }

  // Use China-specific login form for Chinese users
  if (region === 'china') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
        <div className="w-full max-w-md space-y-4">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <TrendingUp className="h-8 w-8 text-orange-500" />
              <h1 className="text-2xl font-bold text-white">QuantAI Lab</h1>
            </div>
          </div>
          
          <ChinaLoginForm />
          
          <div className="text-center space-y-2">
            <p className="text-sm text-gray-400">
              还没有账户？{" "}
              <Link href="/signup" className="text-orange-400 hover:text-orange-300">
                立即注册
              </Link>
            </p>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowRegionSelector(true)}
              className="text-xs text-gray-500 hover:text-gray-400"
            >
              切换登录地区
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Global login form (Firebase + Google)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccessMessage("")

    try {
      await signInWithEmail(formData.email, formData.password)
    } catch (error) {
      setError(error instanceof Error ? error.message : "Login failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    if (!signInWithGoogle) return
    
    setIsGoogleLoading(true)
    setError("")

    try {
      await signInWithGoogle()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Google sign-in failed")
    } finally {
      setIsGoogleLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    if (!resetEmail) {
      setError("Please enter your email address")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      await resetPassword(resetEmail)
      setSuccessMessage("Password reset email sent! Check your inbox.")
      setShowForgotPassword(false)
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to send reset email")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <TrendingUp className="h-8 w-8 text-orange-500" />
            <h1 className="text-2xl font-bold text-white">QuantAI Lab</h1>
          </div>
          <p className="text-gray-400">Sign in to your account</p>
        </div>

        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center text-white">Welcome back</CardTitle>
            <CardDescription className="text-center text-gray-400">
              Enter your credentials to access your trading dashboard
            </CardDescription>
          </CardHeader>
          
          {!showForgotPassword ? (
            <CardContent className="space-y-4">
              <Alert className="border-blue-500/20 bg-blue-500/10">
                <AlertCircle className="h-4 w-4 text-blue-400" />
                <AlertDescription className="text-blue-200">
                  🌍 Global authentication system with Google Sign-In support
                </AlertDescription>
              </Alert>

              <Button
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading}
                variant="outline"
                className="w-full border-slate-600 bg-slate-700/50 text-white hover:bg-slate-600"
              >
                {isGoogleLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                ) : (
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                )}
                Continue with Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="w-full bg-slate-600" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-slate-800 px-2 text-gray-400">Or continue with</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="pl-10 border-slate-600 bg-slate-700/50 text-white placeholder-gray-400 focus:border-orange-500"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-white">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="pl-10 pr-10 border-slate-600 bg-slate-700/50 text-white placeholder-gray-400 focus:border-orange-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-orange-400 hover:text-orange-300 p-0 h-auto"
                  >
                    Forgot password?
                  </Button>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {successMessage && (
                  <Alert className="border-green-500/20 bg-green-500/10">
                    <CheckCircle className="h-4 w-4 text-green-400" />
                    <AlertDescription className="text-green-200">{successMessage}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                >
                  {isLoading && <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />}
                  Sign In
                </Button>
              </form>
            </CardContent>
          ) : (
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email" className="text-white">Email</Label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="Enter your email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="border-slate-600 bg-slate-700/50 text-white placeholder-gray-400"
                  required
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex space-x-2">
                <Button
                  onClick={handleForgotPassword}
                  disabled={isLoading}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
                >
                  {isLoading && <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />}
                  Send Reset Email
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowForgotPassword(false)
                    setError("")
                    setResetEmail("")
                  }}
                  className="flex-1 border-slate-600 text-white hover:bg-slate-700"
                >
                  Back to Login
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        <div className="text-center space-y-2">
          <p className="text-sm text-gray-400">
            Don't have an account?{" "}
            <Link href="/signup" className="text-orange-400 hover:text-orange-300">
              Sign up
            </Link>
          </p>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setShowRegionSelector(true)}
            className="text-xs text-gray-500 hover:text-gray-400"
          >
            Switch region / 切换地区
          </Button>
        </div>
      </div>
    </div>
  )
}