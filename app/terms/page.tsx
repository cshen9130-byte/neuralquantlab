import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, TrendingUp } from "lucide-react"

export default function TermsOfUse() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-orange-200 bg-gradient-to-r from-orange-500 to-amber-500">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
              <TrendingUp className="h-5 w-5 text-orange-600" />
            </div>
            <span className="text-xl font-bold text-white">QuantAI Lab</span>
          </Link>
          
          <Link href="/">
            <Button variant="ghost" className="text-white border-white/30 hover:bg-white/20">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms of Use</h1>
            <p className="text-lg text-gray-600">Last updated: October 14, 2025</p>
          </div>

          <Card className="p-8 space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Acceptance of Terms</h2>
              <p className="text-gray-700 leading-relaxed">
                By accessing and using QuantAI Lab ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. 
                If you do not agree to abide by the above, please do not use this service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Description of Service</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                QuantAI Lab is an AI-powered trading strategy backtesting platform that allows users to:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>Upload historical market data for analysis</li>
                <li>Create and test trading strategies using artificial intelligence</li>
                <li>Perform backtesting on historical data</li>
                <li>Access AI-powered trading insights and recommendations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Subscription Plans</h2>
              <div className="bg-orange-50 border-l-4 border-orange-500 p-4 mb-4">
                <p className="text-orange-800 font-semibold">Important: All subscriptions are non-refundable</p>
              </div>
              <p className="text-gray-700 leading-relaxed mb-4">
                We offer the following subscription plans:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li><strong>Free Plan:</strong> Limited access without AI features</li>
                <li><strong>Basic Plan:</strong> $1.88 USD for 5 days - Full AI access</li>
                <li><strong>Premium Plan:</strong> $8.88 USD for 30 days - Full AI access</li>
                <li><strong>Annual Plan:</strong> $88.88 USD for 365 days - Full AI access</li>
              </ul>
              <p className="text-gray-700 leading-relaxed mt-4">
                <strong>No Refund Policy:</strong> All payments are final and non-refundable. Subscriptions cannot be downgraded, only upgraded.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. User Responsibilities</h2>
              <p className="text-gray-700 leading-relaxed mb-4">You agree to:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>Provide accurate and complete registration information</li>
                <li>Maintain the security of your account credentials</li>
                <li>Use the service only for lawful purposes</li>
                <li>Not attempt to reverse engineer or hack the platform</li>
                <li>Not share your account with others</li>
                <li>Upload only data that you own or have permission to use</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Investment Disclaimer</h2>
              <div className="bg-red-50 border-l-4 border-red-500 p-4">
                <p className="text-red-800 font-semibold mb-2">IMPORTANT INVESTMENT WARNING</p>
                <p className="text-red-700 leading-relaxed">
                  QuantAI Lab is a backtesting and analysis tool only. All strategies, recommendations, and AI-generated insights are for educational 
                  and research purposes only. Past performance does not guarantee future results. Trading involves substantial risk of loss and is not 
                  suitable for all investors. You should carefully consider your investment objectives, level of experience, and risk appetite before 
                  making any investment decisions. Consult with a qualified financial advisor before implementing any trading strategy.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Intellectual Property</h2>
              <p className="text-gray-700 leading-relaxed">
                The Service and its original content, features, and functionality are and will remain the exclusive property of QuantAI Lab. 
                The service is protected by copyright, trademark, and other laws. Users retain ownership of their uploaded data but grant us 
                a license to process and analyze it for the purpose of providing our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Limitation of Liability</h2>
              <p className="text-gray-700 leading-relaxed">
                QuantAI Lab shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including without 
                limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your use of the service. 
                Our total liability shall not exceed the amount you paid for the service in the 12 months preceding the claim.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Data Security</h2>
              <p className="text-gray-700 leading-relaxed">
                We implement appropriate security measures to protect your data. However, no method of transmission over the internet or 
                electronic storage is 100% secure. While we strive to protect your information, we cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Termination</h2>
              <p className="text-gray-700 leading-relaxed">
                We may terminate or suspend your account and access to the service immediately, without prior notice, if you breach these 
                Terms of Use. Upon termination, your right to use the service will cease immediately.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Changes to Terms</h2>
              <p className="text-gray-700 leading-relaxed">
                We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting. 
                Your continued use of the service constitutes acceptance of the modified terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Governing Law</h2>
              <p className="text-gray-700 leading-relaxed">
                These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which QuantAI Lab operates, 
                without regard to conflict of law provisions.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Contact Information</h2>
              <p className="text-gray-700 leading-relaxed">
                If you have any questions about these Terms of Use, please contact us through our support channels available on the platform.
              </p>
            </section>
          </Card>

          <div className="text-center mt-8">
            <Link href="/">
              <Button className="bg-orange-600 hover:bg-orange-700">
                Return to QuantAI Lab
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}