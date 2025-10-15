# QuantAI Lab 🚀

An AI-powered trading strategy backtesting platform that allows you to upload historical market data, describe trading strategies in plain English, and get detailed backtesting results with AI analysis.

## Features

- **File Upload**: Drag & drop or click to upload CSV files with OHLCV market data
- **Interactive Charts**: Real-time candlestick charts of your uploaded data
- **AI Strategy Chat**: Describe trading strategies in natural language and get AI-powered analysis
- **Embedded Strategies**: Quick-test pre-built strategies like MA crossovers, RSI thresholds, etc.
- **Detailed Results**: Complete backtesting results with PnL charts, drawdown analysis, Sharpe ratio, win rates, and more
- **AI Analysis**: Get insights on why strategies worked/failed and suggestions for improvement

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm
- DeepSeek API key (optional, for full AI features)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```

3. Create a `.env.local` file and add your DeepSeek API key:
   ```
   DEEPSEEK_API_KEY=your_deepseek_api_key_here
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Getting a DeepSeek API Key

1. Visit [https://platform.deepseek.com/](https://platform.deepseek.com/)
2. Sign up for an account
3. Navigate to API Keys section
4. Create a new API key
5. Add it to your `.env.local` file

**Note**: The app works without an API key but will show demo responses instead of real AI analysis.

## Usage

### 1. Upload Data
- Use the file upload area to drag & drop or select a CSV file
- CSV should contain columns: Date, Open, High, Low, Close, Volume
- Sample data file is provided: `sample-data.csv`

### 2. View Chart
- Once uploaded, your data will be displayed as a candlestick chart
- Hover over candles to see OHLCV details

### 3. Choose Analysis Method

#### AI Chat Interface
- Click "Chat with AI" 
- Describe your trading strategy in plain English
- Examples:
  - "Buy when price crosses above 50-day moving average, sell when it crosses below"
  - "Buy when RSI is below 30, sell when RSI is above 70"
  - "Buy after 3 consecutive green candles, sell after 2 red candles"
- The AI will analyze, code, and backtest your strategy
- Get detailed results and AI insights

#### Embedded Strategies
- Click "Use Embedded Strategies"
- Choose from pre-built strategies:
  - Moving Average Crossover
  - RSI Threshold
  - Momentum strategies  
  - Breakout patterns
  - ARMA-based signals
- Get instant backtesting results

### 4. Analyze Results
- View comprehensive backtesting metrics
- Examine PnL charts and equity curves
- Check drawdown periods
- Review individual trades
- Read AI analysis and recommendations

## Sample Data Format

Your CSV file should follow this format:

```csv
Date,Open,High,Low,Close,Volume
2024-01-01,100.00,102.50,99.50,101.25,1000000
2024-01-02,101.25,103.00,100.75,102.10,1100000
...
```

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI Components**: Radix UI, Tailwind CSS
- **Charts**: Recharts
- **AI Integration**: DeepSeek API
- **Styling**: Tailwind CSS with custom themes

## Development

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start development server
npm run dev

# Build for production
npm run build

# Start production server  
npm start
```

## Troubleshooting

### Common Issues

1. **Dependency conflicts**: Use `--legacy-peer-deps` flag when installing
2. **Missing react-is**: Install with `npm install react-is --legacy-peer-deps`
3. **API key not working**: Ensure key is correctly set in `.env.local`
4. **CSV upload issues**: Check file format matches expected OHLCV structure

### Error Messages

- "DeepSeek API key not configured": Add your API key to `.env.local`
- "Failed to get AI response": Check API key validity and internet connection
- Module not found errors: Run `npm install --legacy-peer-deps`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

If you encounter issues:
1. Check this README
2. Verify your API key setup
3. Check the browser console for errors
4. Create an issue in the repository

---

Happy trading! 📈