# PayPal Integration Setup

## 1. Create PayPal Developer Account

1. Go to [PayPal Developer Dashboard](https://developer.paypal.com/)
2. Log in with your PayPal account
3. Click "Create App" or go to "My Apps & Credentials"

## 2. Create New App

2. **Choose App Type**: "Default Application"
3. **App Name**: "QuantAI Lab" (or your preferred name)
4. **Merchant**: Select your account (personal or business both work)
5. **Features**: Check "Accept Payments"
6. **Products**: Select "Checkout"

## 3. Get Your Credentials

After creating the app, you'll see:

### **Sandbox (Testing)**
- **Client ID**: `sb_xxxxxxxxxxxx` (starts with sb_)
- **Client Secret**: Keep this secure

### **Live (Production)**
- **Client ID**: `Axxxxxxxxxxxx` (real transactions)
- **Client Secret**: Keep this secure

## 4. Update Environment Variables

Replace the placeholder in `.env.local`:

```bash
# For testing (Sandbox)
NEXT_PUBLIC_PAYPAL_CLIENT_ID=sb_your_sandbox_client_id_here

# For production (Live)
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_live_client_id_here
```

## 5. PayPal Sandbox Testing

### Test Credit Cards (Sandbox Only):
- **Visa**: 4032035594784064
- **Mastercard**: 5555555555554444
- **Amex**: 378282246310005
- **Expiry**: Any future date
- **CVV**: Any 3-4 digits

### Test PayPal Account:
- **Email**: sb-buyer@example.com
- **Password**: Available in your sandbox accounts

## 6. Webhook Setup (Optional)

For production, you may want to set up webhooks:

1. In PayPal Developer Dashboard
2. Go to "Webhooks"
3. Add webhook URL: `https://your-domain.com/api/paypal/webhook`
4. Select events: `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`

## 7. Testing the Integration

### Current Implementation:
- ✅ **One-time payments** for subscriptions
- ✅ **Multiple plan support** ($1.88, $8.88, $88.88)
- ✅ **Success/error handling**
- ✅ **Automatic subscription activation**
- ✅ **Secure client-side integration**

### Test Flow:
1. Go to `/pricing` page
2. Click "Choose Plan" on any paid plan
3. PayPal modal opens with order summary
4. Complete payment with test credentials
5. Subscription automatically activates
6. Redirect to `/app` with AI features unlocked

## 8. Production Checklist

- [ ] Switch to Live PayPal Client ID
- [ ] Test with real PayPal account
- [ ] Set up webhook endpoints (if needed)
- [ ] Configure proper error logging
- [ ] Set up customer support for payment issues

## 9. Security Notes

- Client ID is safe to expose (public)
- Never expose Client Secret in frontend
- PayPal handles all sensitive payment data
- Transactions are processed securely by PayPal

## 10. Account Requirements (Personal vs Business)

### **Personal Account (Yes, you can use this!):**
✅ **Can receive payments** for goods and services
✅ **No monthly fees** for basic usage
✅ **Easy to set up** with just email verification
✅ **Works with PayPal Developer API**

**Limitations:**
- **Receiving limits**: Usually $10,000 per month until account verification
- **Withdrawal limits**: May have daily/monthly limits
- **Currency**: Limited to your country's supported currencies
- **Business name**: Shows your personal name to customers

### **Business Account (Recommended for scaling):**
✅ **Higher limits** for receiving/sending money
✅ **Business name** shown to customers
✅ **Advanced features** like invoicing, reporting
✅ **Multiple users** can access the account
✅ **Better customer trust** with business verification

### **For QuantAI Lab:**
- **Start with Personal**: Perfect for initial testing and early customers
- **Upgrade later**: Switch to Business when you reach $1000+/month
- **Same API**: No code changes needed when upgrading account type

### **Account Setup:**
1. **Use your existing PayPal personal account**
2. **Verify your email and add bank account/card**
3. **Create developer app** (works with personal accounts)
4. **Start receiving payments immediately**

The integration works perfectly with personal PayPal accounts!