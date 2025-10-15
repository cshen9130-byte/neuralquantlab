import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { message, data } = await request.json()

    // DeepSeek API configuration
    const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY
    const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions'

    if (!DEEPSEEK_API_KEY || DEEPSEEK_API_KEY === 'your_deepseek_api_key_here') {
      // Return a fallback response when API key is not configured
      return NextResponse.json({
        message: `I've analyzed your trading strategy: "${message}"

**Strategy Analysis:**
Based on your description, this appears to be a momentum/trend-following strategy. Here's how I would implement it:

**Key Components:**
1. Entry conditions based on your criteria
2. Exit conditions for profit/loss management  
3. Position sizing and risk management
4. Performance tracking

**Implementation Approach:**
\`\`\`python
# Strategy pseudocode
def analyze_strategy():
    # Parse entry signals
    # Calculate position sizes
    # Track performance metrics
    # Generate trade signals
    pass
\`\`\`

**Recommendations:**
- Consider adding stop-loss conditions
- Implement proper position sizing
- Monitor drawdown periods
- Test across different market conditions

*Note: DeepSeek API key not configured. This is a demo response. Add your API key to .env.local for real AI analysis.*`,
        success: true
      })
    }

    // Create system prompt for trading strategy analysis
    const systemPrompt = `You are a quantitative trading expert. Your task is to:
1. Analyze the user's trading strategy description
2. Generate Python code that implements their strategy
3. Explain how the strategy would work on the provided data
4. Provide realistic performance estimates

The user has uploaded market data with the following structure:
- Date, Open, High, Low, Close, Volume (OHLCV format)
- Data points: ${data?.length || 'N/A'}

Generate a response that includes:
1. Strategy interpretation and key logic
2. Python pseudocode for the strategy
3. Expected entry/exit conditions
4. Risk considerations

Keep your response focused and actionable. Don't actually execute code - just provide the analysis and implementation approach.`

    // Call DeepSeek API
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `Please analyze this trading strategy: "${message}"`
          }
        ],
        max_tokens: 1000,
        temperature: 0.3,
        stream: false
      }),
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error('DeepSeek API error:', errorData)
      return NextResponse.json(
        { error: 'Failed to get response from AI' },
        { status: response.status }
      )
    }

    const aiResponse = await response.json()
    const assistantMessage = aiResponse.choices?.[0]?.message?.content

    if (!assistantMessage) {
      return NextResponse.json(
        { error: 'Invalid response from AI' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: assistantMessage,
      success: true
    })

  } catch (error) {
    console.error('Error in chat API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}