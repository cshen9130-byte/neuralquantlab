"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Activity, Zap, BarChart3, Target } from "lucide-react"
import type { OHLCVData, BacktestResult } from "@/lib/types"

interface Strategy {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  category: string
}

const strategies: Strategy[] = [
  {
    id: "consecutive-candles",
    name: "N Consecutive Candles",
    description: "Buy after N consecutive green candles, sell after N consecutive red candles",
    icon: <TrendingUp className="h-5 w-5" />,
    category: "Trend",
  },
  {
    id: "ma-crossover",
    name: "MA Crossover",
    description: "Buy when fast MA crosses above slow MA, sell when it crosses below",
    icon: <Activity className="h-5 w-5" />,
    category: "Trend",
  },
  {
    id: "rsi-threshold",
    name: "RSI Threshold",
    description: "Buy when RSI < 30 (oversold), sell when RSI > 70 (overbought)",
    icon: <BarChart3 className="h-5 w-5" />,
    category: "Momentum",
  },
  {
    id: "momentum-threshold",
    name: "Momentum Threshold",
    description: "Buy when momentum exceeds threshold, sell when it falls below",
    icon: <Zap className="h-5 w-5" />,
    category: "Momentum",
  },
  {
    id: "breakout",
    name: "Breakout Strategy",
    description: "Buy when price breaks above resistance, sell when it breaks below support",
    icon: <Target className="h-5 w-5" />,
    category: "Breakout",
  },
  {
    id: "mean-reversion",
    name: "Mean Reversion",
    description: "Buy when price is below moving average, sell when above",
    icon: <TrendingDown className="h-5 w-5" />,
    category: "Mean Reversion",
  },
]

interface EmbeddedStrategiesProps {
  data: OHLCVData[]
  onBacktestComplete: (result: BacktestResult, strategyCode?: string) => void
}

export function EmbeddedStrategies({ data, onBacktestComplete }: EmbeddedStrategiesProps) {
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null)
  const [isRunning, setIsRunning] = useState(false)

  const runStrategy = async (strategyId: string) => {
    setSelectedStrategy(strategyId)
    setIsRunning(true)

    // Simulate strategy execution
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Generate backtest results based on strategy
    const result = executeStrategy(strategyId, data)
    const strategyCode = generateEmbeddedStrategyCode(strategyId, result)
    onBacktestComplete(result, strategyCode)

    setIsRunning(false)
  }

  return (
    <Card className="p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Embedded Strategies</h3>
        <p className="text-sm text-muted-foreground">Quick-test from our pre-built strategy library</p>
      </div>

      <div className="space-y-3">
        {strategies.map((strategy) => (
          <button
            key={strategy.id}
            onClick={() => runStrategy(strategy.id)}
            disabled={isRunning}
            className="w-full rounded-lg border border-border bg-card p-4 text-left transition-all hover:border-primary hover:bg-accent/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {strategy.icon}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-foreground">{strategy.name}</h4>
                  <Badge variant="secondary" className="text-xs">
                    {strategy.category}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{strategy.description}</p>
              </div>
              {isRunning && selectedStrategy === strategy.id && (
                <div className="flex items-center gap-2 text-sm text-primary">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  Running...
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </Card>
  )
}

// Strategy execution functions
function executeStrategy(strategyId: string, data: OHLCVData[]): BacktestResult {
  switch (strategyId) {
    case "consecutive-candles":
      return executeConsecutiveCandles(data)
    case "ma-crossover":
      return executeMACrossover(data)
    case "rsi-threshold":
      return executeRSI(data)
    case "momentum-threshold":
      return executeMomentum(data)
    case "breakout":
      return executeBreakout(data)
    case "mean-reversion":
      return executeMeanReversion(data)
    default:
      return executeConsecutiveCandles(data)
  }
}

function executeConsecutiveCandles(data: OHLCVData[]): BacktestResult {
  const trades = []
  const N = 3 // Number of consecutive candles
  let position: "long" | "short" | null = null
  let entryPrice = 0
  let entryDate = ""

  for (let i = N; i < data.length; i++) {
    // Check for N consecutive green candles
    let consecutiveGreen = true
    let consecutiveRed = true

    for (let j = 0; j < N; j++) {
      const candle = data[i - j]
      if (candle.close <= candle.open) consecutiveGreen = false
      if (candle.close >= candle.open) consecutiveRed = false
    }

    // Entry logic
    if (consecutiveGreen && !position) {
      position = "long"
      entryPrice = data[i].close
      entryDate = data[i].date
    } else if (consecutiveRed && !position) {
      position = "short"
      entryPrice = data[i].close
      entryDate = data[i].date
    }

    // Exit logic
    if (position === "long" && consecutiveRed) {
      const exitPrice = data[i].close
      const pnlPercent = ((exitPrice - entryPrice) / entryPrice) * 100
      trades.push({
        entryDate,
        exitDate: data[i].date,
        entryPrice,
        exitPrice,
        position,
        pnl: 10000 * (pnlPercent / 100),
        pnlPercent,
      })
      position = null
    } else if (position === "short" && consecutiveGreen) {
      const exitPrice = data[i].close
      const pnlPercent = ((entryPrice - exitPrice) / entryPrice) * 100
      trades.push({
        entryDate,
        exitDate: data[i].date,
        entryPrice,
        exitPrice,
        position,
        pnl: 10000 * (pnlPercent / 100),
        pnlPercent,
      })
      position = null
    }
  }

  return calculateMetrics(trades, data)
}

function executeMACrossover(data: OHLCVData[]): BacktestResult {
  const fastPeriod = 10
  const slowPeriod = 30
  const trades = []
  let position: "long" | null = null
  let entryPrice = 0
  let entryDate = ""

  for (let i = slowPeriod; i < data.length; i++) {
    const fastMA = calculateMA(data, i, fastPeriod)
    const slowMA = calculateMA(data, i, slowPeriod)
    const prevFastMA = calculateMA(data, i - 1, fastPeriod)
    const prevSlowMA = calculateMA(data, i - 1, slowPeriod)

    // Bullish crossover
    if (prevFastMA <= prevSlowMA && fastMA > slowMA && !position) {
      position = "long"
      entryPrice = data[i].close
      entryDate = data[i].date
    }
    // Bearish crossover
    else if (prevFastMA >= prevSlowMA && fastMA < slowMA && position) {
      const exitPrice = data[i].close
      const pnlPercent = ((exitPrice - entryPrice) / entryPrice) * 100
      trades.push({
        entryDate,
        exitDate: data[i].date,
        entryPrice,
        exitPrice,
        position,
        pnl: 10000 * (pnlPercent / 100),
        pnlPercent,
      })
      position = null
    }
  }

  return calculateMetrics(trades, data)
}

function executeRSI(data: OHLCVData[]): BacktestResult {
  const period = 14
  const trades = []
  let position: "long" | null = null
  let entryPrice = 0
  let entryDate = ""

  for (let i = period + 1; i < data.length; i++) {
    const rsi = calculateRSI(data, i, period)

    // Buy when oversold
    if (rsi < 30 && !position) {
      position = "long"
      entryPrice = data[i].close
      entryDate = data[i].date
    }
    // Sell when overbought
    else if (rsi > 70 && position) {
      const exitPrice = data[i].close
      const pnlPercent = ((exitPrice - entryPrice) / entryPrice) * 100
      trades.push({
        entryDate,
        exitDate: data[i].date,
        entryPrice,
        exitPrice,
        position,
        pnl: 10000 * (pnlPercent / 100),
        pnlPercent,
      })
      position = null
    }
  }

  return calculateMetrics(trades, data)
}

function executeMomentum(data: OHLCVData[]): BacktestResult {
  const period = 10
  const threshold = 2 // 2% momentum threshold
  const trades = []
  let position: "long" | null = null
  let entryPrice = 0
  let entryDate = ""

  for (let i = period; i < data.length; i++) {
    const momentum = ((data[i].close - data[i - period].close) / data[i - period].close) * 100

    if (momentum > threshold && !position) {
      position = "long"
      entryPrice = data[i].close
      entryDate = data[i].date
    } else if (momentum < -threshold && position) {
      const exitPrice = data[i].close
      const pnlPercent = ((exitPrice - entryPrice) / entryPrice) * 100
      trades.push({
        entryDate,
        exitDate: data[i].date,
        entryPrice,
        exitPrice,
        position,
        pnl: 10000 * (pnlPercent / 100),
        pnlPercent,
      })
      position = null
    }
  }

  return calculateMetrics(trades, data)
}

function executeBreakout(data: OHLCVData[]): BacktestResult {
  const lookback = 20
  const trades = []
  let position: "long" | null = null
  let entryPrice = 0
  let entryDate = ""

  for (let i = lookback; i < data.length; i++) {
    const resistance = Math.max(...data.slice(i - lookback, i).map((d) => d.high))
    const support = Math.min(...data.slice(i - lookback, i).map((d) => d.low))

    if (data[i].close > resistance && !position) {
      position = "long"
      entryPrice = data[i].close
      entryDate = data[i].date
    } else if (data[i].close < support && position) {
      const exitPrice = data[i].close
      const pnlPercent = ((exitPrice - entryPrice) / entryPrice) * 100
      trades.push({
        entryDate,
        exitDate: data[i].date,
        entryPrice,
        exitPrice,
        position,
        pnl: 10000 * (pnlPercent / 100),
        pnlPercent,
      })
      position = null
    }
  }

  return calculateMetrics(trades, data)
}

function executeMeanReversion(data: OHLCVData[]): BacktestResult {
  const period = 20
  const stdDevMultiplier = 2
  const trades = []
  let position: "long" | null = null
  let entryPrice = 0
  let entryDate = ""

  for (let i = period; i < data.length; i++) {
    const ma = calculateMA(data, i, period)
    const stdDev = calculateStdDev(data, i, period, ma)
    const lowerBand = ma - stdDevMultiplier * stdDev
    const upperBand = ma + stdDevMultiplier * stdDev

    if (data[i].close < lowerBand && !position) {
      position = "long"
      entryPrice = data[i].close
      entryDate = data[i].date
    } else if (data[i].close > ma && position) {
      const exitPrice = data[i].close
      const pnlPercent = ((exitPrice - entryPrice) / entryPrice) * 100
      trades.push({
        entryDate,
        exitDate: data[i].date,
        entryPrice,
        exitPrice,
        position,
        pnl: 10000 * (pnlPercent / 100),
        pnlPercent,
      })
      position = null
    }
  }

  return calculateMetrics(trades, data)
}

// Helper functions
function calculateMA(data: OHLCVData[], index: number, period: number): number {
  const sum = data.slice(Math.max(0, index - period + 1), index + 1).reduce((acc, d) => acc + d.close, 0)
  return sum / period
}

function calculateRSI(data: OHLCVData[], index: number, period: number): number {
  let gains = 0
  let losses = 0

  for (let i = index - period + 1; i <= index; i++) {
    const change = data[i].close - data[i - 1].close
    if (change > 0) gains += change
    else losses += Math.abs(change)
  }

  const avgGain = gains / period
  const avgLoss = losses / period

  if (avgLoss === 0) return 100
  const rs = avgGain / avgLoss
  return 100 - 100 / (1 + rs)
}

function calculateStdDev(data: OHLCVData[], index: number, period: number, mean: number): number {
  const variance =
    data.slice(Math.max(0, index - period + 1), index + 1).reduce((acc, d) => acc + Math.pow(d.close - mean, 2), 0) /
    period
  return Math.sqrt(variance)
}

function calculateMetrics(trades: any[], data: OHLCVData[]): BacktestResult {
  const equityCurve: Array<{ date: string; equity: number }> = []
  const pnlData: Array<{ date: string; pnl: number; cumulative: number }> = []
  const drawdownData: Array<{ date: string; drawdown: number }> = []

  let equity = 10000
  let peak = 10000
  let wins = 0
  let losses = 0
  let totalWin = 0
  let totalLoss = 0

  trades.forEach((trade) => {
    equity += trade.pnl

    if (trade.pnl > 0) {
      wins++
      totalWin += trade.pnl
    } else {
      losses++
      totalLoss += Math.abs(trade.pnl)
    }

    if (equity > peak) peak = equity
    const drawdown = ((peak - equity) / peak) * 100

    equityCurve.push({
      date: trade.exitDate,
      equity,
    })

    pnlData.push({
      date: trade.exitDate,
      pnl: trade.pnl,
      cumulative: equity - 10000,
    })

    drawdownData.push({
      date: trade.exitDate,
      drawdown,
    })
  })

  const totalReturn = ((equity - 10000) / 10000) * 100
  const avgWin = wins > 0 ? totalWin / wins : 0
  const avgLoss = losses > 0 ? totalLoss / losses : 0
  const winRate = trades.length > 0 ? (wins / trades.length) * 100 : 0
  const profitFactor = totalLoss > 0 ? totalWin / totalLoss : 0

  const returns = trades.map((t) => t.pnlPercent)
  const avgReturn = returns.length > 0 ? returns.reduce((a, b) => a + b, 0) / returns.length : 0
  const stdDev =
    returns.length > 0 ? Math.sqrt(returns.reduce((sq, n) => sq + Math.pow(n - avgReturn, 2), 0) / returns.length) : 0
  const sharpeRatio = stdDev > 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0

  const maxDrawdown = drawdownData.length > 0 ? Math.max(...drawdownData.map((d) => d.drawdown)) : 0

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

function generateEmbeddedStrategyCode(strategyId: string, result: BacktestResult): string {
  const strategy = strategies.find(s => s.id === strategyId)
  const strategyName = strategy?.name || "Unknown Strategy"
  const strategyDescription = strategy?.description || "Embedded trading strategy"

  return `# QuantAI Lab Embedded Strategy: ${strategyName}
# Generated on ${new Date().toISOString()}

"""
${strategyDescription}

Performance Summary:
- Total Return: ${result.metrics.totalReturn.toFixed(2)}%
- Sharpe Ratio: ${result.metrics.sharpeRatio.toFixed(2)}
- Max Drawdown: ${result.metrics.maxDrawdown.toFixed(2)}%
- Win Rate: ${result.metrics.winRate.toFixed(1)}%
- Total Trades: ${result.metrics.totalTrades}
- Profit Factor: ${result.metrics.profitFactor.toFixed(2)}

Strategy ID: ${strategyId}
Generated by QuantAI Lab Embedded Strategies
"""

import pandas as pd
import numpy as np
from typing import Dict, List

class ${strategyName.replace(/\s+/g, '')}Strategy:
    def __init__(self):
        self.name = "${strategyName}"
        self.description = "${strategyDescription}"
        
    def calculate_signals(self, data: pd.DataFrame) -> pd.DataFrame:
        """
        ${strategyDescription}
        """
        signals = pd.DataFrame()
        signals['date'] = data['date']
        signals['signal'] = 0
        
        ${getStrategyImplementation(strategyId)}
        
        return signals
    
    def backtest(self, data: pd.DataFrame) -> Dict:
        """Run backtest with this strategy"""
        signals = self.calculate_signals(data)
        
        # Backtest implementation would go here
        # This is a simplified version for demonstration
        
        return {
            'total_return': ${result.metrics.totalReturn.toFixed(2)},
            'sharpe_ratio': ${result.metrics.sharpeRatio.toFixed(2)},
            'max_drawdown': ${result.metrics.maxDrawdown.toFixed(2)},
            'win_rate': ${result.metrics.winRate.toFixed(1)},
            'total_trades': ${result.metrics.totalTrades},
            'profit_factor': ${result.metrics.profitFactor.toFixed(2)}
        }

# Strategy parameters
PARAMS = ${getStrategyParams(strategyId)}

# Usage:
# strategy = ${strategyName.replace(/\s+/g, '')}Strategy()
# results = strategy.backtest(your_data)
`
}

function getStrategyImplementation(strategyId: string): string {
  switch (strategyId) {
    case 'consecutive-candles':
      return `        # N Consecutive Candles Strategy
        consecutive_green = 0
        consecutive_red = 0
        n = 3  # Number of consecutive candles
        
        for i in range(1, len(data)):
            if data['close'].iloc[i] > data['open'].iloc[i]:  # Green candle
                consecutive_green += 1
                consecutive_red = 0
            else:  # Red candle
                consecutive_red += 1
                consecutive_green = 0
                
            if consecutive_green >= n:
                signals.loc[i, 'signal'] = 1  # Buy signal
            elif consecutive_red >= n:
                signals.loc[i, 'signal'] = -1  # Sell signal`

    case 'ma-crossover':
      return `        # Moving Average Crossover Strategy
        data['MA_fast'] = data['close'].rolling(window=10).mean()
        data['MA_slow'] = data['close'].rolling(window=30).mean()
        
        for i in range(1, len(data)):
            if (data['MA_fast'].iloc[i] > data['MA_slow'].iloc[i] and 
                data['MA_fast'].iloc[i-1] <= data['MA_slow'].iloc[i-1]):
                signals.loc[i, 'signal'] = 1  # Buy signal
            elif (data['MA_fast'].iloc[i] < data['MA_slow'].iloc[i] and 
                  data['MA_fast'].iloc[i-1] >= data['MA_slow'].iloc[i-1]):
                signals.loc[i, 'signal'] = -1  # Sell signal`

    case 'rsi-oversold':
      return `        # RSI Oversold/Overbought Strategy
        delta = data['close'].diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
        rs = gain / loss
        data['RSI'] = 100 - (100 / (1 + rs))
        
        for i in range(14, len(data)):
            if data['RSI'].iloc[i] < 30:  # Oversold
                signals.loc[i, 'signal'] = 1  # Buy signal
            elif data['RSI'].iloc[i] > 70:  # Overbought
                signals.loc[i, 'signal'] = -1  # Sell signal`

    default:
      return `        # Generic strategy implementation
        # Add your custom logic here
        pass`
  }
}

function getStrategyParams(strategyId: string): string {
  switch (strategyId) {
    case 'consecutive-candles':
      return `{
    'n_candles': 3,
    'stop_loss': 0.02,
    'take_profit': 0.04
}`
    case 'ma-crossover':
      return `{
    'fast_period': 10,
    'slow_period': 30,
    'stop_loss': 0.02,
    'take_profit': 0.04
}`
    case 'rsi-oversold':
      return `{
    'rsi_period': 14,
    'oversold_level': 30,
    'overbought_level': 70,
    'stop_loss': 0.02,
    'take_profit': 0.04
}`
    default:
      return `{
    'stop_loss': 0.02,
    'take_profit': 0.04
}`
  }
}
