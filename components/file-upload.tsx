"use client"

import type React from "react"

import { useCallback, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, FileText, Download, MousePointer } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileUploadProps {
  onDataLoaded: (data: any[]) => void
}

export function FileUpload({ onDataLoaded }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const parseCSV = (text: string): any[] => {
    const lines = text.trim().split("\n")
    if (lines.length < 2) {
      throw new Error("CSV file must contain headers and at least one data row")
    }

    const rawHeaders = lines[0].split(",").map((h) => h.trim())
    const headers = rawHeaders.map((h) => h.toLowerCase().replace(/\s+/g, '')) // Remove all whitespace

    // Map various column name variations to standard names
    const columnMapping: { [key: string]: string } = {
      'date': 'date',
      'time': 'time', // Will be ignored for now
      'open': 'open',
      'high': 'high',
      'low': 'low',
      'close': 'close',
      'volume': 'volume'
    }

    // Find required columns with flexible matching
    const requiredColumns = ["date", "open", "high", "low", "close"]
    const columnIndices: { [key: string]: number } = {}
    
    requiredColumns.forEach(reqCol => {
      const foundIndex = headers.findIndex(header => 
        header === reqCol || 
        header.includes(reqCol) ||
        reqCol.includes(header)
      )
      if (foundIndex === -1) {
        throw new Error(`Missing required column: ${reqCol}. Found columns: ${rawHeaders.join(", ")}`)
      }
      columnIndices[reqCol] = foundIndex
    })

    // Find volume column (optional)
    const volumeIndex = headers.findIndex(header => header.includes('volume'))
    if (volumeIndex !== -1) {
      columnIndices['volume'] = volumeIndex
    }

    const data = []
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim())
      if (values.length < Math.max(...Object.values(columnIndices))) continue

      const row: any = {}
      
      // Handle date - convert from various formats
      let dateValue = values[columnIndices['date']]
      if (dateValue.includes('.')) {
        // Convert 2011.11.10 to 2011-11-10
        dateValue = dateValue.replace(/\./g, '-')
      }
      row.date = dateValue

      // Parse numeric values
      row.open = Number.parseFloat(values[columnIndices['open']])
      row.high = Number.parseFloat(values[columnIndices['high']])
      row.low = Number.parseFloat(values[columnIndices['low']])
      row.close = Number.parseFloat(values[columnIndices['close']])
      
      if (columnIndices['volume'] !== undefined) {
        row.volume = Number.parseFloat(values[columnIndices['volume']]) || 0
      } else {
        row.volume = 0
      }

      // Validate the data
      if (!isNaN(row.open) && !isNaN(row.high) && !isNaN(row.low) && !isNaN(row.close)) {
        data.push(row)
      }
    }

    return data
  }

  const handleFile = useCallback(
    async (file: File) => {
      setError(null)
      setIsProcessing(true)
      setFileName(file.name)

      try {
        const text = await file.text()
        const data = parseCSV(text)

        if (data.length === 0) {
          throw new Error("No valid data found in CSV file")
        }

        onDataLoaded(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to process file")
        setFileName(null)
      } finally {
        setIsProcessing(false)
      }
    },
    [onDataLoaded],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)

      const file = e.dataTransfer.files[0]
      if (file && file.name.endsWith(".csv")) {
        handleFile(file)
      } else {
        setError("Please upload a CSV file")
      }
    },
    [handleFile],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        handleFile(file)
      }
    },
    [handleFile],
  )

  const handleExampleFileDrop = useCallback(async () => {
    try {
      setIsProcessing(true)
      setError(null)
      
      const response = await fetch('/GBPUSD1440.csv')
      const text = await response.text()
      
      // Create a blob and file object to simulate file upload
      const blob = new Blob([text], { type: 'text/csv' })
      const file = new File([blob], 'GBPUSD1440.csv', { type: 'text/csv' })
      
      await handleFile(file)
    } catch (error) {
      console.error('Error loading example file:', error)
      setError('Failed to load example file. Please try again.')
      setIsProcessing(false)
    }
  }, [handleFile])

  const handleDownloadExample = () => {
    const link = document.createElement('a')
    link.href = '/GBPUSD1440.csv'
    link.download = 'GBPUSD1440.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="flex min-h-[calc(100vh-200px)] items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        <div className="text-center mb-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
            <Upload className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Upload Your Trading Data</h2>
          <p className="text-lg text-muted-foreground mt-2">Upload any market history — from forex to crypto</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Upload Area */}
          <Card className="p-8">
            <div className="flex flex-col items-center gap-6 text-center">
              <h3 className="text-xl font-semibold text-foreground">Upload Your File</h3>
              <div className="w-full space-y-4">
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={cn(
                    "flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-8 transition-all",
                    isDragging
                      ? "border-primary bg-primary/5"
                      : "border-border bg-muted/30 hover:border-primary hover:bg-muted/50",
                    isProcessing && "opacity-50 pointer-events-none",
                  )}
                >
                  {fileName ? (
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-primary" />
                      <div className="text-left">
                        <p className="text-sm font-medium text-foreground">{fileName}</p>
                        <p className="text-xs text-muted-foreground">
                          {isProcessing ? "Processing..." : "Ready to analyze"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="h-12 w-12 text-muted-foreground" />
                      <div className="space-y-1 text-center">
                        <p className="text-sm font-medium text-foreground">Drag and drop your CSV file here</p>
                        <p className="text-xs text-muted-foreground">or click to browse</p>
                      </div>
                    </>
                  )}
                  <input
                    type="file"
                    accept=".csv"
                    className="hidden"
                    id="file-upload"
                    onChange={handleFileInput}
                    disabled={isProcessing}
                  />
                  <label htmlFor="file-upload">
                    <Button asChild disabled={isProcessing}>
                      <span>{fileName ? "Choose Different File" : "Choose File"}</span>
                    </Button>
                  </label>
                </div>
                {error && <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
                <div className="space-y-2 text-xs text-muted-foreground text-left">
                  <p className="font-medium">Required CSV format:</p>
                  <p>Columns: date, open, high, low, close (volume optional)</p>
                  <p>Example: 2024-01-01,100.5,102.3,99.8,101.2,1000000</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Example File Area */}
          <Card className="p-8">
            <div className="flex flex-col items-center gap-6 text-center">
              <h3 className="text-xl font-semibold text-foreground">Try Example File</h3>
              <div className="w-full space-y-4">
                <div 
                  className="flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30 p-8 transition-all hover:border-orange-300 hover:bg-orange-100 dark:hover:border-orange-700 dark:hover:bg-orange-950/50"
                >
                  <FileText className="h-12 w-12 text-orange-500" />
                  <div className="space-y-1 text-center">
                    <p className="text-sm font-medium text-foreground">GBPUSD 1440 Min Data</p>
                    <p className="text-xs text-muted-foreground">Sample GBP/USD forex data with 1440-minute timeframe</p>
                    <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">Perfect for testing strategies!</p>
                  </div>
                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleExampleFileDrop}
                      disabled={isProcessing}
                      className="border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800 dark:border-orange-800 dark:text-orange-400 dark:hover:bg-orange-950/50"
                    >
                      <MousePointer className="h-4 w-4 mr-2" />
                      Use This File
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={handleDownloadExample}
                      className="text-orange-700 hover:bg-orange-50 hover:text-orange-800 dark:text-orange-400 dark:hover:bg-orange-950/50"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
                <div className="space-y-2 text-xs text-muted-foreground text-left">
                  <p className="font-medium text-orange-600 dark:text-orange-400">What's included:</p>
                  <p>• Historical GBP/USD price data</p>
                  <p>• OHLC format (Open, High, Low, Close)</p>
                  <p>• 1440-minute timeframe (daily candles)</p>
                  <p>• Ready for backtesting strategies</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
