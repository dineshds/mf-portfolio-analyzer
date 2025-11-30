# Indian Mutual Fund Portfolio Tracker

A comprehensive web application to track and analyze your Indian Mutual Fund investments with real-time NAV updates, performance metrics, and benchmark comparisons.

## 🚀 Features

- **Portfolio Management**: Add, edit, and track multiple mutual fund investments
- **Real-time NAV Updates**: Automatic fetching from MFapi.in
- **Performance Analytics**: XIRR, Alpha, Beta, and absolute returns
- **Smart Benchmarking**: Category-appropriate benchmark comparisons
- **Fund Search**: 10,000+ Indian mutual funds from AMFI
- **Performance Charts**: Visual comparison with market indices
- **Responsive Design**: Works on mobile and desktop

---

## 📁 Project Structure

```
mf-portfolio/
├── app/                          # Next.js 14 App Router
│   ├── api/                      # API Routes
│   │   └── amfi/                 # AMFI data proxy (CORS fix)
│   ├── performance/              # Performance analysis page
│   ├── page.tsx                  # Main dashboard
│   └── layout.tsx                # Root layout
│
├── components/                   # React Components
│   ├── ui/                       # shadcn/ui components
│   ├── ErrorBoundary.tsx         # Error handling
│   ├── FundSearchCombobox.tsx    # Fund search/select
│   ├── HoldingsTable.tsx         # Portfolio holdings table
│   ├── PerformanceChart.tsx      # Recharts visualization
│   ├── PortfolioSummary.tsx      # Metrics cards
│   └── TransactionForm.tsx       # Add transaction dialog
│
├── lib/                          # Core Business Logic
│   ├── config/                   # Configuration & Constants
│   │   ├── constants.ts          # App-wide constants
│   │   └── index.ts              # Config barrel export
│   │
│   ├── services/                 # Business Logic & APIs
│   │   ├── api.ts                # MFapi.in integration
│   │   ├── storage.ts            # LocalStorage CRUD
│   │   ├── fund-list.ts          # Fund data & search
│   │   ├── benchmark-mapping.ts  # Dynamic benchmarks
│   │   └── index.ts              # Services barrel export
│   │
│   ├── utils/                    # Pure Utility Functions
│   │   ├── calculations.ts       # Financial calculations
│   │   ├── utils.ts              # General utilities
│   │   └── index.ts              # Utils barrel export
│   │
│   ├── hooks/                    # Custom React Hooks
│   │   ├── fund-cache.ts         # AMFI data caching
│   │   └── index.ts              # Hooks barrel export
│   │
│   └── index.ts                  # Main library export
│
├── types/                        # TypeScript Definitions
│   └── portfolio.ts              # Core data types
│
├── docs/                         # Documentation
│   ├── README.md                 # Main documentation
│   ├── GETTING_STARTED.md        # Quick start guide
│   ├── DYNAMIC_BENCHMARK_FEATURE.md
│   ├── FUND_SELECTOR_FEATURE.md
│   ├── CORS_FIX.md
│   └── ...
│
├── public/                       # Static Assets
│
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── tailwind.config.ts            # Tailwind CSS config
└── next.config.ts                # Next.js config
```

---

## 🏗️ Architecture & Design Patterns

### **Separation of Concerns**

1. **`app/`**: Routing, pages, and API endpoints (Next.js App Router)
2. **`components/`**: Presentational components (UI-focused)
3. **`lib/`**: Business logic and data management (Framework-agnostic)
4. **`types/`**: Type definitions (Shared across app)

### **Modular Organization**

#### **`lib/config/`** - Configuration Layer
- Application constants
- Environment variables
- Global configuration

#### **`lib/services/`** - Service Layer
- External API integration (MFapi.in, AMFI)
- Data persistence (LocalStorage)
- Business logic (benchmarks, fund search)

#### **`lib/utils/`** - Utility Layer
- Pure functions
- Financial calculations (XIRR, Alpha, Beta)
- Helper functions

#### **`lib/hooks/`** - Hooks Layer
- Custom React hooks
- State management
- Data caching

### **Barrel Exports**
Clean imports using `index.ts` files:
```typescript
// Instead of:
import { fetchFundDetails } from "@/lib/services/api";
import { calculateXIRR } from "@/lib/utils/calculations";
import { NIFTY_50_SCHEME_CODE } from "@/lib/config/constants";

// Use:
import { fetchFundDetails, calculateXIRR, NIFTY_50_SCHEME_CODE } from "@/lib";
```

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Data Storage**: LocalStorage (MVP)
- **API**: MFapi.in (Mutual Fund NAV data)
- **Fund Data**: AMFI (Association of Mutual Funds in India)

---

## 📦 Installation

```bash
# Clone the repository
git clone <repo-url>
cd mf-portfolio

# Install dependencies
npm install

# Run development server
npm run dev

# Open browser
open http://localhost:3000
```

---

## 🚀 Usage

### **1. Add Transactions**
- Click "Add Transaction"
- Search for your fund (10,000+ funds available)
- Enter date, amount, and NAV
- Save

### **2. View Dashboard**
- See total invested, current value, returns
- View XIRR (annualized returns)
- Check daily gains/losses
- Browse holdings table

### **3. Analyze Performance**
- Navigate to Performance page
- Select fund or entire portfolio
- Choose time period (1Y, 3Y, 5Y, MAX)
- View Alpha, Beta, and returns vs benchmark
- Compare with appropriate index (not just Nifty 50!)

---

## 🎯 Key Features Explained

### **Smart Benchmark Mapping**
Each fund is compared against its appropriate benchmark:
- **Large Cap** → Nifty 50
- **Mid Cap** → Nifty Midcap 150
- **Small Cap** → Nifty Smallcap 250
- **Flexi/Multi Cap** → Nifty 500
- **Portfolio** → Nifty 500 (broad market)

### **XIRR Calculation**
Extended Internal Rate of Return using Newton-Raphson method for accurate annualized returns accounting for irregular cash flows.

### **Alpha & Beta**
- **Alpha**: Excess return vs benchmark (risk-adjusted)
- **Beta**: Volatility relative to market
- Risk-free rate: 6.5% (India 10Y Bond Yield)

### **Real-time NAV**
Fetches latest NAV from MFapi.in for accurate current valuations.

### **AMFI Integration**
- 10,000+ Indian mutual funds
- Daily cache for performance
- Falls back to local list if offline

---

## 📊 Data Flow

```
User Action
    ↓
Component (UI)
    ↓
Service Layer (lib/services)
    ↓
External API / LocalStorage
    ↓
Utility Functions (lib/utils)
    ↓
Display Results
```

---

## 🧪 Development

### **Build**
```bash
npm run build
```

### **Lint**
```bash
npm run lint
```

### **Type Check**
```bash
npx tsc --noEmit
```

---

## 📝 Code Standards

### **Naming Conventions**
- **Components**: PascalCase (`TransactionForm.tsx`)
- **Functions**: camelCase (`calculateXIRR`)
- **Constants**: UPPER_SNAKE_CASE (`NIFTY_50_SCHEME_CODE`)
- **Types/Interfaces**: PascalCase (`Transaction`, `BenchmarkInfo`)

### **File Organization**
- **One component per file**
- **Co-located styles** (Tailwind classes)
- **Barrel exports** for clean imports
- **JSDoc comments** for public APIs

### **Import Order**
1. React/Next.js imports
2. Third-party libraries
3. Internal components
4. Internal utilities/services
5. Types
6. Styles/assets

---

## 🔐 Environment Variables

Currently none required. All data stored in browser LocalStorage.

For production, consider:
- `NEXT_PUBLIC_API_URL`: Custom API endpoint
- `NEXT_PUBLIC_ANALYTICS_ID`: Analytics tracking

---

## 🚧 Roadmap

- [ ] Backend with database (PostgreSQL/Supabase)
- [ ] User authentication
- [ ] Multiple portfolios
- [ ] SIP tracking and projections
- [ ] Goal-based investing
- [ ] Tax harvesting suggestions
- [ ] Dividend tracking
- [ ] Export to CSV/PDF
- [ ] Email alerts
- [ ] Mobile app (React Native)

---

## 📚 Documentation

See `docs/` folder for detailed documentation:
- **GETTING_STARTED.md**: Quick start guide
- **DYNAMIC_BENCHMARK_FEATURE.md**: Benchmark mapping details
- **FUND_SELECTOR_FEATURE.md**: Fund selection feature
- **CORS_FIX.md**: AMFI API proxy implementation

---

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open pull request

---

## 📄 License

MIT License - Feel free to use for personal or commercial projects.

---

## 🙏 Acknowledgments

- **MFapi.in**: Free mutual fund NAV API
- **AMFI**: Official mutual fund data
- **shadcn/ui**: Beautiful UI components
- **Recharts**: Powerful charting library

---

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

**Built with ❤️ for Indian investors**

