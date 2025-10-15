"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Zap, Crown, Star, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { SUBSCRIPTION_PLANS, PlanDetails, useSubscription } from "@/components/subscription-provider"
import { PayPalPayment } from "@/components/paypal-payment"

export function PricingPage() {
  const router = useRouter()
  const { updateSubscription, subscription } = useSubscription()
  const [isProcessing, setIsProcessing] = useState<string | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<PlanDetails | null>(null)
  const [showPayment, setShowPayment] = useState(false)

  const handleSubscribe = (plan: PlanDetails) => {
    if (plan.id === "free") return

    setSelectedPlan(plan)
    setShowPayment(true)
  }

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case "basic":
        return <Zap className="h-6 w-6" />
      case "premium":
        return <Crown className="h-6 w-6" />
      case "annual":
        return <Star className="h-6 w-6" />
      default:
        return <CheckCircle className="h-6 w-6" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      {/* Header */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button 
            variant="ghost" 
            onClick={() => router.back()}
            className="text-orange-600 hover:bg-orange-100"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Unlock the full power of AI-driven strategy backtesting
          </p>
          <p className="text-gray-500">
            Current plan: <span className="font-semibold capitalize">{subscription.plan}</span>
            {subscription.expiresAt && subscription.isActive && (
              <span> • Expires {subscription.expiresAt.toLocaleDateString()}</span>
            )}
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <Card 
              key={plan.id}
              className={`relative transition-all duration-200 hover:shadow-lg ${
                plan.popular 
                  ? "border-2 border-orange-500 shadow-lg scale-105" 
                  : plan.id === subscription.plan
                  ? "border-2 border-green-500"
                  : "border border-gray-200"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-orange-500 to-amber-500 text-white px-4 py-1">
                    Most Popular
                  </Badge>
                </div>
              )}

              {plan.id === subscription.plan && subscription.isActive && (
                <div className="absolute -top-3 right-4">
                  <Badge className="bg-green-500 text-white px-3 py-1">
                    Current
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <div className={`inline-flex p-3 rounded-lg mb-3 mx-auto ${
                  plan.id === "free" ? "bg-gray-100 text-gray-600" :
                  plan.id === "basic" ? "bg-blue-100 text-blue-600" :
                  plan.id === "premium" ? "bg-purple-100 text-purple-600" :
                  "bg-yellow-100 text-yellow-600"
                }`}>
                  {getPlanIcon(plan.id)}
                </div>
                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                <div className="mt-2">
                  <span className="text-4xl font-bold text-orange-600">
                    ${plan.price}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-gray-500 text-sm">/{plan.duration}</span>
                  )}
                </div>
                <CardDescription className="text-sm text-gray-500 mt-2">
                  {plan.duration === "Forever" ? "Free forever" : `Access for ${plan.duration}`}
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-0">
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => handleSubscribe(plan)}
                  disabled={
                    isProcessing === plan.id || 
                    (plan.id === subscription.plan && subscription.isActive) ||
                    plan.id === "free"
                  }
                  className={`w-full ${
                    plan.id === "free" 
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : plan.popular
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                      : "bg-orange-600 hover:bg-orange-700"
                  }`}
                >
                  {isProcessing === plan.id ? (
                    "Processing..."
                  ) : plan.id === "free" ? (
                    "Current Plan"
                  ) : plan.id === subscription.plan && subscription.isActive ? (
                    "Current Plan"
                  ) : plan.id === "basic" ? (
                    "Start 5-Day Trial"
                  ) : (
                    `Upgrade to ${plan.name}`
                  )}
                </Button>

                {plan.id === "annual" && (
                  <p className="text-xs text-center text-green-600 mt-2 font-medium">
                    Save $18.68 compared to monthly!
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-8">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="text-left">
              <h3 className="font-semibold text-gray-800 mb-2">Can I change plans anytime?</h3>
              <p className="text-gray-600 text-sm">You can upgrade to a higher plan at any time. Downgrades are not available - your current plan remains active until expiration.</p>
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-800 mb-2">What happens when my plan expires?</h3>
              <p className="text-gray-600 text-sm">You'll be automatically moved to the free plan. Your data and strategies are preserved.</p>
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-800 mb-2">Is there a refund policy?</h3>
              <p className="text-gray-600 text-sm">All sales are final. No refunds are available once your subscription is activated.</p>
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-800 mb-2">How does the AI assistant work?</h3>
              <p className="text-gray-600 text-sm">Our AI analyzes your trading data and provides insights, strategy suggestions, and answers your questions.</p>
            </div>
          </div>
        </div>

        {/* Back to App */}
        <div className="text-center mt-12">
          <Link href="/app" className="text-orange-600 hover:underline font-medium">
            ← Back to QuantAI Lab
          </Link>
        </div>
      </div>

      {/* PayPal Payment Modal */}
      {selectedPlan && (
        <PayPalPayment
          plan={selectedPlan}
          isOpen={showPayment}
          onClose={() => {
            setShowPayment(false)
            setSelectedPlan(null)
          }}
        />
      )}
    </div>
  )
}