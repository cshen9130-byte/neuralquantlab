"use client"

import { useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BarChart, Bar, LineChart, Line, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts"
import { TrendingUp, BarChart3, Activity, Calculator } from "lucide-react"
import type { OHLCVData } from "@/lib/types"

interface DataAnalysisProps {
  data: OHLCVData[]
}

interface ReturnStats {
  mean: number
  std: number
  min: number
  max: number
  skewness: number
  kurtosis: number
  sharpeRatio: number
}

interface CorrelationResult {
  correlation: number
  rSquared: number
  slope: number
  intercept: number
  pValue: number
}

export function DataAnalysis({ data }: DataAnalysisProps) {
  const [showAnalysis, setShowAnalysis] = useState(false)

  // Helper functions for statistical calculations
  const erf = (x: number) => {
    // Abramowitz and Stegun approximation
    const a1 =  0.254829592
    const a2 = -0.284496736
    const a3 =  1.421413741
    const a4 = -1.453152027
    const a5 =  1.061405429
    const p  =  0.3275911

    const sign = x >= 0 ? 1 : -1
    x = Math.abs(x)

    const t = 1.0 / (1.0 + p * x)
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x)

    return sign * y
  }

  // Normal CDF approximation for p-value calculation
  const normalCDF = (x: number) => {
    return 0.5 * (1 + erf(x / Math.sqrt(2)))
  }

  // Calculate correlation and linear regression
  const calculateCorrelation = (data: Array<{pastVol: number, futureVol: number}>) => {
    const n = data.length
    const sumX = data.reduce((acc, d) => acc + d.pastVol, 0)
    const sumY = data.reduce((acc, d) => acc + d.futureVol, 0)
    const sumXY = data.reduce((acc, d) => acc + d.pastVol * d.futureVol, 0)
    const sumX2 = data.reduce((acc, d) => acc + d.pastVol * d.pastVol, 0)
    const sumY2 = data.reduce((acc, d) => acc + d.futureVol * d.futureVol, 0)

    const meanX = sumX / n
    const meanY = sumY / n

    const correlation = (sumXY - n * meanX * meanY) / 
                      Math.sqrt((sumX2 - n * meanX * meanX) * (sumY2 - n * meanY * meanY))

    const slope = (sumXY - n * meanX * meanY) / (sumX2 - n * meanX * meanX)
    const intercept = meanY - slope * meanX

    const rSquared = correlation * correlation

    // Simple p-value approximation for correlation
    const tStat = correlation * Math.sqrt((n - 2) / (1 - correlation * correlation))
    const pValue = 2 * (1 - normalCDF(Math.abs(tStat))) // Approximate p-value

    return {
      correlation,
      rSquared,
      slope,
      intercept,
      pValue
    }
  }

  // Calculate returns and statistics
  const analysisData = useMemo(() => {
    if (!data || data.length < 100) return null // Need at least 100 data points for meaningful analysis

    // Calculate log returns
    const logReturns = []
    for (let i = 1; i < data.length; i++) {
      const logReturn = Math.log(data[i].close / data[i - 1].close)
      logReturns.push({
        date: data[i].date,
        return: logReturn,
        price: data[i].close,
        index: i
      })
    }

    // Calculate return statistics
    const returns = logReturns.map(r => r.return)
    const returnStats: ReturnStats = {
      mean: returns.reduce((a, b) => a + b, 0) / returns.length,
      std: 0, // Will calculate below
      min: Math.min(...returns),
      max: Math.max(...returns),
      skewness: 0, // Will calculate below
      kurtosis: 0, // Will calculate below
      sharpeRatio: 0 // Will calculate below
    }

    // Calculate standard deviation
    const variance = returns.reduce((acc, ret) => acc + Math.pow(ret - returnStats.mean, 2), 0) / returns.length
    returnStats.std = Math.sqrt(variance)
    returnStats.sharpeRatio = returnStats.mean / returnStats.std * Math.sqrt(252) // Annualized

    // Calculate skewness and kurtosis
    const m3 = returns.reduce((acc, ret) => acc + Math.pow((ret - returnStats.mean) / returnStats.std, 3), 0) / returns.length
    const m4 = returns.reduce((acc, ret) => acc + Math.pow((ret - returnStats.mean) / returnStats.std, 4), 0) / returns.length
    returnStats.skewness = m3
    returnStats.kurtosis = m4 - 3 // Excess kurtosis

    // Create return distribution data for histogram
    const numBins = 30
    const binWidth = (returnStats.max - returnStats.min) / numBins
    const histogram = Array(numBins).fill(0).map((_, i) => ({
      bin: returnStats.min + (i + 0.5) * binWidth,
      count: 0,
      binRange: `${(returnStats.min + i * binWidth).toFixed(4)} to ${(returnStats.min + (i + 1) * binWidth).toFixed(4)}`
    }))

    returns.forEach(ret => {
      const binIndex = Math.min(Math.floor((ret - returnStats.min) / binWidth), numBins - 1)
      histogram[binIndex].count++
    })

    // Calculate rolling volatility (48-period)
    const rollingVolatility = []
    for (let i = 48; i < logReturns.length; i++) {
      const window = returns.slice(i - 48, i)
      const windowMean = window.reduce((a, b) => a + b, 0) / window.length
      const windowVar = window.reduce((acc, ret) => acc + Math.pow(ret - windowMean, 2), 0) / window.length
      const windowStd = Math.sqrt(windowVar)
      
      rollingVolatility.push({
        date: logReturns[i].date,
        volatility: windowStd,
        annualizedVol: windowStd * Math.sqrt(252) * 100, // Annualized percentage
        index: i
      })
    }

    // Calculate correlation between past and future volatility
    const correlationData = []
    for (let i = 48; i < logReturns.length - 48; i++) {
      // Past 48 periods volatility
      const pastReturns = returns.slice(i - 48, i)
      const pastMean = pastReturns.reduce((a, b) => a + b, 0) / pastReturns.length
      const pastVar = pastReturns.reduce((acc, ret) => acc + Math.pow(ret - pastMean, 2), 0) / pastReturns.length
      const pastStd = Math.sqrt(pastVar)

      // Future 48 periods volatility
      const futureReturns = returns.slice(i, i + 48)
      const futureMean = futureReturns.reduce((a, b) => a + b, 0) / futureReturns.length
      const futureVar = futureReturns.reduce((acc, ret) => acc + Math.pow(ret - futureMean, 2), 0) / futureReturns.length
      const futureStd = Math.sqrt(futureVar)

      correlationData.push({
        pastVol: pastStd,
        futureVol: futureStd,
        date: logReturns[i].date,
        index: i
      })
    }

    // Calculate correlation coefficient and linear regression
    const correlationResult: CorrelationResult = calculateCorrelation(correlationData)

    return {
      logReturns,
      returnStats,
      histogram,
      rollingVolatility,
      correlationData,
      correlationResult
    }
  }, [data])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
          <div className="space-y-1 text-xs">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex justify-between gap-4">
                <span style={{ color: entry.color }}>{entry.name}:</span>
                <span className="font-mono font-medium">
                  {typeof entry.value === 'number' ? entry.value.toFixed(6) : entry.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )
    }
    return null
  }

  if (!analysisData) {
    return (
      <Card className="p-6">
        <div className="text-center text-muted-foreground">
          <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Need at least 100 data points for statistical analysis</p>
          <p className="text-sm mt-2">Current dataset: {data.length} points</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Analysis Toggle Button */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Statistical Data Analysis</h3>
            <p className="text-sm text-muted-foreground">
              Comprehensive analysis of returns, volatility, and correlations
            </p>
          </div>
          <Button
            onClick={() => setShowAnalysis(!showAnalysis)}
            className="flex items-center gap-2"
          >
            <Calculator className="h-4 w-4" />
            {showAnalysis ? 'Hide Analysis' : 'Run Analysis'}
          </Button>
        </div>
      </Card>

      {/* Analysis Results */}
      {showAnalysis && (
        <div className="space-y-6">
          {/* Return Statistics */}
          <Card className="p-6">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Return Statistics
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground">Mean Return</div>
                <div className="text-lg font-bold text-foreground">
                  {(analysisData.returnStats.mean * 100).toFixed(4)}%
                </div>
              </div>
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground">Volatility</div>
                <div className="text-lg font-bold text-foreground">
                  {(analysisData.returnStats.std * 100).toFixed(4)}%
                </div>
              </div>
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground">Sharpe Ratio</div>
                <div className="text-lg font-bold text-foreground">
                  {analysisData.returnStats.sharpeRatio.toFixed(3)}
                </div>
              </div>
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground">Skewness</div>
                <div className="text-lg font-bold text-foreground">
                  {analysisData.returnStats.skewness.toFixed(3)}
                </div>
              </div>
            </div>

            {/* Return Distribution Histogram */}
            <div className="mb-6">
              <h5 className="text-md font-medium mb-3">Return Distribution</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analysisData.histogram}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.6} />
                  <XAxis
                    dataKey="bin"
                    stroke="#9ca3af"
                    fontSize={10}
                    tickFormatter={(value) => (value * 100).toFixed(2) + '%'}
                  />
                  <YAxis stroke="#9ca3af" fontSize={10} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Rolling Volatility */}
          <Card className="p-6">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Rolling Volatility (48-Period)
            </h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analysisData.rollingVolatility}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.6} />
                <XAxis
                  dataKey="date"
                  stroke="#9ca3af"
                  fontSize={10}
                  interval={Math.max(Math.floor(analysisData.rollingVolatility.length / 6), 1)}
                />
                <YAxis
                  stroke="#9ca3af"
                  fontSize={10}
                  tickFormatter={(value) => value.toFixed(1) + '%'}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="annualizedVol"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={false}
                  name="Annualized Volatility %"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Correlation Analysis */}
          <Card className="p-6">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Past vs Future Volatility Correlation
            </h4>
            
            {/* Correlation Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground">Correlation</div>
                <div className={`text-lg font-bold ${
                  analysisData.correlationResult.correlation > 0.3 ? 'text-green-500' :
                  analysisData.correlationResult.correlation > 0.1 ? 'text-yellow-500' : 'text-red-500'
                }`}>
                  {analysisData.correlationResult.correlation.toFixed(3)}
                </div>
              </div>
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground">R²</div>
                <div className="text-lg font-bold text-foreground">
                  {analysisData.correlationResult.rSquared.toFixed(3)}
                </div>
              </div>
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground">Slope</div>
                <div className="text-lg font-bold text-foreground">
                  {analysisData.correlationResult.slope.toFixed(3)}
                </div>
              </div>
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground">Intercept</div>
                <div className="text-lg font-bold text-foreground">
                  {analysisData.correlationResult.intercept.toFixed(6)}
                </div>
              </div>
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground">P-Value</div>
                <div className={`text-lg font-bold ${
                  analysisData.correlationResult.pValue < 0.05 ? 'text-green-500' : 'text-red-500'
                }`}>
                  {analysisData.correlationResult.pValue.toFixed(4)}
                </div>
              </div>
            </div>

            {/* Scatter Plot with Regression Line */}
            <div>
              <h5 className="text-md font-medium mb-3">Scatter Plot with Linear Regression</h5>
              <ResponsiveContainer width="100%" height={400}>
                <ScatterChart data={analysisData.correlationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.6} />
                  <XAxis
                    type="number"
                    dataKey="pastVol"
                    stroke="#9ca3af"
                    fontSize={10}
                    name="Past Volatility"
                    tickFormatter={(value) => (value * 100).toFixed(2) + '%'}
                  />
                  <YAxis
                    type="number"
                    dataKey="futureVol"
                    stroke="#9ca3af"
                    fontSize={10}
                    name="Future Volatility"
                    tickFormatter={(value) => (value * 100).toFixed(2) + '%'}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      (value * 100).toFixed(4) + '%',
                      name === 'pastVol' ? 'Past Volatility' : 'Future Volatility'
                    ]}
                  />
                  <Scatter dataKey="futureVol" fill="#3b82f6" />
                  <ReferenceLine
                    segment={[
                      { 
                        x: Math.min(...analysisData.correlationData.map(d => d.pastVol)), 
                        y: analysisData.correlationResult.intercept + 
                           analysisData.correlationResult.slope * Math.min(...analysisData.correlationData.map(d => d.pastVol))
                      },
                      { 
                        x: Math.max(...analysisData.correlationData.map(d => d.pastVol)), 
                        y: analysisData.correlationResult.intercept + 
                           analysisData.correlationResult.slope * Math.max(...analysisData.correlationData.map(d => d.pastVol))
                      }
                    ]}
                    stroke="#ef4444"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>

            {/* Interpretation */}
            <div className="mt-6 p-4 bg-muted/20 rounded-lg">
              <h6 className="font-medium mb-2">Analysis Interpretation:</h6>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>
                  <strong>Correlation ({analysisData.correlationResult.correlation.toFixed(3)}):</strong>{' '}
                  {Math.abs(analysisData.correlationResult.correlation) > 0.7 ? 'Strong' :
                   Math.abs(analysisData.correlationResult.correlation) > 0.3 ? 'Moderate' : 'Weak'}{' '}
                  {analysisData.correlationResult.correlation > 0 ? 'positive' : 'negative'} relationship
                </p>
                <p>
                  <strong>R² ({analysisData.correlationResult.rSquared.toFixed(3)}):</strong>{' '}
                  {(analysisData.correlationResult.rSquared * 100).toFixed(1)}% of future volatility variance explained by past volatility
                </p>
                <p>
                  <strong>Statistical Significance:</strong>{' '}
                  {analysisData.correlationResult.pValue < 0.05 ? 'Significant' : 'Not significant'} at 5% level
                  (p = {analysisData.correlationResult.pValue.toFixed(4)})
                </p>
                <p>
                  <strong>Volatility Persistence:</strong>{' '}
                  {analysisData.correlationResult.correlation > 0.3 ? 
                    'High volatility periods tend to be followed by high volatility periods (volatility clustering)' :
                    'Past volatility has limited predictive power for future volatility'}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}