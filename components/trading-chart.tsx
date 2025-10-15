"use client"

import { useMemo } from "react"
import { ComposedChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot } from "recharts"
import { Card } from "@/components/ui/card"
import type { OHLCVData, BacktestResult, Trade } from "@/lib/types"

interface TradingChartProps {
  data: OHLCVData[]
  backtestResult: BacktestResult
}

export function TradingChart({ data, backtestResult }: TradingChartProps) {
  // Show more data points for better trade visualization (last 100 bars)
  const chartData = useMemo(() => {
    const recentData = data.slice(-100)
    
    return recentData.map((d) => ({
      date: new Date(d.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      originalDate: d.date, // Keep original for trade matching
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
      volume: d.volume || 0,
      // For the Bar component
      dummy: 1,
      // Calculate candle properties
      isGreen: d.close >= d.open,
    }))
  }, [data])

  const priceRange = useMemo(() => {
    const allPrices = chartData.flatMap((d) => [d.high, d.low])
    const min = Math.min(...allPrices)
    const max = Math.max(...allPrices)
    const padding = (max - min) * 0.02
    
    return {
      min: min - padding,
      max: max + padding,
    }
  }, [chartData])

  // Filter trades that are visible in this chart
  const visibleTrades = useMemo(() => {
    const visibleDates = new Set(chartData.map(d => d.originalDate))
    return backtestResult.trades.filter(trade => 
      visibleDates.has(trade.entryDate) || visibleDates.has(trade.exitDate)
    )
  }, [chartData, backtestResult.trades])

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      
      // Check if there's a trade on this date
      const tradesOnDate = visibleTrades.filter(trade => 
        trade.entryDate === data.originalDate || trade.exitDate === data.originalDate
      )

      return (
        <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
          <p className="mb-2 text-xs font-medium text-muted-foreground">{data.date}</p>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Open:</span>
              <span className="font-mono font-medium text-foreground">
                {data.open.toFixed(5)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">High:</span>
              <span className="font-mono font-medium text-chart-2">
                {data.high.toFixed(5)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Low:</span>
              <span className="font-mono font-medium text-destructive">
                {data.low.toFixed(5)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Close:</span>
              <span className={`font-mono font-medium ${data.isGreen ? "text-chart-2" : "text-destructive"}`}>
                {data.close.toFixed(5)}
              </span>
            </div>
            
            {/* Show trade information if any */}
            {tradesOnDate.length > 0 && (
              <div className="border-t border-border pt-2 mt-2">
                {tradesOnDate.map((trade, idx) => (
                  <div key={idx} className="space-y-1">
                    {trade.entryDate === data.originalDate && (
                      <div className="text-xs">
                        <span className={`font-medium ${trade.position === "long" ? "text-green-500" : "text-red-500"}`}>
                          {trade.position.toUpperCase()} ENTRY
                        </span>
                        <span className="ml-2 font-mono">{trade.entryPrice.toFixed(5)}</span>
                      </div>
                    )}
                    {trade.exitDate === data.originalDate && (
                      <div className="text-xs">
                        <span className={`font-medium ${trade.pnl > 0 ? "text-green-500" : "text-red-500"}`}>
                          EXIT ({trade.pnl > 0 ? "PROFIT" : "LOSS"})
                        </span>
                        <span className="ml-2 font-mono">{trade.exitPrice.toFixed(5)}</span>
                        <div className="text-xs text-muted-foreground">
                          P&L: {trade.pnl > 0 ? "+" : ""}{trade.pnlPercent.toFixed(2)}%
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )
    }
    return null
  }

  // Simple candlestick shape component
  const CandleShape = (props: any) => {
    const { payload, x, y, width, height } = props
    
    if (!payload || !payload.high || !payload.low || !payload.open || !payload.close) {
      return null
    }
    
    const { high, low, open, close, isGreen } = payload
    
    const minPrice = priceRange.min
    const maxPrice = priceRange.max
    const priceSpan = maxPrice - minPrice
    
    if (priceSpan === 0) return null
    
    const priceToRatio = (price: number) => (price - minPrice) / priceSpan
    
    const highY = y + height * (1 - priceToRatio(high))
    const lowY = y + height * (1 - priceToRatio(low))
    const openY = y + height * (1 - priceToRatio(open))
    const closeY = y + height * (1 - priceToRatio(close))
    
    // Body coordinates
    const bodyTop = Math.min(openY, closeY)
    const bodyBottom = Math.max(openY, closeY)
    const bodyHeight = Math.max(bodyBottom - bodyTop, 1)
    
    const candleWidth = Math.max(width * 0.7, 4)
    const candleX = x + (width - candleWidth) / 2
    const wickX = x + width / 2
    
    return (
      <g>
        {/* Wicks */}
        <line
          x1={wickX}
          y1={highY}
          x2={wickX}
          y2={bodyTop}
          stroke={isGreen ? "#22c55e" : "#ef4444"}
          strokeWidth={1}
        />
        <line
          x1={wickX}
          y1={bodyBottom}
          x2={wickX}
          y2={lowY}
          stroke={isGreen ? "#22c55e" : "#ef4444"}
          strokeWidth={1}
        />
        {/* Body */}
        <rect
          x={candleX}
          y={bodyTop}
          width={candleWidth}
          height={bodyHeight}
          fill={isGreen ? "#22c55e" : "#ef4444"}
          stroke={isGreen ? "#16a34a" : "#dc2626"}
          strokeWidth={0.5}
        />
      </g>
    )
  }

  // Trade markers component
  const TradeMarkers = () => {
    return (
      <>
        {visibleTrades.map((trade, index) => {
          const entryPoint = chartData.find(d => d.originalDate === trade.entryDate)
          const exitPoint = chartData.find(d => d.originalDate === trade.exitDate)
          
          return (
            <g key={`${trade.entryDate}-${index}`}>
              {/* Entry marker */}
              {entryPoint && (
                <ReferenceDot
                  x={entryPoint.date}
                  y={trade.entryPrice}
                  r={4}
                  fill={trade.position === "long" ? "#10b981" : "#ef4444"}
                  stroke="#ffffff"
                  strokeWidth={2}
                  shape={(props: any) => (
                    <g>
                      <circle
                        cx={props.cx}
                        cy={props.cy}
                        r={6}
                        fill={trade.position === "long" ? "#10b981" : "#ef4444"}
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                      <text
                        x={props.cx}
                        y={props.cy + 1}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="white"
                        fontSize="8"
                        fontWeight="bold"
                      >
                        {trade.position === "long" ? "B" : "S"}
                      </text>
                    </g>
                  )}
                />
              )}
              
              {/* Exit marker */}
              {exitPoint && (
                <ReferenceDot
                  x={exitPoint.date}
                  y={trade.exitPrice}
                  r={4}
                  fill={trade.pnl > 0 ? "#10b981" : "#ef4444"}
                  stroke="#ffffff"
                  strokeWidth={2}
                  shape={(props: any) => (
                    <g>
                      <circle
                        cx={props.cx}
                        cy={props.cy}
                        r={6}
                        fill={trade.pnl > 0 ? "#10b981" : "#ef4444"}
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                      <text
                        x={props.cx}
                        y={props.cy + 1}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="white"
                        fontSize="8"
                        fontWeight="bold"
                      >
                        X
                      </text>
                    </g>
                  )}
                />
              )}
              
              {/* Connection line between entry and exit */}
              {entryPoint && exitPoint && (
                <line
                  x1={chartData.findIndex(d => d.originalDate === trade.entryDate) * (800 / chartData.length) + 40}
                  y1={100 + 300 * (1 - (trade.entryPrice - priceRange.min) / (priceRange.max - priceRange.min))}
                  x2={chartData.findIndex(d => d.originalDate === trade.exitDate) * (800 / chartData.length) + 40}
                  y2={100 + 300 * (1 - (trade.exitPrice - priceRange.min) / (priceRange.max - priceRange.min))}
                  stroke={trade.pnl > 0 ? "#10b981" : "#ef4444"}
                  strokeWidth={1}
                  strokeDasharray="3,3"
                  opacity={0.6}
                />
              )}
            </g>
          )
        })}
      </>
    )
  }

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Trading Analysis</h3>
          <p className="text-sm text-muted-foreground">
            Last {chartData.length} periods with {visibleTrades.length} trades
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-green-500" />
            <span className="text-muted-foreground">Long Entry/Profit Exit</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500" />
            <span className="text-muted-foreground">Short Entry/Loss Exit</span>
          </div>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart data={chartData} margin={{ top: 20, right: 40, left: 60, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.6} />
          <XAxis
            dataKey="date"
            stroke="#9ca3af"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            interval={Math.max(Math.floor(chartData.length / 8), 1)}
          />
          <YAxis
            domain={[0, 1]}
            stroke="#9ca3af"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => {
              const actualPrice = priceRange.min + (value * (priceRange.max - priceRange.min))
              return actualPrice.toFixed(4)
            }}
            tickCount={6}
            type="number"
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="dummy" fill="transparent" shape={<CandleShape />} maxBarSize={30} />
          <TradeMarkers />
        </ComposedChart>
      </ResponsiveContainer>
    </Card>
  )
}