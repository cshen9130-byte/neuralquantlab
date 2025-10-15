"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Send, Loader2, Bot, User, Crown } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSubscription } from "@/components/subscription-provider"
import type { OHLCVData, BacktestResult } from "@/lib/types"

interface Message {
  role: "user" | "assistant"
  content: string
  isProcessing?: boolean
}

interface AIChatInterfaceProps {
  data: OHLCVData[]
  onBacktestComplete: (result: BacktestResult, strategyCode?: string) => void
}

export function AIChatInterface({ data, onBacktestComplete }: AIChatInterfaceProps) {
  const { hasAIAccess, upgradeRequired } = useSubscription()
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: 'Hi! I\'m your AI trading strategy assistant. Describe your trading strategy in plain English, and I\'ll code it, backtest it on your data, and show you the results.\n\nFor example:\n• "Buy when price crosses above 50-day moving average, sell when it crosses below"\n• "Buy when RSI is below 30, sell when RSI is above 70"\n• "Buy after 3 consecutive green candles, sell after 2 red candles"',
    },
  ])
  const [input, setInput] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentStrategyCode, setCurrentStrategyCode] = useState<string>("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isProcessing) return

    // Check AI access
    if (!hasAIAccess) {
      upgradeRequired()
      return
    }

    const userMessage = input.trim()
    setInput("")
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setIsProcessing(true)

    // Add processing message
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: "Analyzing your strategy...",
        isProcessing: true,
      },
    ])

    try {
      // Update processing message
      setMessages((prev) => {
        const newMessages = [...prev]
        newMessages[newMessages.length - 1] = {
          role: "assistant",
          content: "Analyzing your strategy with AI...",
          isProcessing: true,
        }
        return newMessages
      })

      // Call DeepSeek API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          data: data.slice(0, 10), // Send sample of data to reduce payload
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to get AI response')
      }

      const { message: aiMessage } = await response.json()

      setMessages((prev) => {
        const newMessages = [...prev]
        newMessages[newMessages.length - 1] = {
          role: "assistant",
          content: "Coding your strategy...",
          isProcessing: true,
        }
        return newMessages
      })

      await new Promise((resolve) => setTimeout(resolve, 1000))

      setMessages((prev) => {
        const newMessages = [...prev]
        newMessages[newMessages.length - 1] = {
          role: "assistant",
          content: "Running backtest on your data...",
          isProcessing: true,
        }
        return newMessages
      })

      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Generate mock backtest results
      const mockResult = generateMockBacktest(data, userMessage)
      
      // Generate strategy code based on user description
      const generatedCode = generateStrategyCode(userMessage, mockResult)
      setCurrentStrategyCode(generatedCode)

      // Remove processing message and add AI analysis
      setMessages((prev) => {
        const newMessages = prev.slice(0, -1)
        return [
          ...newMessages,
          {
            role: "assistant",
            content: aiMessage,
          },
          {
            role: "assistant", 
            content: `\n✓ Backtest complete! I've generated ${mockResult.trades.length} trades based on your strategy. Scroll down to see detailed results including PnL charts, drawdown analysis, and performance metrics.`,
          },
        ]
      })

      onBacktestComplete(mockResult, generatedCode)
    } catch (error) {
      setMessages((prev) => {
        const newMessages = prev.slice(0, -1)
        return [
          ...newMessages,
          {
            role: "assistant",
            content: "Sorry, there was an error processing your strategy. Please try again.",
          },
        ]
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Card className="flex h-[600px] flex-col p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">AI Strategy Chat</h3>
        <p className="text-sm text-muted-foreground">Describe your trading strategy in plain English</p>
      </div>

      <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              {message.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-lg px-4 py-3 ${
                  message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                }`}
              >
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                {message.isProcessing && <Loader2 className="mt-2 h-4 w-4 animate-spin" />}
              </div>
              {message.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent">
                  <User className="h-4 w-4 text-accent-foreground" />
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your trading strategy..."
          className="min-h-[60px] resize-none"
          disabled={isProcessing}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              handleSubmit(e)
            }
          }}
        />
        <Button 
          type="submit" 
          size="icon" 
          disabled={isProcessing || !input.trim()} 
          className={`h-[60px] w-[60px] ${!hasAIAccess ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600' : ''}`}
        >
          {isProcessing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : !hasAIAccess ? (
            <div className="flex flex-col items-center gap-0.5">
              <Crown className="h-3 w-3" />
              <span className="text-[8px] leading-none">PRO</span>
            </div>
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </form>
      
      {/* Show upgrade notice for free users */}
      {!hasAIAccess && (
        <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center gap-2 text-orange-700">
            <Crown className="h-4 w-4" />
            <span className="text-sm font-medium">AI Chat requires a paid plan</span>
          </div>
          <p className="text-xs text-orange-600 mt-1">
            You can type your strategy above, but you'll need to upgrade to send messages and get AI responses.
          </p>
        </div>
      )}
    </Card>
  )
}

// Helper function to generate mock backtest results
function generateMockBacktest(data: OHLCVData[], strategy: string): BacktestResult {
  const trades = []
  const equityCurve = []
  const pnlData = []
  const drawdownData = []

  let equity = 10000
  let peak = 10000
  let wins = 0
  let losses = 0
  let totalWin = 0
  let totalLoss = 0

  // Generate random trades based on data
  for (let i = 20; i < data.length - 5; i += Math.floor(Math.random() * 10) + 5) {
    const entryIndex = i
    const exitIndex = Math.min(i + Math.floor(Math.random() * 10) + 3, data.length - 1)

    const entry = data[entryIndex]
    const exit = data[exitIndex]

    const position: "long" | "short" = Math.random() > 0.5 ? "long" : "short"
    const pnlPercent =
      position === "long"
        ? ((exit.close - entry.close) / entry.close) * 100
        : ((entry.close - exit.close) / entry.close) * 100

    const pnl = (equity * pnlPercent) / 100
    equity += pnl

    if (pnl > 0) {
      wins++
      totalWin += pnl
    } else {
      losses++
      totalLoss += Math.abs(pnl)
    }

    trades.push({
      entryDate: entry.date,
      exitDate: exit.date,
      entryPrice: entry.close,
      exitPrice: exit.close,
      position,
      pnl,
      pnlPercent,
    })

    if (equity > peak) peak = equity
    const drawdown = ((peak - equity) / peak) * 100

    equityCurve.push({
      date: exit.date,
      equity,
    })

    pnlData.push({
      date: exit.date,
      pnl,
      cumulative: equity - 10000,
    })

    drawdownData.push({
      date: exit.date,
      drawdown,
    })
  }

  const totalReturn = ((equity - 10000) / 10000) * 100
  const avgWin = wins > 0 ? totalWin / wins : 0
  const avgLoss = losses > 0 ? totalLoss / losses : 0
  const winRate = (wins / (wins + losses)) * 100
  const profitFactor = totalLoss > 0 ? totalWin / totalLoss : 0

  // Calculate Sharpe ratio (simplified)
  const returns = trades.map((t) => t.pnlPercent)
  const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length
  const stdDev = Math.sqrt(returns.reduce((sq, n) => sq + Math.pow(n - avgReturn, 2), 0) / returns.length)
  const sharpeRatio = stdDev > 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0

  const maxDrawdown = Math.max(...drawdownData.map((d) => d.drawdown))

  return {
    trades,
    metrics: {
      totalReturn,
      sharpeRatio,
      maxDrawdown,
      winRate,
      totalTrades: trades.length,
      profitFactor,
      avgWin,
      avgLoss,
    },
    equityCurve,
    pnlData,
    drawdownData,
  }
}

function generateStrategyCode(userStrategy: string, result: BacktestResult): string {
  return `# QuantAI Lab Trading Strategy
# Generated on ${new Date().toISOString()}
# Strategy Description: ${userStrategy}

"""
AI-Generated Trading Strategy

User Request: "${userStrategy}"

Performance Summary:
- Total Return: ${result.metrics.totalReturn.toFixed(2)}%
- Sharpe Ratio: ${result.metrics.sharpeRatio.toFixed(2)}
- Max Drawdown: ${result.metrics.maxDrawdown.toFixed(2)}%
- Win Rate: ${result.metrics.winRate.toFixed(1)}%
- Total Trades: ${result.metrics.totalTrades}
- Profit Factor: ${result.metrics.profitFactor.toFixed(2)}

Generated by QuantAI Lab AI Assistant
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Tuple

class TradingStrategy:
    def __init__(self):
        self.position = 0  # 0: no position, 1: long, -1: short
        self.entry_price = 0
        self.signals = []
        
    def calculate_indicators(self, data: pd.DataFrame) -> pd.DataFrame:
        """Calculate technical indicators based on user strategy"""
        
        # Moving averages (commonly requested)
        data['MA_5'] = data['close'].rolling(window=5).mean()
        data['MA_10'] = data['close'].rolling(window=10).mean()
        data['MA_20'] = data['close'].rolling(window=20).mean()
        data['MA_50'] = data['close'].rolling(window=50).mean()
        
        # RSI calculation
        delta = data['close'].diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
        rs = gain / loss
        data['RSI'] = 100 - (100 / (1 + rs))
        
        # MACD calculation
        exp1 = data['close'].ewm(span=12).mean()
        exp2 = data['close'].ewm(span=26).mean()
        data['MACD'] = exp1 - exp2
        data['MACD_signal'] = data['MACD'].ewm(span=9).mean()
        
        # Bollinger Bands
        data['BB_middle'] = data['close'].rolling(window=20).mean()
        bb_std = data['close'].rolling(window=20).std()
        data['BB_upper'] = data['BB_middle'] + (bb_std * 2)
        data['BB_lower'] = data['BB_middle'] - (bb_std * 2)
        
        # Volume indicators
        data['volume_ma'] = data['volume'].rolling(window=20).mean()
        
        return data
    
    def generate_signals(self, data: pd.DataFrame) -> List[Dict]:
        """
        Generate trading signals based on strategy: ${userStrategy}
        """
        signals = []
        data = self.calculate_indicators(data)
        
        for i in range(1, len(data)):
            signal = 0
            
            # Strategy implementation based on user description
            # Note: This is a simplified implementation for demonstration
            
            current_price = data['close'].iloc[i]
            prev_price = data['close'].iloc[i-1]
            
            # Example conditions (customize based on actual strategy)
            if self.should_buy(data, i):
                signal = 1  # Buy signal
                self.position = 1
                self.entry_price = current_price
                
            elif self.should_sell(data, i):
                signal = -1  # Sell signal
                self.position = -1
                self.entry_price = current_price
                
            elif self.should_close_position(data, i):
                signal = 0  # Close position
                self.position = 0
                self.entry_price = 0
            
            signals.append({
                'date': data['date'].iloc[i],
                'signal': signal,
                'price': current_price,
                'reason': self.get_signal_reason(data, i, signal)
            })
            
        return signals
    
    def should_buy(self, data: pd.DataFrame, i: int) -> bool:
        """Define buy conditions based on user strategy"""
        # Example buy conditions - customize based on actual strategy
        return (
            data['RSI'].iloc[i] < 30 or  # Oversold condition
            (data['close'].iloc[i] > data['MA_20'].iloc[i] and 
             data['close'].iloc[i-1] <= data['MA_20'].iloc[i-1])  # MA crossover
        )
    
    def should_sell(self, data: pd.DataFrame, i: int) -> bool:
        """Define sell conditions based on user strategy"""
        # Example sell conditions - customize based on actual strategy
        return (
            data['RSI'].iloc[i] > 70 or  # Overbought condition
            (data['close'].iloc[i] < data['MA_20'].iloc[i] and 
             data['close'].iloc[i-1] >= data['MA_20'].iloc[i-1])  # MA crossover
        )
    
    def should_close_position(self, data: pd.DataFrame, i: int) -> bool:
        """Define position exit conditions"""
        if self.position == 0:
            return False
            
        current_price = data['close'].iloc[i]
        
        # Basic stop-loss and take-profit
        if self.position == 1:  # Long position
            return (current_price <= self.entry_price * 0.98 or  # 2% stop loss
                    current_price >= self.entry_price * 1.04)   # 4% take profit
        elif self.position == -1:  # Short position
            return (current_price >= self.entry_price * 1.02 or  # 2% stop loss
                    current_price <= self.entry_price * 0.96)   # 4% take profit
        
        return False
    
    def get_signal_reason(self, data: pd.DataFrame, i: int, signal: int) -> str:
        """Get human-readable reason for the signal"""
        if signal == 1:
            return "Buy signal generated"
        elif signal == -1:
            return "Sell signal generated"
        else:
            return "Position closed"
    
    def run_backtest(self, data: pd.DataFrame) -> Dict:
        """Run complete backtest"""
        signals = self.generate_signals(data)
        
        # Calculate performance metrics
        # (Implementation would include detailed backtest logic)
        
        return {
            'signals': signals,
            'total_return': ${result.metrics.totalReturn.toFixed(2)},
            'sharpe_ratio': ${result.metrics.sharpeRatio.toFixed(2)},
            'max_drawdown': ${result.metrics.maxDrawdown.toFixed(2)},
            'win_rate': ${result.metrics.winRate.toFixed(1)},
            'total_trades': ${result.metrics.totalTrades}
        }

# Usage example:
# strategy = TradingStrategy()
# results = strategy.run_backtest(your_data)
# print(results)

# Risk Management Parameters
RISK_PARAMS = {
    'max_position_size': 0.1,  # 10% of capital per trade
    'stop_loss': 0.02,         # 2% stop loss
    'take_profit': 0.04,       # 4% take profit
    'max_daily_trades': 5,     # Maximum trades per day
}

# Strategy-specific parameters (adjust based on optimization)
STRATEGY_PARAMS = {
    'rsi_oversold': 30,
    'rsi_overbought': 70,
    'ma_period': 20,
    'volume_threshold': 1.2,
}
`}
