# Getting Started with Your Mutual Fund Portfolio Tracker

Congratulations! Your Indian Mutual Fund Portfolio Tracker application is now fully set up and ready to use.

## What Has Been Built

Your application includes:

### ✅ Complete Features
1. **Dashboard Page** - View portfolio summary with XIRR, returns, and holdings table
2. **Transaction Management** - Add mutual fund purchases with auto-fetch NAV capability
3. **Performance Analysis** - Compare portfolio vs Nifty 50 with Alpha/Beta metrics
4. **Responsive Design** - Works on both desktop and mobile devices
5. **Local Storage** - All data saved locally in your browser

### 📂 Project Structure

```
mf-portfolio/
├── app/
│   ├── page.tsx                 # Main dashboard
│   ├── performance/page.tsx     # Performance analysis
│   ├── layout.tsx               # Root layout
│   └── globals.css              # Global styles
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── TransactionForm.tsx      # Add transaction dialog
│   ├── PortfolioSummary.tsx     # Portfolio metrics cards
│   ├── HoldingsTable.tsx        # Holdings table
│   ├── PerformanceChart.tsx     # Performance chart
│   ├── ErrorBoundary.tsx        # Error handling
│   └── LoadingSpinner.tsx       # Loading states
├── lib/
│   ├── api.ts                   # MFapi.in service
│   ├── storage.ts               # LocalStorage utilities
│   ├── calculations.ts          # XIRR, Alpha, Beta
│   ├── constants.ts             # App constants
│   └── utils.ts                 # Utility functions
└── types/
    └── portfolio.ts             # TypeScript interfaces
```

## How to Run

### Development Mode

```bash
cd mf-portfolio
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
npm run build
npm run start
```

## Quick Usage Guide

### 1. Add Your First Transaction

1. Click "Add Transaction" button
2. Enter scheme code (e.g., `119551` for HDFC Top 100)
3. Click "Fetch" to get the fund name
4. Select transaction date
5. Click "Auto-fetch" to get NAV for that date (or enter manually)
6. Enter either:
   - Units + Amount (NAV calculated)
   - Units + NAV (Amount calculated)
   - Amount + NAV (Units calculated)
7. Click "Save Transaction"

### 2. View Dashboard

- See total invested, current value, returns, and XIRR
- Holdings table shows each fund with its performance
- All metrics update automatically

### 3. Analyze Performance

1. Click "Performance" button
2. Select time period (1Y, 3Y, 5Y, MAX)
3. View:
   - Comparison chart (Portfolio vs Nifty 50)
   - Alpha (excess return)
   - Beta (volatility measure)
   - Returns for both portfolio and benchmark

## Popular Mutual Fund Scheme Codes

To get started quickly, here are some popular fund scheme codes:

- **HDFC Top 100 Fund**: `119551`
- **SBI Bluechip Fund**: `125497`
- **ICICI Prudential Bluechip Fund**: `120503`
- **Axis Bluechip Fund**: `120716`
- **Parag Parikh Flexi Cap**: `122639`

Find more scheme codes at:
- [AMFI Website](https://www.amfiindia.com/net-asset-value/nav-history)
- [MFapi.in](https://www.mfapi.in/mf)

## Tech Stack Used

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Date Handling**: date-fns
- **Data Source**: MFapi.in (Free API, no auth required)

## Key Features Explained

### XIRR (Extended Internal Rate of Return)
- Calculates annualized return considering timing of investments
- Uses Newton-Raphson iterative method
- More accurate than simple returns for multiple investments

### Alpha & Beta
- **Beta**: Measures volatility vs market (>1 = more volatile)
- **Alpha**: Excess return over expected return
- Calculated using Nifty 50 as benchmark
- Risk-free rate: 6.5% (India 10Y Bond Yield)

### Portfolio Calculations
- Aggregate holdings by scheme code
- Fetch real-time NAV from MFapi.in
- Calculate returns, day changes, and performance

## Important Notes

### Data Storage
- All data stored in browser's LocalStorage
- Data persists across sessions
- Clearing browser data will delete portfolio
- Export/import feature coming soon

### API Usage
- Uses free MFapi.in API
- No authentication required
- Daily NAV updates
- Historical data available

### Limitations
- Day change currently shows 0 (requires additional API calls)
- Manual scheme code entry (search coming soon)
- No data backup (export feature planned)

## Next Steps

### Immediate Enhancements You Can Make
1. Add export/import functionality for backup
2. Implement scheme search feature
3. Add day change calculation (fetch previous day NAV)
4. Create SIP calculator
5. Add dividend tracking

### Future Expansion
1. Backend with PostgreSQL/SQLite
2. User authentication (NextAuth)
3. Multiple portfolios
4. Goal tracking
5. Tax harvesting suggestions
6. Asset allocation charts
7. Mobile app (React Native)

## Troubleshooting

### Build Issues
If you encounter build issues:
```bash
rm -rf .next node_modules
npm install
npm run build
```

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

### API Not Working
- Check internet connection
- Verify scheme code is correct
- MFapi.in may be down (check their website)

## Deployment Options

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
1. Push code to GitHub
2. Connect repository to Netlify
3. Deploy

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

## Support

For issues:
1. Check the README.md file
2. Review console for errors
3. Verify scheme codes on AMFI website
4. Check MFapi.in documentation

## Security & Privacy

- All data stored locally
- No backend or database
- No user tracking
- No third-party analytics
- API calls only to MFapi.in

## Contributing

Feel free to:
- Fork the repository
- Add new features
- Fix bugs
- Improve documentation
- Share with others

## Disclaimer

This application is for informational purposes only. Always consult with a certified financial advisor before making investment decisions. Past performance does not guarantee future results.

---

**Enjoy tracking your mutual fund portfolio!** 🚀

For any questions or improvements, feel free to modify the code to suit your needs.

