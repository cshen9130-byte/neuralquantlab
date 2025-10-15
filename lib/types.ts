export interface OHLCVData {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

export interface BacktestResult {
  trades: Trade[]
  metrics: BacktestMetrics
  equityCurve: EquityPoint[]
  pnlData: PnLPoint[]
  drawdownData: DrawdownPoint[]
}

export interface Trade {
  entryDate: string
  exitDate: string
  entryPrice: number
  exitPrice: number
  position: "long" | "short"
  pnl: number
  pnlPercent: number
}

export interface BacktestMetrics {
  totalReturn: number
  sharpeRatio: number
  maxDrawdown: number
  winRate: number
  totalTrades: number
  profitFactor: number
  avgWin: number
  avgLoss: number
}

export interface EquityPoint {
  date: string
  equity: number
}

export interface PnLPoint {
  date: string
  pnl: number
  cumulative: number
}

export interface DrawdownPoint {
  date: string
  drawdown: number
}
