"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useFirebaseAuth } from "./firebase-auth-provider"

export type SubscriptionPlan = "free" | "basic" | "premium" | "annual"

export interface PlanDetails {
  id: SubscriptionPlan
  name: string
  price: number
  duration: string
  features: string[]
  popular?: boolean
}

export const SUBSCRIPTION_PLANS: PlanDetails[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    duration: "Forever",
    features: [
      "Upload CSV data",
      "View candlestick charts", 
      "Basic backtesting",
      "Limited to 3 strategies per month"
    ]
  },
  {
    id: "basic",
    name: "Basic",
    price: 1.88,
    duration: "5 days",
    features: [
      "Everything in Free",
      "AI Chat Assistant",
      "AI Strategy Interpretation",
      "Unlimited strategies",
      "Advanced analytics"
    ]
  },
  {
    id: "premium", 
    name: "Premium",
    price: 8.88,
    duration: "1 month",
    popular: true,
    features: [
      "Everything in Basic",
      "Priority AI responses",
      "Advanced AI insights",
      "Custom strategy templates",
      "Email support"
    ]
  },
  {
    id: "annual",
    name: "Annual",
    price: 88.88,
    duration: "1 year",
    features: [
      "Everything in Premium",
      "Best value - Save 17%",
      "Advanced portfolio analysis", 
      "Priority customer support",
      "Early access to new features"
    ]
  }
]

interface UserSubscription {
  plan: SubscriptionPlan
  expiresAt: Date | null
  isActive: boolean
}

interface SubscriptionContextType {
  subscription: UserSubscription
  hasAIAccess: boolean
  upgradeRequired: () => void
  setShowUpgradeModal: (show: boolean) => void
  showUpgradeModal: boolean
  updateSubscription: (plan: SubscriptionPlan, expiresAt?: Date) => void
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined)

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { user } = useFirebaseAuth()
  const [subscription, setSubscription] = useState<UserSubscription>({
    plan: "free",
    expiresAt: null,
    isActive: false
  })
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  // Check if subscription is still active
  useEffect(() => {
    if (subscription.plan === "free") {
      setSubscription(prev => ({ ...prev, isActive: false }))
    } else if (subscription.expiresAt) {
      const isActive = new Date() < subscription.expiresAt
      setSubscription(prev => ({ ...prev, isActive }))
    }
  }, [subscription.plan, subscription.expiresAt])

  // Load user subscription from localStorage (in real app, this would be from your backend)
  useEffect(() => {
    if (user) {
      const savedSubscription = localStorage.getItem(`subscription_${user.uid}`)
      if (savedSubscription) {
        const parsed = JSON.parse(savedSubscription)
        if (parsed.expiresAt) {
          parsed.expiresAt = new Date(parsed.expiresAt)
        }
        setSubscription(parsed)
      }
    }
  }, [user])

  // Save subscription to localStorage
  const updateSubscription = (plan: SubscriptionPlan, expiresAt?: Date) => {
    const newSubscription: UserSubscription = {
      plan,
      expiresAt: expiresAt || null,
      isActive: plan !== "free" && expiresAt ? new Date() < expiresAt : false
    }
    
    setSubscription(newSubscription)
    
    if (user) {
      localStorage.setItem(`subscription_${user.uid}`, JSON.stringify(newSubscription))
    }
  }

  // Check if user has AI access
  const hasAIAccess = subscription.plan !== "free" && subscription.isActive

  // Function to trigger upgrade modal
  const upgradeRequired = () => {
    setShowUpgradeModal(true)
  }

  const value = {
    subscription,
    hasAIAccess,
    upgradeRequired,
    setShowUpgradeModal,
    showUpgradeModal,
    updateSubscription
  }

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  )
}

export function useSubscription() {
  const context = useContext(SubscriptionContext)
  if (context === undefined) {
    throw new Error("useSubscription must be used within a SubscriptionProvider")
  }
  return context
}