# Stripe Integration Setup

## 1. Create Stripe Account

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Sign up for a new account or log in
3. Complete account verification (required for live payments)
4. Provide business information when prompted

## 2. Get Your API Keys

### **Test Mode (Development)**
1. In Stripe Dashboard, go to **Developers** → **API Keys**
2. Make sure you're in **Test mode** (toggle at top)
3. Copy your keys:
   - **Publishable key**: `pk_test_...` (safe for frontend)
   - **Secret key**: `sk_test_...` (keep secure, backend only)

### **Live Mode (Production)**
1. Switch to **Live mode** in the dashboard
2. Complete account activation requirements
3. Get your live keys:
   - **Publishable key**: `pk_live_...` 
   - **Secret key**: `sk_live_...`

## 3. Update Environment Variables

Replace the placeholders in `.env.local`:

```bash
# For testing (Test Mode)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_actual_publishable_key_here
STRIPE_SECRET_KEY=sk_test_your_actual_secret_key_here

# For production (Live Mode)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_actual_publishable_key_here
STRIPE_SECRET_KEY=sk_live_your_actual_secret_key_here
```

## 4. Test Credit Cards (Test Mode Only)

Stripe provides test card numbers for different scenarios:

### **Successful Payments:**
- **Visa**: `4242424242424242`
- **Visa (debit)**: `4000056655665556`
- **Mastercard**: `5555555555554444`
- **American Express**: `378282246310005`

### **Failed Payments (for testing):**
- **Declined**: `4000000000000002`
- **Insufficient funds**: `4000000000009995`
- **Expired card**: `4000000000000069`

### **Card Details:**
- **Expiry**: Any future date (e.g., 12/34)
- **CVC**: Any 3-4 digits (e.g., 123)
- **ZIP**: Any valid ZIP code (e.g., 12345)

## 5. Webhook Setup (Optional)

For production, you may want to set up webhooks to handle payment events:

1. In Stripe Dashboard, go to **Developers** → **Webhooks**
2. Click **+ Add endpoint**
3. Add endpoint URL: `https://your-domain.com/api/stripe/webhook`
4. Select events to listen for:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

## 6. Testing the Integration

### Current Implementation:
- ✅ **One-time payments** for subscriptions
- ✅ **Multiple plan support** ($1.88, $8.88, $88.88)
- ✅ **Secure card element** with validation
- ✅ **Success/error handling**
- ✅ **Automatic subscription activation**
- ✅ **PCI compliant** (Stripe handles card data)

### Test Flow:
1. Go to `/pricing` page
2. Click "Choose Plan" on any paid plan
3. Stripe modal opens with payment form
4. Enter test card details (see section 4)
5. Complete payment 
6. Subscription automatically activates
7. Redirect to `/app` with AI features unlocked

## 7. Production Checklist

- [ ] Switch to Live Stripe keys
- [ ] Test with real credit card
- [ ] Set up webhook endpoints
- [ ] Configure proper error logging
- [ ] Set up customer support for payment issues
- [ ] Enable fraud detection (automatic with Stripe)

## 8. Security Features

### **Built-in Security:**
- ✅ **PCI DSS Level 1** compliance
- ✅ **Card data never touches your server**
- ✅ **Advanced fraud detection**
- ✅ **3D Secure authentication**
- ✅ **Machine learning fraud prevention**

### **Data Handling:**
- Publishable key is safe to expose (frontend)
- Secret key must never be exposed (backend only)
- Card data is tokenized by Stripe
- All transactions encrypted in transit and at rest

## 9. Stripe vs PayPal Comparison

| Feature | Stripe | PayPal |
|---------|--------|---------|
| **Processing Fee** | 2.9% + $0.30 | 2.9% + $0.30 |
| **Setup** | Developer-friendly | More complex |
| **User Experience** | Seamless, no redirect | PayPal popup/redirect |
| **Card Support** | All major cards | All major cards + PayPal balance |
| **International** | 135+ countries | 200+ countries |
| **Fraud Protection** | Advanced ML-based | Good |
| **Customization** | Highly customizable | Limited |

## 10. Account Requirements

### **Individual Account:**
✅ **Perfect for getting started**
✅ **No monthly fees**
✅ **Same processing rates**
✅ **Easy setup with SSN**

### **Business Account:**
✅ **Better for scaling**
✅ **More advanced features**
✅ **Team access management**
✅ **Detailed reporting**

### **For QuantAI Lab:**
- **Start with Individual**: Perfect for testing and early customers
- **Upgrade later**: Switch to Business when you reach higher volumes
- **Same API**: No code changes needed when upgrading

## 11. Common Issues & Solutions

### **"Invalid API key" Error:**
- Check if you're using the correct key for your mode (test/live)
- Ensure the key isn't truncated or has extra spaces
- Verify the key starts with `pk_` (publishable) or `sk_` (secret)

### **"Card declined" in Test Mode:**
- Use test card numbers from section 4
- Don't use real card numbers in test mode
- Check if you're using a card that simulates decline

### **Webhook Not Receiving Events:**
- Verify the endpoint URL is correct
- Check if your server is accessible from the internet
- Test webhook endpoint with Stripe CLI

The integration is production-ready and more secure than PayPal for most use cases!