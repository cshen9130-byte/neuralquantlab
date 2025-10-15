"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, TrendingUp, Brain, BarChart3, Zap, ArrowRight, CheckCircle, Star, LogOut, User } from "lucide-react"
import Link from "next/link"
import { useFirebaseAuth } from "@/components/firebase-auth-provider"

export function HomePage() {
  const { user, isLoading, signOut } = useFirebaseAuth()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="relative z-50 border-b border-orange-200 bg-gradient-to-r from-orange-500 to-amber-500">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">QuantAI Lab</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-white/90 hover:text-white transition-colors">Features</a>
            <Link href="/pricing" className="text-sm text-white/90 hover:text-white transition-colors">Pricing</Link>
          </nav>

          <div className="flex items-center gap-3">
            {!isLoading && (
              <>
                {user ? (
                  // Logged in user - show user info and logout
                  <>
                    <div className="hidden sm:flex items-center gap-2 text-white/90">
                      <User className="h-4 w-4" />
                      <span className="text-sm">{user.displayName || user.email}</span>
                    </div>
                    <Link href="/app">
                      <Button className="bg-white text-orange-600 hover:bg-white/90">
                        Go to App
                      </Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      className="text-white border-white/30 hover:bg-white/20"
                      onClick={handleSignOut}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Log Out
                    </Button>
                  </>
                ) : (
                  // Not logged in - show login and get started
                  <>
                    <Link href="/login">
                      <Button variant="ghost" className="text-white border-white/30 hover:bg-white/20">
                        Log In
                      </Button>
                    </Link>
                    <Link href="/app">
                      <Button className="bg-white text-orange-600 hover:bg-white/90">
                        Get Started
                      </Button>
                    </Link>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section - Orange Block */}
      <section className="relative overflow-hidden py-20 lg:py-32 bg-gradient-to-br from-orange-500 to-amber-500">
        <div className="container mx-auto px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20 items-center">
            
            {/* Left Content */}
            <div className="text-center lg:text-left">
              <Badge className="mb-6 bg-white/20 text-white border-white/30">
                🚀 AI-Powered Trading strategy backtesting Platform
              </Badge>
              
              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Create Your 
                <span className="bg-gradient-to-r from-yellow-300 to-yellow-100 bg-clip-text text-transparent">
                  {" "}Trading Strategies
                </span>
                {" "}with AI
              </h1>
              
              <p className="mt-6 text-lg leading-8 text-white/90 max-w-2xl">
                Upload your trading data, chat with our AI to generate custom strategies, 
                or use pre-built algorithms. Backtest with precision, analyze with intelligence, 
                and trade with confidence.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link href="/app">
                  <Button size="lg" className="bg-white text-orange-600 hover:bg-white/90 px-8">
                    Start creating Now
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white/30 text-white hover:bg-white/10"
                  onClick={() => {
                    document.getElementById('features')?.scrollIntoView({ 
                      behavior: 'smooth' 
                    })
                  }}
                >
                  <Play className="mr-2 h-4 w-4" />
                  Main Feature
                </Button>
              </div>

              {/* Social Proof */}
              <div className="mt-12 flex items-center justify-center lg:justify-start gap-6">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <span className="text-sm text-white/80">5.0 from 1000+ users</span>
                </div>
                <div className="text-sm text-white/80">
                  Trusted by <span className="font-semibold text-white">10,000+</span> traders
                </div>
              </div>
            </div>

            {/* Right Content - Video Area */}
            <div className="relative">
              <div className="relative rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-8">
                <div className="aspect-video rounded-xl overflow-hidden border border-white/20">
                  {/* Auto-playing looping video */}
                  <video 
                    className="w-full h-full object-cover rounded-xl"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                  >
                    <source src="/video.mp4" type="video/mp4" />
                    <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                      <div className="text-center">
                        <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-orange-500/20 flex items-center justify-center">
                          <Play className="h-8 w-8 text-orange-400 ml-1" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">
                          AI Trading in Action
                        </h3>
                        <p className="text-sm text-gray-400 max-w-sm">
                          Your browser doesn't support video playback
                        </p>
                      </div>
                    </div>
                  </video>
                </div>
                
                {/* Floating elements */}
                <div className="absolute -top-4 -right-4 rounded-lg bg-emerald-500 p-3 shadow-xl">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <div className="absolute -bottom-4 -left-4 rounded-lg bg-blue-500 p-3 shadow-xl">
                  <Brain className="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* Stats Section - White Block */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Trusted by Traders Worldwide
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Join thousands of successful traders using our platform
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-4 text-center">
            <div>
              <div className="text-4xl font-bold text-orange-600 mb-2">10K+</div>
              <div className="text-gray-600">Active Traders</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-orange-600 mb-2">$50M+</div>
              <div className="text-gray-600">Assets Managed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-orange-600 mb-2">99.9%</div>
              <div className="text-gray-600">Uptime</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-orange-600 mb-2">24/7</div>
              <div className="text-gray-600">Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Orange Block */}
      <section id="features" className="py-20 bg-gradient-to-br from-orange-500 to-amber-500">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">
              Everything You Need to Trade Smarter
            </h2>
            <p className="text-white/80 max-w-2xl mx-auto">
              Powerful tools and AI-driven insights to transform your trading experience
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <Card className="bg-white/10 border-white/20 p-6 hover:bg-white/20 transition-colors backdrop-blur-sm">
              <div className="mb-4 h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center">
                <Brain className="h-6 w-6 text-yellow-300" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">AI Strategy Generation</h3>
              <p className="text-white/70">
                Chat with our AI to generate custom trading strategies tailored to your data and risk preferences.
              </p>
            </Card>

            {/* Feature 2 */}
            <Card className="bg-white/10 border-white/20 p-6 hover:bg-white/20 transition-colors backdrop-blur-sm">
              <div className="mb-4 h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-green-300" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Advanced Analytics</h3>
              <p className="text-white/70">
                Deep statistical analysis with correlation studies, volatility clustering, and risk metrics.
              </p>
            </Card>

            {/* Feature 3 */}
            <Card className="bg-white/10 border-white/20 p-6 hover:bg-white/20 transition-colors backdrop-blur-sm">
              <div className="mb-4 h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-blue-300" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Interactive Charts</h3>
              <p className="text-white/70">
                Professional candlestick charts with zoom, pan controls, and trade visualization.
              </p>
            </Card>

            {/* Feature 4 */}
            <Card className="bg-white/10 border-white/20 p-6 hover:bg-white/20 transition-colors backdrop-blur-sm">
              <div className="mb-4 h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center">
                <Zap className="h-6 w-6 text-purple-300" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Instant Backtesting</h3>
              <p className="text-white/70">
                Test your strategies with comprehensive metrics, equity curves, and performance analysis.
              </p>
            </Card>

            {/* Feature 5 */}
            <Card className="bg-white/10 border-white/20 p-6 hover:bg-white/20 transition-colors backdrop-blur-sm">
              <div className="mb-4 h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-orange-300" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Pre-built Strategies</h3>
              <p className="text-white/70">
                Access proven strategies like SMA crossovers, RSI, MACD, and more with one click.
              </p>
            </Card>

            {/* Feature 6 */}
            <Card className="bg-white/10 border-white/20 p-6 hover:bg-white/20 transition-colors backdrop-blur-sm">
              <div className="mb-4 h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center">
                <ArrowRight className="h-6 w-6 text-red-300" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Export & Reports</h3>
              <p className="text-white/70">
                Download detailed PDF reports and strategy code for implementation in live trading.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Revolutionize Your Trading?
          </h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of traders who are already using QuantAI Lab to create, 
            test, and optimize their trading strategies with artificial intelligence.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/app">
              <Button size="lg" className="bg-orange-500 hover:bg-orange-600 px-8">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-orange-300 text-orange-600 hover:bg-orange-50">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-orange-200 bg-gradient-to-r from-orange-700 to-amber-700 py-12">
        <div className="container mx-auto px-6">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">QuantAI Lab</span>
              </div>
              <p className="text-gray-400 text-sm">
                AI-powered trading strategies and backtesting platform for modern traders.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-white mb-3">Product</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <button 
                    onClick={() => {
                      document.getElementById('features')?.scrollIntoView({ 
                        behavior: 'smooth' 
                      })
                    }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Features
                  </button>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white transition-colors">
                    Pricing
                  </Link>
                </li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-white mb-3">Resources</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Tutorials</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-white mb-3">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Terms of Use
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-white/10 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 QuantAI Lab. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}