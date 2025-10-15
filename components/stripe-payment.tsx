"use client"

import { useState } from "react"
import { loadStripe } from "@stripe/stripe-js"
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from "@stripe/react-stripe-js"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CheckCircle, AlertCircle, Loader2, CreditCard } from "lucide-react"
import { PlanDetails, useSubscription } from "@/components/subscription-provider"
import { useRouter } from "next/navigation"

interface StripePaymentProps {
  plan: PlanDetails
  isOpen: boolean
  onClose: () => void
}

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

// Card element options
const cardElementOptions = {
  style: {
    base: {
      fontSize: '16px',
      color: '#424770',
      '::placeholder': {
        color: '#aab7c4',
      },
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    },
    invalid: {
      color: '#9e2146',
    },
  },
}

function CheckoutForm({ plan, onSuccess, onError }: { 
  plan: PlanDetails, 
  onSuccess: () => void, 
  onError: (message: string) => void 
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const { updateSubscription } = useSubscription()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setIsProcessing(true)

    const cardElement = elements.getElement(CardElement)

    if (!cardElement) {
      onError("Card element not found")
      setIsProcessing(false)
      return
    }

    try {
      // Create payment intent on backend
      const response = await fetch('/api/stripe/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId: plan.id,
          planPrice: plan.price,
        }),
      })

      const { clientSecret, error: backendError } = await response.json()

      if (backendError) {
        onError(backendError)
        setIsProcessing(false)
        return
      }

      // Confirm payment
      const { error } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: 'QuantAI Lab Customer',
          },
        },
      })

      if (error) {
        onError(error.message || "Payment failed")
        setIsProcessing(false)
        return
      }
      
      // Calculate expiration date based on plan
      let expiresAt: Date
      const now = new Date()
      
      switch (plan.id) {
        case "basic":
          expiresAt = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000) // 5 days
          break
        case "premium":
          expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days
          break
        case "annual":
          expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000) // 365 days
          break
        default:
          expiresAt = now
      }
      
      // Update subscription
      updateSubscription(plan.id, expiresAt)
      
      onSuccess()
      
    } catch (err) {
      onError("Payment processing failed. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Order Summary */}
      <div className="bg-gray-50 rounded-lg p-4 space-y-2">
        <div className="flex justify-between">
          <span className="font-medium">{plan.name} Plan</span>
          <span className="font-bold">${plan.price}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Duration</span>
          <span>{plan.duration}</span>
        </div>
        <div className="border-t pt-2 flex justify-between font-bold">
          <span>Total</span>
          <span>${plan.price} USD</span>
        </div>
      </div>

      {/* Card Input */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-gray-700">
          Payment Information
        </label>
        <div className="p-4 border border-gray-300 rounded-lg bg-white">
          <CardElement options={cardElementOptions} />
        </div>
      </div>

      {/* Payment Button */}
      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Processing...
          </>
        ) : (
          <>
            <CreditCard className="w-4 h-4 mr-2" />
            Pay ${plan.price}
          </>
        )}
      </Button>

      <p className="text-xs text-center text-gray-500">
        Secure payment powered by Stripe • All sales final
      </p>
    </form>
  )
}

export function StripePayment({ plan, isOpen, onClose }: StripePaymentProps) {
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "success" | "error" | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const router = useRouter()

  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

  const handleSuccess = () => {
    setPaymentStatus("success")
    
    // Redirect after success
    setTimeout(() => {
      onClose()
      router.push("/app?upgraded=true")
    }, 2000)
  }

  const handleError = (message: string) => {
    setPaymentStatus("error")
    setErrorMessage(message)
  }

  const resetPayment = () => {
    setPaymentStatus(null)
    setErrorMessage("")
  }

  if (!publishableKey || publishableKey === "pk_test_your_stripe_publishable_key_here") {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-blue-500" />
              Stripe Setup Required
            </DialogTitle>
            <DialogDescription>
              Stripe integration needs to be configured. Please add your Stripe keys to the environment variables.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">Setup Instructions:</h4>
              <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                <li>Go to <a href="https://dashboard.stripe.com/" target="_blank" rel="noopener noreferrer" className="underline">Stripe Dashboard</a></li>
                <li>Get your API keys from Developers → API Keys</li>
                <li>Copy your Publishable key (pk_test_...)</li>
                <li>Add it to your .env.local file as NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</li>
                <li>Copy your Secret key (sk_test_...)</li>
                <li>Add it to your .env.local file as STRIPE_SECRET_KEY</li>
              </ol>
            </div>
            <Button onClick={onClose} className="w-full">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-500" />
            Complete Your Purchase
          </DialogTitle>
          <DialogDescription>
            Subscribe to {plan.name} plan for enhanced AI features
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {paymentStatus === "success" && (
            <div className="text-center space-y-4 py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <div>
                <h3 className="font-semibold text-green-700">Payment Successful!</h3>
                <p className="text-sm text-gray-600">Welcome to {plan.name} plan. Redirecting you now...</p>
              </div>
            </div>
          )}

          {paymentStatus === "error" && (
            <div className="text-center space-y-4 py-8">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
              <div>
                <h3 className="font-semibold text-red-700">Payment Failed</h3>
                <p className="text-sm text-gray-600">{errorMessage}</p>
              </div>
              <Button onClick={resetPayment} variant="outline">
                Try Again
              </Button>
            </div>
          )}

          {paymentStatus === "pending" && (
            <div className="text-center space-y-4 py-8">
              <Loader2 className="w-16 h-16 animate-spin text-blue-500 mx-auto" />
              <div>
                <h3 className="font-semibold">Processing Payment...</h3>
                <p className="text-sm text-gray-600">Please wait while we process your payment.</p>
              </div>
            </div>
          )}

          {!paymentStatus && (
            <Elements stripe={stripePromise}>
              <CheckoutForm
                plan={plan}
                onSuccess={handleSuccess}
                onError={handleError}
              />
            </Elements>
          )}

          {!paymentStatus && (
            <div className="text-center">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}