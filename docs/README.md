# Indian Mutual Fund Portfolio Tracker

A comprehensive web application to track and analyze your Indian mutual fund investments with performance metrics, XIRR calculations, and benchmark comparisons against Nifty 50.

## Features

- 📊 **Portfolio Dashboard**: View total invested amount, current value, returns, and XIRR
- 💼 **Holdings Management**: Track all your mutual fund holdings with scheme-wise breakdown
- 📈 **Performance Analysis**: Compare your portfolio performance against Nifty 50 benchmark
- 🎯 **Advanced Metrics**: Calculate Alpha and Beta for risk-adjusted performance
- 💾 **Local Storage**: All data stored locally in your browser (no backend required)
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Data Source**: [MFapi.in](https://api.mfapi.in/mf) (Free, no authentication required)

## Getting Started

### Prerequisites

- Node.js 18+ and npm installed
- Modern web browser

### Installation

1. Navigate to the project directory:
```bash
cd mf-portfolio
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Adding a Transaction

1. Click the **"Add Transaction"** button on the dashboard
2. Enter the **Scheme Code** (e.g., 119551 for HDFC Top 100)
3. Click **"Fetch"** to auto-fill the scheme name
4. Select the **Transaction Date**
5. Either:
   - Enter **NAV** and **Units**, or
   - Enter **NAV** and **Amount**, or
   - Enter **Units** and **Amount**
   - Or click **"Auto-fetch"** to get NAV for the selected date
6. Click **"Save Transaction"**

### Finding Scheme Codes

You can find mutual fund scheme codes from:
- [AMFI Website](https://www.amfiindia.com/net-asset-value/nav-history)
- Search on [MFapi.in](https://www.mfapi.in/mf)

**Popular Scheme Codes:**
- HDFC Top 100 Fund: `119551`
- SBI Bluechip Fund: `125497`
- ICICI Prudential Bluechip Fund: `120503`
- Axis Bluechip Fund: `120503`

### Viewing Performance

1. Click the **"Performance"** button on the dashboard
2. Select a time period: 1Y, 3Y, 5Y, or MAX
3. View the comparison chart and metrics:
   - **Alpha**: Excess return compared to benchmark
   - **Beta**: Volatility relative to market (>1 = more volatile, <1 = less volatile)
   - **Portfolio Return**: Your total return for the selected period
   - **Benchmark Return**: Nifty 50 return for the same period

## Key Metrics Explained

### XIRR (Extended Internal Rate of Return)
- Annualized return considering the timing and amount of all investments
- More accurate than simple returns for SIPs and multiple investments

### Absolute Return
- Simple percentage return: (Current Value - Invested) / Invested × 100
- Good for comparing short-term performance

### Alpha
- Measures excess return over the expected return (based on Beta and benchmark)
- Positive Alpha = outperforming the benchmark
- Formula: Portfolio Return - (Risk Free Rate + Beta × (Market Return - Risk Free Rate))

### Beta
- Measures volatility relative to the market (Nifty 50)
- Beta = 1: Same volatility as market
- Beta > 1: More volatile than market
- Beta < 1: Less volatile than market

## Data Storage

All data is stored locally in your browser's LocalStorage. This means:
- ✅ No server required
- ✅ Data stays on your device
- ✅ Fast and private
- ⚠️ Data is not backed up (export/import feature coming soon)
- ⚠️ Clearing browser data will delete your portfolio

## API Information

This app uses the free [MFapi.in](https://api.mfapi.in/mf) API which provides:
- Historical NAV data for all Indian mutual funds
- Daily updates
- No authentication required
- No rate limits for reasonable use

**Note**: The API returns NAV history in reverse chronological order (latest first).

## Development

### Project Structure

```
mf-portfolio/
├── app/
│   ├── page.tsx              # Dashboard page
│   ├── performance/
│   │   └── page.tsx          # Performance analysis page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── TransactionForm.tsx   # Add transaction dialog
│   ├── PortfolioSummary.tsx  # Portfolio metrics cards
│   ├── HoldingsTable.tsx     # Holdings table
│   └── PerformanceChart.tsx  # Performance comparison chart
├── lib/
│   ├── api.ts               # API service functions
│   ├── storage.ts           # LocalStorage utilities
│   ├── calculations.ts      # Financial calculations
│   ├── constants.ts         # App constants
│   └── utils.ts             # Utility functions
└── types/
    └── portfolio.ts         # TypeScript interfaces
```

### Building for Production

```bash
npm run build
npm run start
```

### Deployment

The app can be deployed to:
- **Vercel**: `vercel deploy` (recommended for Next.js)
- **Netlify**: Connect your Git repository
- **Any static hosting**: Export with `npm run build` and serve the `out` directory

## Future Enhancements

- [ ] Export/Import portfolio data (CSV/JSON)
- [ ] Multiple portfolios support
- [ ] SIP calculator
- [ ] Dividend tracking
- [ ] Tax harvesting suggestions
- [ ] Asset allocation visualization
- [ ] Goal tracking
- [ ] Backend with database (PostgreSQL/SQLite)
- [ ] User authentication
- [ ] Mobile app (React Native)

## Limitations

- **Day Change**: Currently shows 0 (requires fetching previous day's NAV)
- **API Rate Limits**: Be mindful when making many requests
- **Scheme Search**: Manual entry of scheme codes (search feature coming soon)
- **Data Backup**: No automatic backup (export feature coming soon)

## License

This project is built for personal use. Feel free to modify and use as needed.

## Support

For issues or questions:
- Check the [MFapi.in documentation](https://www.mfapi.in/)
- Review the code comments for implementation details
- Verify scheme codes on AMFI website

## Acknowledgments

- [MFapi.in](https://www.mfapi.in/) for providing free mutual fund data
- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Recharts](https://recharts.org/) for charting library
- Indian mutual fund investors community

---

**Disclaimer**: This application is for informational purposes only. Always consult with a financial advisor before making investment decisions.
