# Mutual Fund Portfolio Analyzer

A comprehensive Next.js application for tracking, analyzing, and optimizing your Indian mutual fund portfolio.

## Features

### 📊 Portfolio Dashboard
- Real-time portfolio valuation using MFapi.in
- Holdings breakdown with current NAV and returns
- Day change tracking and absolute returns
- XIRR (Extended Internal Rate of Return) calculation

### 📈 Performance Analysis
- Portfolio vs Benchmark comparison charts
- Historical growth visualization
- Multiple time period analysis (1Y, 3Y, 5Y, YTD)

### 🎯 Alpha Analysis
- Fund-wise alpha calculation (excess return vs benchmark)
- Automatic benchmark mapping based on fund category
- Categorization into Outperformers, Neutral, and Underperformers
- Links to external sources (Value Research, MoneyControl) for verification

### 🤖 AI-Powered Recommendations
- Portfolio allocation analysis by market cap category
- Diversification gap detection
- Better-performing fund alternatives for underperformers
- Portfolio health score (0-100)
- Risk profile-based recommendations (Conservative, Moderate, Aggressive)

### 📥 CAS Import
- Import transactions from CAMS Consolidated Account Statement (PDF)
- Password-protected PDF support
- Opening balance import with historical NAV lookup
- Duplicate transaction detection

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **UI**: React 19, Tailwind CSS, shadcn/ui components
- **Charts**: Recharts
- **PDF Parsing**: Python microservice with casparser
- **Data Source**: MFapi.in (free API for Indian mutual fund NAVs)

## Project Structure

```
mf-portfolio/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Dashboard
│   ├── performance/       # Performance analysis page
│   ├── alpha/             # Alpha analysis page
│   ├── recommendations/   # AI recommendations page
│   └── api/               # API routes
│
├── components/            # React components
│   ├── ui/               # shadcn/ui base components
│   ├── HoldingsTable.tsx # Portfolio holdings display
│   ├── PerformanceChart.tsx
│   ├── AlphaBarChart.tsx
│   ├── FundAlphaCard.tsx
│   ├── RecommendationCard.tsx
│   └── ...
│
├── lib/                   # Core business logic
│   ├── config/           # Configuration constants
│   ├── services/         # Business logic services
│   │   ├── api.ts        # MFapi.in integration
│   │   ├── storage.ts    # LocalStorage management
│   │   ├── nav-cache.ts  # NAV caching layer
│   │   ├── benchmark-mapping.ts
│   │   ├── alpha-calculator.ts
│   │   └── recommendation-engine.ts
│   ├── utils/            # Utility functions
│   │   ├── calculations.ts  # Financial calculations
│   │   └── external-links.ts
│   └── hooks/            # React hooks
│
├── types/                 # TypeScript type definitions
│   └── portfolio.ts
│
├── tests/                 # Unit tests (Vitest)
│   ├── services/
│   └── utils/
│
├── python-cas-parser/     # Python microservice for PDF parsing
│   ├── main.py
│   └── requirements.txt
│
└── docs/                  # Documentation
```

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+ (for CAS import feature)
- npm or yarn

### Installation

1. **Clone and install dependencies**
   ```bash
   cd mf-portfolio
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **(Optional) Set up Python CAS parser service**
   ```bash
   cd python-cas-parser
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```

### Running Tests

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Run with coverage
npm run test:coverage
```

## Key Services

### API Service (`lib/services/api.ts`)
Handles all communication with MFapi.in:
- Rate limiting (max 3 concurrent requests)
- Retry logic with exponential backoff
- 30-second timeout
- Graceful degradation on failures

### NAV Cache (`lib/services/nav-cache.ts`)
Caches NAV data in localStorage:
- Latest NAV: 15-minute TTL
- Historical NAV: 1-hour TTL
- Stale data detection (7-day threshold)
- Cache hit/miss logging

### Benchmark Mapping (`lib/services/benchmark-mapping.ts`)
Maps funds to appropriate benchmark indices:
1. Specific fund mapping (scheme code → benchmark)
2. Category-based mapping (AMFI category → benchmark)
3. Name-based detection (fund name patterns → benchmark)

### Alpha Calculator (`lib/services/alpha-calculator.ts`)
Calculates risk-adjusted returns:
- Alpha (excess return over expected)
- Beta (volatility relative to benchmark)
- Batch processing for efficiency
- Common date alignment for statistical accuracy

### Recommendation Engine (`lib/services/recommendation-engine.ts`)
Generates portfolio insights:
- Allocation analysis vs ideal targets
- Missing category detection
- Better alternative suggestions
- Portfolio health scoring

## Financial Calculations

### XIRR (Extended Internal Rate of Return)
Uses Newton-Raphson method to calculate the annualized return considering irregular cash flows (SIPs, lump sums).

### Alpha (Jensen's Alpha)
```
Alpha = Portfolio Return - Expected Return
Expected Return = Risk-Free Rate + Beta × (Benchmark Return - Risk-Free Rate)
```

### Beta
```
Beta = Covariance(Portfolio, Benchmark) / Variance(Benchmark)
```

## Data Sources

- **NAV Data**: [MFapi.in](https://www.mfapi.in/) - Free API for Indian mutual fund NAVs
- **Fund List**: AMFI India daily NAV file
- **Benchmark Indices**: Nifty 50, Nifty 500, Nifty Midcap 150, Nifty Smallcap 250

## Limitations

- NAV data from MFapi.in may be delayed by 1-2 days
- Historical data availability varies by fund
- No real-time intraday NAV updates
- CAS import requires the Python microservice

## Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for new features
4. Submit a pull request

## License

MIT License - see LICENSE file for details.
