"use client"

import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { PlanDetails, useSubscription } from "@/components/subscription-provider"
import { useRouter } from "next/navigation"

interface PayPalPaymentProps {
  plan: PlanDetails
  isOpen: boolean
  onClose: () => void
}

export function PayPalPayment({ plan, isOpen, onClose }: PayPalPaymentProps) {
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "success" | "error" | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const { updateSubscription } = useSubscription()
  const router = useRouter()

  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID

  if (!clientId || clientId === "your-paypal-client-id-here") {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              PayPal Setup Required
            </DialogTitle>
            <DialogDescription>
              PayPal integration needs to be configured. Please add your PayPal Client ID to the environment variables.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <h4 className="font-semibold text-orange-800 mb-2">Setup Instructions:</h4>
              <ol className="text-sm text-orange-700 space-y-1 list-decimal list-inside">
                <li>Go to <a href="https://developer.paypal.com/" target="_blank" rel="noopener noreferrer" className="underline">PayPal Developer Dashboard</a></li>
                <li>Create a new app or use existing one</li>
                <li>Copy your Client ID</li>
                <li>Add it to your .env.local file as NEXT_PUBLIC_PAYPAL_CLIENT_ID</li>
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

  const createOrder = (data: any, actions: any) => {
    return actions.order.create({
      purchase_units: [
        {
          amount: {
            value: plan.price.toFixed(2),
            currency_code: "USD"
          },
          description: `QuantAI Lab ${plan.name} Plan - ${plan.duration}`
        }
      ]
    })
  }

  const onApprove = async (data: any, actions: any) => {
    setPaymentStatus("pending")
    
    try {
      const details = await actions.order.capture()
      
      if (details.status === "COMPLETED") {
        // Calculate expiration date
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
        
        setPaymentStatus("success")
        
        // Redirect after success
        setTimeout(() => {
          onClose()
          router.push("/app?upgraded=true")
        }, 2000)
        
      } else {
        throw new Error("Payment was not completed")
      }
    } catch (error) {
      console.error("PayPal payment error:", error)
      setPaymentStatus("error")
      setErrorMessage("Payment processing failed. Please try again.")
    }
  }

  const onError = (err: any) => {
    console.error("PayPal error:", err)
    setPaymentStatus("error")
    setErrorMessage("An error occurred during payment. Please try again.")
  }

  const onCancel = (data: any) => {
    console.log("PayPal payment cancelled:", data)
    setPaymentStatus(null)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Your Purchase</DialogTitle>
          <DialogDescription>
            You're upgrading to the {plan.name} plan for ${plan.price} ({plan.duration})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {paymentStatus === "success" ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-green-800">Payment Successful!</h3>
                <p className="text-sm text-green-600">
                  Your {plan.name} subscription is now active. Redirecting to app...
                </p>
              </div>
            </div>
          ) : paymentStatus === "error" ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-red-800">Payment Failed</h3>
                <p className="text-sm text-red-600">{errorMessage}</p>
              </div>
              <Button onClick={() => setPaymentStatus(null)} variant="outline">
                Try Again
              </Button>
            </div>
          ) : paymentStatus === "pending" ? (
            <div className="text-center space-y-4">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-orange-500" />
              <div>
                <h3 className="font-semibold">Processing Payment...</h3>
                <p className="text-sm text-gray-600">Please wait while we confirm your payment.</p>
              </div>
            </div>
          ) : (
            <>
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

              {/* PayPal Buttons */}
              <PayPalScriptProvider 
                options={{ 
                  clientId: clientId,
                  currency: "USD"
                }}
              >
                <PayPalButtons
                  style={{
                    layout: "vertical",
                    color: "gold",
                    shape: "rect",
                    label: "paypal"
                  }}
                  createOrder={createOrder}
                  onApprove={onApprove}
                  onError={onError}
                  onCancel={onCancel}
                />
              </PayPalScriptProvider>

              <div className="text-center">
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
              </div>

              <p className="text-xs text-center text-gray-500">
                Secure payment powered by PayPal • All sales final
              </p>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}