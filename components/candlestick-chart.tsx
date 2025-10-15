"use client"

import { useMemo, useState, useCallback } from "react"
import { ComposedChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ZoomIn, ZoomOut, Hand, RotateCcw, TrendingUp, TrendingDown } from "lucide-react"
import type { OHLCVData } from "@/lib/types"

interface CandlestickChartProps {
  data: OHLCVData[]
}

export function CandlestickChart({ data }: CandlestickChartProps) {
  // Chart navigation state
  const [zoomLevel, setZoomLevel] = useState(30) // Number of candles to show
  const [startIndex, setStartIndex] = useState(0) // Starting index for current view
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState(0)
  const chartData = useMemo(() => {
    // Calculate the data slice based on zoom and pan state
    const totalData = data.length
    let endIndex = Math.max(totalData - startIndex, zoomLevel)
    let beginIndex = Math.max(endIndex - zoomLevel, 0)
    
    // Ensure we don't go beyond data boundaries
    if (beginIndex < 0) beginIndex = 0
    if (endIndex > totalData) endIndex = totalData
    
    const visibleData = data.slice(beginIndex, endIndex)

    return visibleData.map((d) => ({
      date: new Date(d.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
      volume: d.volume || 0,
      // For the Bar component - use a fixed value to get consistent positioning
      dummy: 1,
      // Calculate candle body and wick
      bodyLow: Math.min(d.open, d.close),
      bodyHigh: Math.max(d.open, d.close),
      isGreen: d.close >= d.open,
    }))
  }, [data, zoomLevel, startIndex])


  const priceRange = useMemo(() => {
    const allPrices = chartData.flatMap((d) => [d.high, d.low])
    const min = Math.min(...allPrices)
    const max = Math.max(...allPrices)
    const padding = (max - min) * 0.02 // Small padding for better zoom out
    
    // Debug logging
    console.log('Price range calculation:', {
      dataPoints: chartData.length,
      sampleData: chartData.slice(0, 3),
      min,
      max,
      allPrices: allPrices.slice(0, 10),
      // Show September 25 data specifically
      sep25Data: chartData.find(d => d.date.includes('Sep 25') || d.date.includes('9/25'))
    })
    
    return {
      min: min - padding,
      max: max + padding,
    }
  }, [chartData])

  // Zoom and pan controls
  const zoomIn = useCallback(() => {
    setZoomLevel(prev => Math.max(10, prev - 10)) // Minimum 10 candles
  }, [])

  const zoomOut = useCallback(() => {
    setZoomLevel(prev => Math.min(data.length, prev + 10)) // Maximum all data
  }, [data.length])

  const resetView = useCallback(() => {
    setZoomLevel(30)
    setStartIndex(0)
  }, [])

  // Mouse drag handlers for panning
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true)
    setDragStart(e.clientX)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return
    
    const deltaX = e.clientX - dragStart
    const sensitivity = 0.5 // Adjust drag sensitivity
    const indexChange = Math.round(-deltaX * sensitivity)
    
    if (Math.abs(indexChange) > 0) {
      setStartIndex(prev => {
        const newIndex = Math.max(0, Math.min(data.length - zoomLevel, prev + indexChange))
        return newIndex
      })
      setDragStart(e.clientX)
    }
  }, [isDragging, dragStart, data.length, zoomLevel])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
          <p className="mb-2 text-xs font-medium text-muted-foreground">{data.date}</p>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Open:</span>
              <span className="font-mono font-medium text-foreground">
                {data.open < 10 ? data.open.toFixed(5) : `$${data.open.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">High:</span>
              <span className="font-mono font-medium text-chart-2">
                {data.high < 10 ? data.high.toFixed(5) : `$${data.high.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Low:</span>
              <span className="font-mono font-medium text-destructive">
                {data.low < 10 ? data.low.toFixed(5) : `$${data.low.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Close:</span>
              <span className={`font-mono font-medium ${data.isGreen ? "text-chart-2" : "text-destructive"}`}>
                {data.close < 10 ? data.close.toFixed(5) : `$${data.close.toFixed(2)}`}
              </span>
            </div>
            {data.volume > 0 && (
              <div className="flex justify-between gap-4 border-t border-border pt-1 mt-1">
                <span className="text-muted-foreground">Volume:</span>
                <span className="font-mono font-medium text-foreground">{data.volume.toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>
      )
    }
    return null
  }

  // Custom candlestick component with proper OHLC mapping  
  const CandleShape = (props: any) => {
    const { payload, x, y, width, height } = props
    
    if (!payload || !payload.high || !payload.low || !payload.open || !payload.close) {
      return null
    }
    
    const { high, low, open, close, isGreen } = payload
    
    // Simple approach: Use the YAxis domain we set and map directly to screen coordinates
    // Since YAxis domain is [priceRange.min, priceRange.max], we can map linearly
    
    const minPrice = priceRange.min
    const maxPrice = priceRange.max
    const priceSpan = maxPrice - minPrice
    
    if (priceSpan === 0) return null
    
    // Map price to Y coordinate - simple linear mapping
    // In SVG, Y=0 is top, so we need to invert the mapping
    const mapPriceToY = (price: number, chartY: number, chartHeight: number) => {
      const normalizedPrice = (price - minPrice) / priceSpan // 0 to 1
      return chartY + chartHeight * (1 - normalizedPrice) // Invert for SVG coordinates
    }
    
    // Now with YAxis domain [0,1] and dummy dataKey, we have full control
    // Map prices to 0-1 range, then to screen coordinates
    
    const priceToRatio = (price: number) => (price - minPrice) / priceSpan
    
    // Y coordinates (inverted for SVG - 0 is top)
    const highY = y + height * (1 - priceToRatio(high))
    const lowY = y + height * (1 - priceToRatio(low))
    const openY = y + height * (1 - priceToRatio(open))
    const closeY = y + height * (1 - priceToRatio(close))
    
    // Debug what we're calculating
    console.log('Direct coordinate mapping:', {
      date: payload.date,
      prices: { high, low, open, close, minPrice, maxPrice, priceSpan },
      coordinates: { highY, lowY, openY, closeY },
      rechartsArea: { y, height },
      rechartsProps: { x, y, width, height }
    })
    
    // Body coordinates
    const bodyTop = Math.min(openY, closeY)
    const bodyBottom = Math.max(openY, closeY)
    const bodyHeight = Math.max(bodyBottom - bodyTop, 2) // Minimum 2px height
    
    // Candle dimensions
    const candleWidth = Math.max(width * 0.7, 8)
    const candleX = x + (width - candleWidth) / 2
    const wickX = x + width / 2
    
    return (
      <g>
        {/* Upper wick - from high to top of body */}
        <line
          x1={wickX}
          y1={highY}
          x2={wickX}
          y2={bodyTop}
          stroke={isGreen ? "#22c55e" : "#ef4444"}
          strokeWidth={1}
        />
        {/* Lower wick - from bottom of body to low */}
        <line
          x1={wickX}
          y1={bodyBottom}
          x2={wickX}
          y2={lowY}
          stroke={isGreen ? "#22c55e" : "#ef4444"}
          strokeWidth={1}
        />
        {/* Candle body */}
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



  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Candlestick Chart</h3>
          <p className="text-sm text-muted-foreground">
            Showing {chartData.length} of {data.length} periods 
            {startIndex > 0 && ` (offset: ${startIndex})`}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Chart Controls */}
          <div className="flex items-center gap-2 border-r border-border pr-4">
            <Button
              variant="outline"
              size="sm"
              onClick={zoomIn}
              disabled={zoomLevel <= 10}
              className="h-8 w-8 p-0"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={zoomOut}
              disabled={zoomLevel >= data.length}
              className="h-8 w-8 p-0"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={resetView}
              className="h-8 w-8 p-0"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2 ml-2">
              <Hand className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Drag to pan</span>
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm bg-chart-2" />
              <span className="text-muted-foreground">Bullish</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm bg-destructive" />
              <span className="text-muted-foreground">Bearish</span>
            </div>

          </div>
        </div>
      </div>
      <div 
        className={`${isDragging ? 'cursor-grabbing' : 'cursor-grab'} select-none`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={chartData} margin={{ top: 20, right: 40, left: 60, bottom: 40 }} barCategoryGap="10%">
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.6} />
          <XAxis
            dataKey="date"
            stroke="#9ca3af"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            interval={Math.max(Math.floor(chartData.length / 6), 1)}
            minTickGap={50}
          />
          <YAxis
            domain={[0, 1]}
            stroke="#9ca3af"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => {
              // Map back to actual prices for display
              const actualPrice = priceRange.min + (value * (priceRange.max - priceRange.min))
              if (actualPrice < 10) return actualPrice.toFixed(4) // Forex style
              else return `$${actualPrice.toFixed(2)}` // Stock/crypto style
            }}
            tickCount={8}
            type="number"
          />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#6b7280", strokeWidth: 1 }} />
            <Bar dataKey="dummy" fill="transparent" shape={<CandleShape />} maxBarSize={60} />

          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
