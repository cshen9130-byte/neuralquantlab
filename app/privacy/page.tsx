import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, TrendingUp, Shield, Lock, Eye, Database } from "lucide-react"

export default function PrivacyPolicy() {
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
            <div className="flex justify-center mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
                <Shield className="h-8 w-8 text-orange-600" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
            <p className="text-lg text-gray-600">Last updated: October 14, 2025</p>
            <p className="text-sm text-gray-500 mt-2">We take your privacy seriously and are committed to protecting your personal information.</p>
          </div>

          <Card className="p-8 space-y-8">
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Eye className="h-6 w-6 text-orange-600" />
                <h2 className="text-2xl font-bold text-gray-900">1. Information We Collect</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Personal Information</h3>
                  <p className="text-gray-700 leading-relaxed mb-2">When you create an account, we collect:</p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Email address (for account creation and communication)</li>
                    <li>Display name (optional, for personalization)</li>
                    <li>Authentication data (Firebase Auth handles this securely)</li>
                    <li>Subscription status and payment information (processed by PayPal)</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Trading Data</h3>
                  <p className="text-gray-700 leading-relaxed mb-2">When you use our service, we process:</p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Uploaded CSV files containing market data (OHLC, volume)</li>
                    <li>Generated trading strategies and backtest results</li>
                    <li>AI chat conversations and strategy requests</li>
                    <li>Usage patterns and feature interactions</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Technical Information</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>IP address and location data</li>
                    <li>Browser type and version</li>
                    <li>Device information and operating system</li>
                    <li>Usage analytics (via Vercel Analytics)</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <Database className="h-6 w-6 text-orange-600" />
                <h2 className="text-2xl font-bold text-gray-900">2. How We Use Your Information</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Service Provision</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Process and analyze your trading data</li>
                    <li>Generate AI-powered trading strategies</li>
                    <li>Perform backtesting calculations</li>
                    <li>Provide personalized recommendations</li>
                    <li>Maintain your account and subscription status</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Communication</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Send important account updates</li>
                    <li>Notify you about subscription changes</li>
                    <li>Provide customer support</li>
                    <li>Send security alerts when necessary</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Improvement and Analytics</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Analyze usage patterns to improve our service</li>
                    <li>Identify and fix technical issues</li>
                    <li>Develop new features based on user needs</li>
                    <li>Ensure platform security and prevent abuse</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <Lock className="h-6 w-6 text-orange-600" />
                <h2 className="text-2xl font-bold text-gray-900">3. Data Security</h2>
              </div>
              
              <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-4">
                <p className="text-green-800 font-semibold mb-2">Security Measures</p>
                <p className="text-green-700">
                  We implement industry-standard security practices to protect your data.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Technical Safeguards</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li><strong>Firebase Authentication:</strong> Secure user authentication and session management</li>
                    <li><strong>HTTPS Encryption:</strong> All data transmission is encrypted in transit</li>
                    <li><strong>Secure Storage:</strong> Data stored with enterprise-grade security</li>
                    <li><strong>Access Controls:</strong> Strict access permissions and user isolation</li>
                    <li><strong>Regular Updates:</strong> Security patches and vulnerability monitoring</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Data Processing</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Trading data is processed only for your specific requests</li>
                    <li>AI models do not store or learn from your individual data</li>
                    <li>Temporary processing data is automatically deleted</li>
                    <li>Backups are encrypted and securely stored</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Data Sharing and Disclosure</h2>
              
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
                <p className="text-blue-800 font-semibold">We do not sell your personal data to third parties.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Third-Party Services</h3>
                  <p className="text-gray-700 mb-2">We use the following trusted third-party services:</p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li><strong>Firebase (Google):</strong> Authentication and user management</li>
                    <li><strong>PayPal:</strong> Payment processing (they handle payment data directly)</li>
                    <li><strong>Vercel:</strong> Hosting and analytics (anonymized usage data)</li>
                    <li><strong>AI Services:</strong> Anonymous processing for strategy generation</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Legal Requirements</h3>
                  <p className="text-gray-700">
                    We may disclose information if required by law, court order, or to protect our rights, 
                    property, or safety, or that of our users or others.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Your Rights and Choices</h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Account Control</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li><strong>Access:</strong> View your account information and data</li>
                    <li><strong>Update:</strong> Modify your profile and preferences</li>
                    <li><strong>Delete:</strong> Request account deletion (data will be permanently removed)</li>
                    <li><strong>Export:</strong> Request a copy of your data</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Communication Preferences</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Opt out of marketing communications (account notifications will continue)</li>
                    <li>Manage subscription-related notifications</li>
                    <li>Control security alert preferences</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Data Retention</h2>
              <div className="space-y-3 text-gray-700">
                <p><strong>Account Data:</strong> Retained while your account is active and for 30 days after deletion</p>
                <p><strong>Trading Data:</strong> Stored for the duration of your subscription plus 90 days</p>
                <p><strong>Payment Information:</strong> Handled by PayPal, we only store subscription status</p>
                <p><strong>Analytics Data:</strong> Anonymized data may be retained for service improvement</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Cookies and Tracking</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                We use minimal cookies and tracking technologies:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li><strong>Essential Cookies:</strong> Required for authentication and security</li>
                <li><strong>Analytics:</strong> Vercel Analytics for usage insights (anonymized)</li>
                <li><strong>Preferences:</strong> Local storage for user interface settings</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. International Data Transfers</h2>
              <p className="text-gray-700 leading-relaxed">
                Your data may be processed in countries other than your own. We ensure appropriate safeguards 
                are in place and that third-party services comply with applicable data protection laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Changes to This Policy</h2>
              <p className="text-gray-700 leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of any material changes 
                by posting the new policy on this page and updating the "Last updated" date. 
                Your continued use of the service constitutes acceptance of the updated policy.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Contact Us</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                If you have any questions about this Privacy Policy or our data practices, please contact us:
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700"><strong>Email:</strong> Available through our support system</p>
                <p className="text-gray-700"><strong>Response Time:</strong> We aim to respond within 48 hours</p>
                <p className="text-gray-700"><strong>Data Protection Requests:</strong> Processed within 30 days</p>
              </div>
            </section>
          </Card>

          <div className="text-center mt-8">
            <div className="flex justify-center gap-4">
              <Link href="/terms">
                <Button variant="outline" className="border-orange-600 text-orange-600 hover:bg-orange-50">
                  View Terms of Use
                </Button>
              </Link>
              <Link href="/">
                <Button className="bg-orange-600 hover:bg-orange-700">
                  Return to QuantAI Lab
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}