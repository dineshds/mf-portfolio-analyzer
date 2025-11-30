"use client";

import { FundAlphaData, AlphaCategory } from "@/types/portfolio";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { getValueResearchLink, getMoneyControlLink } from "@/lib/utils/external-links";
import { categorizeByAlpha } from "@/lib/services/alpha-calculator";

interface FundAlphaCardProps {
  fund: FundAlphaData;
  showDetails?: boolean;
}

// Color and styling based on category
const categoryStyles: Record<AlphaCategory, {
  bgColor: string;
  borderColor: string;
  textColor: string;
  icon: typeof TrendingUp;
}> = {
  outperformer: {
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    textColor: "text-green-700",
    icon: TrendingUp,
  },
  neutral: {
    bgColor: "bg-gray-50",
    borderColor: "border-gray-200",
    textColor: "text-gray-700",
    icon: Minus,
  },
  underperformer: {
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    textColor: "text-red-700",
    icon: TrendingDown,
  },
};

export function FundAlphaCard({ fund, showDetails = true }: FundAlphaCardProps) {
  const category = categorizeByAlpha(fund.alpha);
  const styles = categoryStyles[category];
  const Icon = styles.icon;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number, showSign = true) => {
    const sign = showSign && value > 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  // Calculate alpha bar width (clamped between 5% and 95%)
  const alphaBarWidth = Math.min(95, Math.max(5, Math.abs(fund.alpha) * 8 + 10));

  return (
    <Card className={`${styles.bgColor} ${styles.borderColor} border-l-4 transition-all hover:shadow-md`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          {/* Left: Fund info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Icon className={`h-4 w-4 ${styles.textColor}`} />
              <h3 className="font-semibold text-gray-900 truncate" title={fund.schemeName}>
                {fund.schemeName}
              </h3>
            </div>
            
            <p className="text-sm text-gray-500 mb-3">
              vs {fund.benchmarkName}
            </p>

            {/* Actual Return - prominent display */}
            <div className="mb-3 p-2 bg-white rounded-lg border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm text-gray-600">Actual Return</span>
                  {fund.dataAsOfDate && (
                    <span className="text-xs text-gray-400 ml-1">
                      (as of {fund.dataAsOfDate})
                    </span>
                  )}
                </div>
                <span className={`text-xl font-bold ${fund.fundReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatPercent(fund.fundReturn)}
                </span>
              </div>
            </div>

            {/* Alpha bar visualization */}
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-gray-500 w-12">Alpha</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      fund.alpha >= 0 ? 'bg-green-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${alphaBarWidth}%` }}
                  />
                </div>
                <span className={`text-sm font-bold ${styles.textColor} w-16 text-right`}>
                  {formatPercent(fund.alpha)}
                </span>
              </div>
            </div>

            {/* Benchmark comparison */}
            {showDetails && (
              <div className="text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 text-xs">Benchmark Return</span>
                  <span className={fund.benchmarkReturn >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                    {formatPercent(fund.benchmarkReturn)}
                  </span>
                </div>
              </div>
            )}

            {/* Investment values */}
            {showDetails && fund.totalInvested > 0 && (
              <div className="grid grid-cols-2 gap-4 text-sm mt-3 pt-3 border-t border-gray-200">
                <div>
                  <span className="text-gray-500 block text-xs">Invested</span>
                  <span className="text-gray-900 font-medium">
                    {formatCurrency(fund.totalInvested)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block text-xs">Current Value</span>
                  <span className="text-gray-900 font-medium">
                    {formatCurrency(fund.currentValue)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right: Verify links */}
          <div className="flex flex-col gap-2">
            <a
              href={getValueResearchLink(fund.schemeCode, fund.schemeName)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 whitespace-nowrap"
              title="Search on Value Research"
            >
              VR
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={getMoneyControlLink(fund.schemeName)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 whitespace-nowrap"
              title="Search on MoneyControl"
            >
              MC
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface FundAlphaCardListProps {
  funds: FundAlphaData[];
  showDetails?: boolean;
}

export function FundAlphaCardList({ funds, showDetails = true }: FundAlphaCardListProps) {
  if (funds.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        No funds in this category
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {funds.map((fund) => (
        <FundAlphaCard key={fund.schemeCode} fund={fund} showDetails={showDetails} />
      ))}
    </div>
  );
}

