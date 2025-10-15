"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { TrendingUp, Home, LogOut, User } from "lucide-react"
import { FileUpload } from "@/components/file-upload"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useFirebaseAuth } from "./firebase-auth-provider"
import { useSubscription } from "./subscription-provider"
import { UpgradeModal } from "./upgrade-modal"
import { CandlestickChart } from "@/components/candlestick-chart"
import { AIChatInterface } from "@/components/ai-chat-interface"
import { EmbeddedStrategies } from "@/components/embedded-strategies"
import { BacktestResults } from "@/components/backtest-results"
import { TradingChart } from "@/components/trading-chart"
import { DataAnalysis } from "@/components/data-analysis"
import type { OHLCVData, BacktestResult } from "@/lib/types"

export function QuantAILab() {
  const { user, isLoading: authLoading, signOut } = useFirebaseAuth()
  const { hasAIAccess, upgradeRequired, subscription } = useSubscription()
  const router = useRouter()
  const [uploadedData, setUploadedData] = useState<OHLCVData[] | null>(null)
  const [mode, setMode] = useState<"chat" | "embedded" | null>(null)
  const [backtestResult, setBacktestResult] = useState<BacktestResult | null>(null)
  const [strategyCode, setStrategyCode] = useState<string>("")

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [authLoading, user, router])

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  // Show login prompt if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center text-white">
          <h2 className="text-2xl mb-4">Please log in to access QuantAI Lab</h2>
          <Link href="/login">
            <Button>Go to Login</Button>
          </Link>
        </div>
      </div>
    )
  }

  const handleDataLoaded = (data: OHLCVData[]) => {
    setUploadedData(data)
    console.log("[v0] Data loaded:", data.length, "rows")
  }

  const handleBacktestComplete = (result: BacktestResult, code?: string) => {
    setBacktestResult(result)
    setStrategyCode(code || "")
    console.log("[v0] Backtest complete:", result.metrics)
    // Scroll to results
    setTimeout(() => {
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth" })
    }, 100)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <TrendingUp className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">QuantAI Lab</h1>
                <p className="text-sm text-muted-foreground">AI-Powered Trading Strategy Backtesting</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Subscription Status */}
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  subscription.plan === "free" 
                    ? "bg-gray-100 text-gray-600"
                    : subscription.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}>
                  {subscription.plan === "free" ? "Free Plan" : 
                   subscription.isActive ? `${subscription.plan.toUpperCase()} Active` : 
                   `${subscription.plan.toUpperCase()} Expired`}
                </span>
                {subscription.plan === "free" && (
                  <Link href="/pricing">
                    <Button size="sm" className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
                      Upgrade
                    </Button>
                  </Link>
                )}
              </div>

              <Link href="/">
                <Button variant="ghost" size="sm" className="flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  Home
                </Button>
              </Link>
              <Link href="/pricing">
                <Button variant="ghost" size="sm">
                  Pricing
                </Button>
              </Link>
              
              {/* User Profile */}
              <div className="flex items-center gap-3 pl-3 border-l border-border">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">
                    {user?.displayName || user?.email || 'User'}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    await signOut()
                    router.push("/")
                  }}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        {!uploadedData ? (
          <FileUpload onDataLoaded={handleDataLoaded} />
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground">Market Data Loaded</h2>
                <p className="text-sm text-muted-foreground">
                  {uploadedData.length} data points • Ready to backtest your strategies
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setUploadedData(null)
                  setMode(null)
                  setBacktestResult(null)
                }}
              >
                Upload New Data
              </Button>
            </div>

            {/* Data Analysis Section */}
            <DataAnalysis data={uploadedData} />

            {/* Chart and Strategy Selection Area */}
            <div className="grid gap-6 lg:grid-cols-2">
              <CandlestickChart data={uploadedData} />

              {!mode ? (
                <div className="space-y-4">
                  <Button
                    className="h-auto w-full justify-start p-6 text-left bg-transparent relative"
                    variant="outline"
                    onClick={() => setMode("chat")}
                  >
                    <div className="space-y-1">
                      <div className="font-semibold flex items-center gap-2">
                        Chat with AI
                        {!hasAIAccess && (
                          <span className="text-xs bg-orange-500 text-white px-2 py-0.5 rounded-full">PRO</span>
                        )}
                      </div>
                      <div className="text-sm opacity-80">
                        Describe your strategy and let AI code it for you
                      </div>
                    </div>
                  </Button>
                  <Button
                    className="h-auto w-full justify-start p-6 text-left bg-transparent"
                    variant="outline"
                    onClick={() => setMode("embedded")}
                  >
                    <div className="space-y-1">
                      <div className="font-semibold">Embedded Strategies</div>
                      <div className="text-sm opacity-80">Quick-test from our pre-built strategy library</div>
                    </div>
                  </Button>
                </div>
              ) : mode === "chat" ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setMode(null)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ← Go Back
                    </Button>
                    <div>
                      <h3 className="font-semibold text-foreground">Chat with AI</h3>
                      <p className="text-xs text-muted-foreground">Describe your strategy</p>
                    </div>
                  </div>
                  <AIChatInterface data={uploadedData} onBacktestComplete={handleBacktestComplete} />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setMode(null)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ← Go Back
                    </Button>
                    <div>
                      <h3 className="font-semibold text-foreground">Embedded Strategies</h3>
                      <p className="text-xs text-muted-foreground">Pre-built strategy library</p>
                    </div>
                  </div>
                  <EmbeddedStrategies data={uploadedData} onBacktestComplete={handleBacktestComplete} />
                </div>
              )}
            </div>

            {/* Backtest Results */}
            {backtestResult && (
              <div id="results" className="mt-12 scroll-mt-8">
                <BacktestResults result={backtestResult} data={uploadedData} strategyCode={strategyCode} />
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Upgrade Modal */}
      <UpgradeModal />
    </div>
  )
}
