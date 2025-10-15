"use client"

import type React from "react"
import { useState } from "react"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { TrendingDown, Activity, Target, DollarSign, Download, FileText, Code, Brain, Loader2 } from "lucide-react"
import type { BacktestResult, OHLCVData } from "@/lib/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AIAnalysis } from "@/components/ai-analysis"
import { TradingChart } from "@/components/trading-chart"
import { Button } from "@/components/ui/button"
import { useSubscription } from "@/components/subscription-provider"

interface BacktestResultsProps {
  result: BacktestResult
  data: OHLCVData[]
  strategyDescription?: string
  strategyCode?: string
}

export function BacktestResults({ result, data, strategyDescription, strategyCode }: BacktestResultsProps) {
  const { metrics, equityCurve, pnlData, drawdownData, trades } = result
  const { hasAIAccess, upgradeRequired } = useSubscription()
  
  // AI Interpretation state
  const [aiInterpretation, setAiInterpretation] = useState<string>("")
  const [isInterpreting, setIsInterpreting] = useState(false)
  const [showInterpretation, setShowInterpretation] = useState(false)

  // Calculate basic data statistics for AI context
  const calculateDataStats = () => {
    const returns = []
    for (let i = 1; i < data.length; i++) {
      returns.push(Math.log(data[i].close / data[i - 1].close))
    }
    
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length
    const variance = returns.reduce((acc, ret) => acc + Math.pow(ret - mean, 2), 0) / returns.length
    const volatility = Math.sqrt(variance) * Math.sqrt(252) // Annualized
    
    const prices = data.map(d => d.close)
    const priceRange = Math.max(...prices) - Math.min(...prices)
    
    return {
      totalDataPoints: data.length,
      avgDailyReturn: (mean * 100).toFixed(4),
      annualizedVolatility: (volatility * 100).toFixed(2),
      priceRange: priceRange.toFixed(4),
      timeSpan: `${data[0]?.date} to ${data[data.length - 1]?.date}`
    }
  }

  // AI Interpretation function
  const interpretBacktestResults = async () => {
    if (!hasAIAccess) {
      upgradeRequired()
      return
    }
    
    setIsInterpreting(true)
    setShowInterpretation(true)
    
    try {
      const dataStats = calculateDataStats()
      
      const prompt = `As a quantitative trading expert, analyze this backtest result and provide comprehensive insights:

**BACKTEST METRICS:**
- Total Return: ${metrics.totalReturn.toFixed(2)}%
- Sharpe Ratio: ${metrics.sharpeRatio.toFixed(3)}
- Maximum Drawdown: ${metrics.maxDrawdown.toFixed(2)}%
- Win Rate: ${metrics.winRate.toFixed(1)}%
- Total Trades: ${metrics.totalTrades}
- Profit Factor: ${metrics.profitFactor.toFixed(2)}
- Average Win: $${metrics.avgWin.toFixed(2)}
- Average Loss: $${metrics.avgLoss.toFixed(2)}

**MARKET DATA STATISTICS:**
- Data Points: ${dataStats.totalDataPoints}
- Time Period: ${dataStats.timeSpan}
- Average Daily Return: ${dataStats.avgDailyReturn}%
- Annualized Volatility: ${dataStats.annualizedVolatility}%
- Price Range: ${dataStats.priceRange}

**STRATEGY INFO:**
- Strategy: ${strategyDescription || "Custom Strategy"}

Please provide:
1. **Overall Performance Assessment** (Excellent/Good/Fair/Poor) with reasons
2. **Key Strengths** of this strategy
3. **Areas of Concern** or weaknesses
4. **Risk Analysis** (drawdown, volatility, consistency)
5. **Comparison to Market** (does it beat buy-and-hold?)
6. **Actionable Recommendations** for improvement
7. **What to monitor** going forward

Format as clear sections with bullet points. Be specific about numbers and realistic about limitations.`

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: prompt })
      })

      if (!response.ok) {
        throw new Error("Failed to get AI interpretation")
      }

      const aiResponse = await response.json()
      setAiInterpretation(aiResponse.message || "Unable to generate interpretation.")
      
    } catch (error) {
      console.error("Error getting AI interpretation:", error)
      setAiInterpretation("Sorry, I couldn't analyze the results right now. Please try again later.")
    } finally {
      setIsInterpreting(false)
    }
  }

  // Download PDF Report function
  const downloadPDFReport = () => {
    const reportContent = generateReportContent(result, data, strategyDescription)
    
    // Create a simple HTML-to-PDF content
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>QuantAI Lab - Backtest Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #007acc; padding-bottom: 20px; margin-bottom: 30px; }
        .metric-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
        .metric-card { border: 1px solid #ddd; padding: 15px; border-radius: 8px; }
        .metric-title { font-size: 14px; color: #666; margin-bottom: 5px; }
        .metric-value { font-size: 24px; font-weight: bold; }
        .positive { color: #22c55e; }
        .negative { color: #ef4444; }
        .trade-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .trade-table th, .trade-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .trade-table th { background-color: #f5f5f5; }
    </style>
</head>
<body>
    ${reportContent}
</body>
</html>`

    const blob = new Blob([htmlContent], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `QuantAI_Backtest_Report_${new Date().toISOString().split('T')[0]}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Download Strategy Code function
  const downloadStrategyCode = () => {
    const codeContent = strategyCode || generateDefaultStrategyCode(strategyDescription)
    
    const blob = new Blob([codeContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `QuantAI_Strategy_${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Generate report content
  const generateReportContent = (result: BacktestResult, data: OHLCVData[], description?: string) => {
    return `
    <div class="header">
        <h1>QuantAI Lab Backtest Report</h1>
        <p>Generated on ${new Date().toLocaleDateString()}</p>
        ${description ? `<p><strong>Strategy:</strong> ${description}</p>` : ''}
    </div>
    
    <h2>Performance Metrics</h2>
    <div class="metric-grid">
        <div class="metric-card">
            <div class="metric-title">Total Return</div>
            <div class="metric-value ${result.metrics.totalReturn >= 0 ? 'positive' : 'negative'}">
                ${result.metrics.totalReturn >= 0 ? '+' : ''}${result.metrics.totalReturn.toFixed(2)}%
            </div>
        </div>
        <div class="metric-card">
            <div class="metric-title">Sharpe Ratio</div>
            <div class="metric-value">${result.metrics.sharpeRatio.toFixed(2)}</div>
        </div>
        <div class="metric-card">
            <div class="metric-title">Max Drawdown</div>
            <div class="metric-value negative">${result.metrics.maxDrawdown.toFixed(2)}%</div>
        </div>
        <div class="metric-card">
            <div class="metric-title">Win Rate</div>
            <div class="metric-value">${result.metrics.winRate.toFixed(1)}%</div>
        </div>
        <div class="metric-card">
            <div class="metric-title">Total Trades</div>
            <div class="metric-value">${result.metrics.totalTrades}</div>
        </div>
        <div class="metric-card">
            <div class="metric-title">Profit Factor</div>
            <div class="metric-value">${result.metrics.profitFactor.toFixed(2)}</div>
        </div>
    </div>
    
    <h2>Trade History (Last 20 Trades)</h2>
    <table class="trade-table">
        <thead>
            <tr>
                <th>Entry Date</th>
                <th>Exit Date</th>
                <th>Position</th>
                <th>Entry Price</th>
                <th>Exit Price</th>
                <th>P&L %</th>
            </tr>
        </thead>
        <tbody>
            ${result.trades.slice(-20).map(trade => `
                <tr>
                    <td>${trade.entryDate}</td>
                    <td>${trade.exitDate}</td>
                    <td>${trade.position.toUpperCase()}</td>
                    <td>${trade.entryPrice.toFixed(5)}</td>
                    <td>${trade.exitPrice.toFixed(5)}</td>
                    <td class="${trade.pnlPercent >= 0 ? 'positive' : 'negative'}">
                        ${trade.pnlPercent >= 0 ? '+' : ''}${trade.pnlPercent.toFixed(2)}%
                    </td>
                </tr>
            `).join('')}
        </tbody>
    </table>
    
    <div style="margin-top: 40px; font-size: 12px; color: #666;">
        <p>Report generated by QuantAI Lab - AI-Powered Trading Strategy Backtesting Platform</p>
        <p>Data Period: ${data[0]?.date} to ${data[data.length - 1]?.date}</p>
        <p>Total Data Points: ${data.length}</p>
    </div>
    `
  }

  // Generate default strategy code
  const generateDefaultStrategyCode = (description?: string) => {
    return `# QuantAI Lab Trading Strategy
# Generated on ${new Date().toISOString()}

"""
Strategy Description:
${description || 'Custom trading strategy generated by AI'}

Performance Summary:
- Total Return: ${metrics.totalReturn.toFixed(2)}%
- Sharpe Ratio: ${metrics.sharpeRatio.toFixed(2)}
- Max Drawdown: ${metrics.maxDrawdown.toFixed(2)}%
- Win Rate: ${metrics.winRate.toFixed(1)}%
- Total Trades: ${metrics.totalTrades}

Generated by QuantAI Lab
"""

import pandas as pd
import numpy as np

def trading_strategy(data):
    """
    Main trading strategy function
    
    Args:
        data (DataFrame): OHLCV data with columns ['date', 'open', 'high', 'low', 'close', 'volume']
    
    Returns:
        DataFrame: Signals with columns ['date', 'signal'] where signal is 1 (buy), -1 (sell), 0 (hold)
    """
    
    # Initialize signals DataFrame
    signals = pd.DataFrame()
    signals['date'] = data['date']
    signals['signal'] = 0
    
    # Example strategy logic (replace with your actual strategy)
    # This is a simple moving average crossover strategy
    
    # Calculate moving averages
    data['MA_short'] = data['close'].rolling(window=10).mean()
    data['MA_long'] = data['close'].rolling(window=30).mean()
    
    # Generate signals
    for i in range(1, len(data)):
        if (data['MA_short'].iloc[i] > data['MA_long'].iloc[i] and 
            data['MA_short'].iloc[i-1] <= data['MA_long'].iloc[i-1]):
            signals.loc[i, 'signal'] = 1  # Buy signal
        elif (data['MA_short'].iloc[i] < data['MA_long'].iloc[i] and 
              data['MA_short'].iloc[i-1] >= data['MA_long'].iloc[i-1]):
            signals.loc[i, 'signal'] = -1  # Sell signal
    
    return signals

# Additional helper functions can be added here
def calculate_indicators(data):
    """Calculate technical indicators"""
    pass

def risk_management(position, price, stop_loss=0.02):
    """Implement risk management rules"""
    pass

# Strategy parameters (adjust as needed)
STRATEGY_PARAMS = {
    'short_window': 10,
    'long_window': 30,
    'stop_loss': 0.02,
    'take_profit': 0.04
}
`
  }

  const MetricCard = ({
    title,
    value,
    icon,
    positive,
  }: {
    title: string
    value: string
    icon: React.ReactNode
    positive?: boolean
  }) => (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p
            className={`text-2xl font-bold ${
              positive === true ? "text-chart-2" : positive === false ? "text-destructive" : "text-foreground"
            }`}
          >
            {value}
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</div>
      </div>
    </Card>
  )

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
          <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-xs">
              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-muted-foreground">{entry.name}:</span>
              <span className="font-mono font-medium text-foreground">
                {typeof entry.value === "number" ? entry.value.toFixed(2) : entry.value}
              </span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Metrics Overview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Performance Metrics</h2>
          <div className="flex gap-3">
            <Button
              onClick={interpretBacktestResults}
              className={`flex items-center gap-2 ${!hasAIAccess ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600' : ''}`}
              variant={hasAIAccess ? "default" : "default"}
              disabled={isInterpreting}
            >
              {isInterpreting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : hasAIAccess ? (
                <Brain className="h-4 w-4" />
              ) : (
                <div className="flex items-center gap-1">
                  <Brain className="h-4 w-4" />
                  <span className="text-xs bg-white/20 px-1 rounded">PRO</span>
                </div>
              )}
              {isInterpreting ? "Analyzing..." : hasAIAccess ? "AI Interpretation" : "Upgrade for AI Analysis"}
            </Button>
            <Button
              onClick={downloadPDFReport}
              className="flex items-center gap-2"
              variant="outline"
            >
              <FileText className="h-4 w-4" />
              Download Report
            </Button>
            <Button
              onClick={downloadStrategyCode}
              className="flex items-center gap-2"
              variant="outline"
            >
              <Code className="h-4 w-4" />
              Download Strategy Code
            </Button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Return"
            value={`${metrics.totalReturn >= 0 ? "+" : ""}${metrics.totalReturn.toFixed(2)}%`}
            icon={<DollarSign className="h-6 w-6" />}
            positive={metrics.totalReturn > 0}
          />
          <MetricCard
            title="Sharpe Ratio"
            value={metrics.sharpeRatio.toFixed(2)}
            icon={<Activity className="h-6 w-6" />}
            positive={metrics.sharpeRatio > 1}
          />
          <MetricCard
            title="Max Drawdown"
            value={`${metrics.maxDrawdown.toFixed(2)}%`}
            icon={<TrendingDown className="h-6 w-6" />}
            positive={metrics.maxDrawdown < 10}
          />
          <MetricCard
            title="Win Rate"
            value={`${metrics.winRate.toFixed(1)}%`}
            icon={<Target className="h-6 w-6" />}
            positive={metrics.winRate > 50}
          />
        </div>
      </div>

      {/* Additional Metrics */}
      <Card className="p-6">
        <h3 className="mb-4 text-lg font-semibold text-foreground">Additional Statistics</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Trades</p>
            <p className="text-xl font-bold text-foreground">{metrics.totalTrades}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Profit Factor</p>
            <p className="text-xl font-bold text-foreground">{metrics.profitFactor.toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Avg Win</p>
            <p className="text-xl font-bold text-chart-2">${metrics.avgWin.toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Avg Loss</p>
            <p className="text-xl font-bold text-destructive">${metrics.avgLoss.toFixed(2)}</p>
          </div>
        </div>
      </Card>

      {/* AI Interpretation Results */}
      {showInterpretation && (
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">AI Interpretation</h3>
          </div>
          {isInterpreting ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                <p className="text-sm text-muted-foreground">Analyzing backtest results and market data...</p>
              </div>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none">
              <div className="bg-muted/30 rounded-lg p-4 border-l-4 border-primary">
                <pre className="whitespace-pre-wrap text-sm leading-relaxed font-sans text-foreground">
                  {aiInterpretation}
                </pre>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* AI Analysis Component */}
      {strategyDescription && <AIAnalysis result={result} strategyDescription={strategyDescription} />}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Equity Curve */}
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Equity Curve</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={equityCurve}>
              <defs>
                <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.6} />
              <XAxis
                dataKey="date"
                stroke="#9ca3af"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                }
              />
              <YAxis
                stroke="#9ca3af"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="equity"
                stroke="#3b82f6"
                fill="url(#equityGradient)"
                strokeWidth={3}
                name="Equity"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Drawdown Chart */}
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Drawdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={drawdownData}>
              <defs>
                <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.6} />
              <XAxis
                dataKey="date"
                stroke="#9ca3af"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                }
              />
              <YAxis
                stroke="#9ca3af"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value.toFixed(0)}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="drawdown"
                stroke="#ef4444"
                fill="url(#drawdownGradient)"
                strokeWidth={3}
                name="Drawdown"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* PnL Chart */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Profit & Loss</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={pnlData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <defs>
                <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0.7}/>
                </linearGradient>
                <linearGradient id="lossGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#dc2626" stopOpacity={0.7}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.6} />
              <XAxis
                dataKey="date"
                stroke="#9ca3af"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                }
              />
              <YAxis
                stroke="#9ca3af"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value.toFixed(0)}`}
              />
              <Tooltip 
                content={<CustomTooltip />} 
                cursor={{ fill: 'rgba(255,255,255,0.1)' }}
              />
              <Bar dataKey="pnl" name="PnL" radius={[2, 2, 0, 0]} maxBarSize={60}>
                {pnlData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.pnl >= 0 ? "url(#profitGradient)" : "url(#lossGradient)"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Trading Analysis Chart */}
      <div className="mt-8">
        <TradingChart data={data} backtestResult={result} />
      </div>

      {/* Trade List */}
      <Card className="p-6 mt-8">
        <h3 className="mb-4 text-lg font-semibold text-foreground">Trade History</h3>
        <ScrollArea className="h-[400px]">
          <div className="space-y-2">
            {trades.map((trade, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-4 transition-colors hover:bg-muted/50"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <span className="text-sm font-bold text-primary">#{index + 1}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={trade.position === "long" ? "default" : "secondary"}>
                        {trade.position.toUpperCase()}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(trade.entryDate).toLocaleDateString()} →{" "}
                        {new Date(trade.exitDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Entry: ${trade.entryPrice.toFixed(2)}</span>
                      <span>Exit: ${trade.exitPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-bold ${trade.pnl >= 0 ? "text-chart-2" : "text-destructive"}`}>
                    {trade.pnl >= 0 ? "+" : ""}${trade.pnl.toFixed(2)}
                  </p>
                  <p className={`text-sm ${trade.pnlPercent >= 0 ? "text-chart-2" : "text-destructive"}`}>
                    {trade.pnlPercent >= 0 ? "+" : ""}
                    {trade.pnlPercent.toFixed(2)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Card>
    </div>
  )
}
