"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, AlertTriangle, CheckCircle2, TrendingUp } from "lucide-react"
import type { BacktestResult } from "@/lib/types"

interface AIAnalysisProps {
  result: BacktestResult
  strategyDescription?: string
}

export function AIAnalysis({ result, strategyDescription }: AIAnalysisProps) {
  const { metrics } = result

  // Generate analysis based on metrics
  const analysis = generateAnalysis(metrics, strategyDescription)

  return (
    <Card className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Lightbulb className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">AI Analysis</h3>
          <p className="text-sm text-muted-foreground">Insights and recommendations for your strategy</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Performance Summary */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-chart-2" />
            <h4 className="font-semibold text-foreground">Performance Summary</h4>
          </div>
          <div className="rounded-lg bg-muted/50 p-4">
            <p className="text-sm leading-relaxed text-foreground">{analysis.summary}</p>
          </div>
        </div>

        {/* Why It Worked/Failed */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h4 className="font-semibold text-foreground">
              {metrics.totalReturn > 0 ? "Why It Worked" : "Why It Failed"}
            </h4>
          </div>
          <div className="space-y-2">
            {analysis.reasons.map((reason, index) => (
              <div key={index} className="flex gap-3 rounded-lg bg-muted/30 p-3">
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <span className="text-xs font-bold text-primary">{index + 1}</span>
                </div>
                <p className="text-sm leading-relaxed text-foreground">{reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Common Pitfalls */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <h4 className="font-semibold text-foreground">Common Pitfalls</h4>
          </div>
          <div className="space-y-2">
            {analysis.pitfalls.map((pitfall, index) => (
              <div key={index} className="flex gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                <p className="text-sm leading-relaxed text-foreground">{pitfall}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Suggestions to Improve */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-chart-3" />
            <h4 className="font-semibold text-foreground">Suggestions to Improve</h4>
          </div>
          <div className="space-y-2">
            {analysis.suggestions.map((suggestion, index) => (
              <div key={index} className="flex gap-3 rounded-lg border border-chart-3/20 bg-chart-3/5 p-3">
                <div className="mt-0.5">
                  <Badge variant="secondary" className="bg-chart-3/20 text-chart-3">
                    Tip {index + 1}
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed text-foreground">{suggestion}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Assessment */}
        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <h4 className="mb-2 font-semibold text-foreground">Risk Assessment</h4>
          <p className="text-sm leading-relaxed text-muted-foreground">{analysis.riskAssessment}</p>
        </div>
      </div>
    </Card>
  )
}

function generateAnalysis(
  metrics: BacktestResult["metrics"],
  strategyDescription?: string,
): {
  summary: string
  reasons: string[]
  pitfalls: string[]
  suggestions: string[]
  riskAssessment: string
} {
  const isProfit = metrics.totalReturn > 0
  const isHighWinRate = metrics.winRate > 50
  const isGoodSharpe = metrics.sharpeRatio > 1
  const isLowDrawdown = metrics.maxDrawdown < 15

  // Generate summary
  let summary = ""
  if (isProfit && isGoodSharpe) {
    summary = `Your strategy generated a ${metrics.totalReturn.toFixed(2)}% return with a Sharpe ratio of ${metrics.sharpeRatio.toFixed(2)}, indicating strong risk-adjusted returns. The strategy shows promise with ${metrics.totalTrades} trades executed over the period.`
  } else if (isProfit && !isGoodSharpe) {
    summary = `Your strategy was profitable with a ${metrics.totalReturn.toFixed(2)}% return, but the Sharpe ratio of ${metrics.sharpeRatio.toFixed(2)} suggests the returns came with significant volatility. Consider risk management improvements.`
  } else {
    summary = `Your strategy resulted in a ${metrics.totalReturn.toFixed(2)}% loss. The backtest reveals areas for improvement, particularly in entry/exit timing and risk management. Review the detailed analysis below.`
  }

  // Generate reasons
  const reasons = []
  if (isProfit) {
    if (isHighWinRate) {
      reasons.push(
        `Strong win rate of ${metrics.winRate.toFixed(1)}% indicates your entry and exit signals are well-timed. The strategy successfully identifies profitable opportunities more often than not.`,
      )
    }
    if (metrics.profitFactor > 1.5) {
      reasons.push(
        `Excellent profit factor of ${metrics.profitFactor.toFixed(2)} shows that winning trades significantly outweigh losing trades. Your winners are ${(metrics.profitFactor * 100).toFixed(0)}% larger than your losers on average.`,
      )
    }
    if (isLowDrawdown) {
      reasons.push(
        `Low maximum drawdown of ${metrics.maxDrawdown.toFixed(2)}% demonstrates good risk control. The strategy avoids large losing streaks that could be psychologically difficult to trade.`,
      )
    }
    if (reasons.length === 0) {
      reasons.push(
        `The strategy achieved profitability through consistent execution of ${metrics.totalTrades} trades, though there's room for optimization in risk-adjusted returns.`,
      )
    }
  } else {
    if (!isHighWinRate) {
      reasons.push(
        `Low win rate of ${metrics.winRate.toFixed(1)}% suggests the strategy's entry signals may be premature or exit signals too late. More than half of your trades resulted in losses.`,
      )
    }
    if (metrics.profitFactor < 1) {
      reasons.push(
        `Profit factor of ${metrics.profitFactor.toFixed(2)} indicates losing trades are larger than winning trades. The average loss of $${metrics.avgLoss.toFixed(2)} exceeds the average win of $${metrics.avgWin.toFixed(2)}.`,
      )
    }
    if (!isLowDrawdown) {
      reasons.push(
        `High maximum drawdown of ${metrics.maxDrawdown.toFixed(2)}% reveals significant capital at risk during losing periods. This level of drawdown could lead to emotional decision-making in live trading.`,
      )
    }
  }

  // Generate pitfalls
  const pitfalls = []
  if (!isLowDrawdown) {
    pitfalls.push(
      "Large drawdowns can be psychologically challenging and may cause you to abandon the strategy during critical periods. Consider implementing stop-losses or position sizing rules.",
    )
  }
  if (metrics.totalTrades < 30) {
    pitfalls.push(
      "Limited sample size of trades may not provide statistically significant results. The strategy needs more trades to validate its effectiveness across different market conditions.",
    )
  }
  if (!isGoodSharpe) {
    pitfalls.push(
      "Low Sharpe ratio indicates high volatility relative to returns. The strategy may perform inconsistently, making it difficult to predict future performance.",
    )
  }
  if (metrics.avgLoss > metrics.avgWin * 1.5) {
    pitfalls.push(
      "Average losses significantly exceed average wins, creating an unfavorable risk-reward ratio. You need many more winners to compensate for each loser.",
    )
  }
  if (pitfalls.length === 0) {
    pitfalls.push(
      "Watch for overfitting to historical data. A strategy that performs well in backtesting may not replicate results in live trading due to changing market conditions.",
    )
  }

  // Generate suggestions
  const suggestions = []
  if (!isHighWinRate) {
    suggestions.push(
      "Add confirmation indicators to filter out false signals. Consider combining your current strategy with volume analysis, trend filters, or multiple timeframe confirmation.",
    )
  }
  if (!isLowDrawdown) {
    suggestions.push(
      "Implement dynamic position sizing based on volatility. Risk a smaller percentage of capital during high-volatility periods to reduce drawdowns.",
    )
  }
  if (metrics.avgLoss > metrics.avgWin) {
    suggestions.push(
      "Improve your risk-reward ratio by letting winners run longer or cutting losses earlier. Aim for at least a 1.5:1 reward-to-risk ratio on each trade.",
    )
  }
  if (!isGoodSharpe) {
    suggestions.push(
      "Add market regime filters to avoid trading during unfavorable conditions. Consider sitting out during high-volatility events or low-liquidity periods.",
    )
  }
  suggestions.push(
    "Test the strategy across different time periods and market conditions to ensure robustness. Walk-forward analysis can help validate the strategy's adaptability.",
  )

  // Generate risk assessment
  let riskAssessment = ""
  if (isLowDrawdown && isGoodSharpe) {
    riskAssessment = `Low risk profile. The strategy demonstrates good risk management with controlled drawdowns and consistent returns. Suitable for conservative traders with proper position sizing.`
  } else if (isLowDrawdown || isGoodSharpe) {
    riskAssessment = `Moderate risk profile. The strategy shows some risk management strengths but requires improvements in ${!isLowDrawdown ? "drawdown control" : "return consistency"}. Appropriate for traders comfortable with moderate volatility.`
  } else {
    riskAssessment = `High risk profile. The strategy exhibits significant volatility and drawdowns. Only suitable for experienced traders with strong risk management discipline and adequate capital reserves. Consider paper trading before live implementation.`
  }

  return {
    summary,
    reasons,
    pitfalls,
    suggestions,
    riskAssessment,
  }
}
