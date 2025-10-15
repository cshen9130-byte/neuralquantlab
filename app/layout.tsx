import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Suspense } from "react"
import { FirebaseAuthProvider } from "@/components/firebase-auth-provider"
import { SubscriptionProvider } from "@/components/subscription-provider"

export const metadata: Metadata = {
  title: "QuantAI Lab - AI-Powered Trading Strategy Backtesting Platform",
  description: "Create your trading strategies with AI. Upload market data and backtest trading strategies with artificial intelligence.",
  generator: "v0.app",
  keywords: ["trading", "AI", "backtesting", "strategies", "quantitative", "finance", "algorithmic trading"],
  authors: [{ name: "QuantAI Lab" }],
  creator: "QuantAI Lab",
  publisher: "QuantAI Lab",
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-16x16.svg', sizes: '16x16', type: 'image/svg+xml' }
    ],
    apple: [
      { url: '/apple-touch-icon.svg', sizes: '180x180', type: 'image/svg+xml' }
    ]
  },
  manifest: '/site.webmanifest',
  themeColor: '#F97316',
  openGraph: {
    title: 'QuantAI Lab - AI-Powered Trading Strategy Backtesting Platform',
    description: 'Create your trading strategies with AI. Upload market data and backtest trading strategies with artificial intelligence.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'QuantAI Lab - AI-Powered Trading Strategy Backtesting Platform',
    description: 'Create your trading strategies with AI. Upload market data and backtest trading strategies with artificial intelligence.',
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <FirebaseAuthProvider>
          <SubscriptionProvider>
            <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
          </SubscriptionProvider>
        </FirebaseAuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
