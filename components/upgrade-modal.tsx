"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Zap, Crown, X } from "lucide-react"
import Link from "next/link"
import { SUBSCRIPTION_PLANS, useSubscription, PlanDetails } from "@/components/subscription-provider"
import { PayPalPayment } from "@/components/paypal-payment"
import { useState } from "react"

export function UpgradeModal() {
  const { showUpgradeModal, setShowUpgradeModal } = useSubscription()
  const [selectedPlan, setSelectedPlan] = useState<PlanDetails | null>(null)
  const [showPayment, setShowPayment] = useState(false)

  const featuredPlans = SUBSCRIPTION_PLANS.filter(plan => plan.id !== "free")

  return (
    <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent text-center">
            Unlock AI-Powered Trading Insights
          </DialogTitle>
          <DialogDescription className="text-center text-gray-600 mt-2">
            Upgrade your plan to access our advanced AI assistant and strategy interpretation features
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6">
          {/* Feature Highlights */}
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-gray-800 mb-4 text-center">🤖 What you'll unlock with AI features:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-800">AI Chat Assistant</p>
                  <p className="text-sm text-gray-600">Get instant answers about your trading strategies and market analysis</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-800">Strategy Interpretation</p>
                  <p className="text-sm text-gray-600">AI-powered analysis of your backtest results and performance metrics</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-800">Smart Insights</p>
                  <p className="text-sm text-gray-600">Discover hidden patterns and optimization opportunities</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-800">Unlimited Strategies</p>
                  <p className="text-sm text-gray-600">Create and test as many strategies as you want</p>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredPlans.map((plan) => (
              <div
                key={plan.id}
                className={`relative border rounded-lg p-6 ${
                  plan.popular 
                    ? "border-2 border-orange-500 bg-orange-50" 
                    : "border-gray-200 bg-white"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-orange-500 to-amber-500 text-white px-3 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}

                <div className="text-center mb-4">
                  <div className={`inline-flex p-2 rounded-lg mb-2 ${
                    plan.id === "basic" ? "bg-blue-100 text-blue-600" :
                    plan.id === "premium" ? "bg-purple-100 text-purple-600" :
                    "bg-yellow-100 text-yellow-600"
                  }`}>
                    {plan.id === "basic" ? <Zap className="h-5 w-5" /> :
                     plan.id === "premium" ? <Crown className="h-5 w-5" /> :
                     <CheckCircle className="h-5 w-5" />}
                  </div>
                  <h3 className="font-bold text-lg">{plan.name}</h3>
                  <div className="mt-2">
                    <span className="text-3xl font-bold text-orange-600">${plan.price}</span>
                    <span className="text-gray-500 text-sm">/{plan.duration}</span>
                  </div>
                </div>

                <ul className="space-y-2 mb-6">
                  {plan.features.slice(0, 4).map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => {
                    setSelectedPlan(plan)
                    setShowPayment(true)
                  }}
                  className={`w-full ${
                    plan.popular
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                      : "bg-orange-600 hover:bg-orange-700"
                  }`}
                >
                  {plan.id === "basic" ? "Start 5-Day Trial" : `Choose ${plan.name}`}
                </Button>

                {plan.id === "annual" && (
                  <p className="text-xs text-center text-green-600 mt-2 font-medium">
                    Save 17% vs monthly!
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Bottom Actions */}
          <div className="flex justify-center gap-4 mt-8 pt-6 border-t">
            <Button 
              variant="outline" 
              onClick={() => setShowUpgradeModal(false)}
              className="min-w-[120px]"
            >
              Continue with Free
            </Button>
            <Link href="/pricing" onClick={() => setShowUpgradeModal(false)}>
              <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 min-w-[120px]">
                View All Plans
              </Button>
            </Link>
          </div>

          <p className="text-xs text-center text-gray-500 mt-4">
            No commitment • Cancel anytime • All sales final
          </p>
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
      </DialogContent>
    </Dialog>
  )
}