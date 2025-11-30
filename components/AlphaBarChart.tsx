"use client";

import { FundAlphaData } from "@/types/portfolio";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { ExternalLink } from "lucide-react";
import { getValueResearchLink } from "@/lib/utils/external-links";

interface AlphaBarChartProps {
  funds: FundAlphaData[];
  title?: string;
  showVerifyLinks?: boolean;
}

// Color palette
const COLORS = {
  positive: {
    high: "#059669",    // Green 600
    medium: "#10B981",  // Green 500
    low: "#34D399",     // Green 400
  },
  negative: {
    high: "#DC2626",    // Red 600
    medium: "#EF4444",  // Red 500
    low: "#F87171",     // Red 400
  },
  neutral: "#6B7280",   // Gray 500
};

function getBarColor(alpha: number): string {
  if (alpha > 5) return COLORS.positive.high;
  if (alpha > 2) return COLORS.positive.medium;
  if (alpha > 0) return COLORS.positive.low;
  if (alpha > -2) return COLORS.neutral;
  if (alpha > -5) return COLORS.negative.low;
  return COLORS.negative.high;
}

// Truncate fund name for display
function truncateName(name: string, maxLength: number = 25): string {
  if (name.length <= maxLength) return name;
  return name.substring(0, maxLength - 3) + "...";
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: FundAlphaData & { displayName: string };
    value: number;
  }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  
  const data = payload[0].payload;
  const isPositive = data.alpha >= 0;
  
  return (
    <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 max-w-xs">
      <p className="font-semibold text-gray-900 text-sm mb-2">{data.schemeName}</p>
      <div className="space-y-1 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Alpha:</span>
          <span className={`font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '+' : ''}{data.alpha.toFixed(2)}%
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Fund Return:</span>
          <span className={data.fundReturn >= 0 ? 'text-green-600' : 'text-red-600'}>
            {data.fundReturn >= 0 ? '+' : ''}{data.fundReturn.toFixed(2)}%
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Benchmark:</span>
          <span className={data.benchmarkReturn >= 0 ? 'text-green-600' : 'text-red-600'}>
            {data.benchmarkReturn >= 0 ? '+' : ''}{data.benchmarkReturn.toFixed(2)}%
          </span>
        </div>
        <div className="pt-1 border-t border-gray-100">
          <span className="text-gray-400 text-xs">vs {data.benchmarkName}</span>
        </div>
      </div>
    </div>
  );
}

export function AlphaBarChart({ funds, title, showVerifyLinks = true }: AlphaBarChartProps) {
  if (funds.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        No funds in this category
      </div>
    );
  }

  // Prepare data for chart
  const chartData = funds.map((fund) => ({
    ...fund,
    displayName: truncateName(fund.schemeName),
    // Clamp alpha for display purposes
    displayAlpha: Math.max(-10, Math.min(10, fund.alpha)),
  }));

  // Calculate domain for X-axis
  const maxAlpha = Math.max(...funds.map(f => Math.abs(f.alpha)), 5);
  const domain = [-Math.min(maxAlpha, 10), Math.min(maxAlpha, 10)];

  return (
    <div className="w-full">
      {title && (
        <h4 className="text-sm font-medium text-gray-700 mb-3">{title}</h4>
      )}
      
      <div style={{ height: Math.max(funds.length * 60, 120) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
            <XAxis
              type="number"
              domain={domain}
              tickFormatter={(value) => `${value > 0 ? '+' : ''}${value}%`}
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
            />
            <YAxis
              type="category"
              dataKey="displayName"
              width={140}
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
              tick={{ fill: '#374151' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine x={0} stroke="#9ca3af" strokeWidth={2} />
            <Bar
              dataKey="displayAlpha"
              radius={[0, 4, 4, 0]}
              maxBarSize={30}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.alpha)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Fund details with verify links */}
      {showVerifyLinks && (
        <div className="mt-4 space-y-2">
          {funds.map((fund) => (
            <div
              key={fund.schemeCode}
              className="flex items-center justify-between text-sm px-2 py-1 hover:bg-gray-50 rounded"
            >
              <div className="flex-1 min-w-0">
                <span className="text-gray-500 text-xs">
                  vs {fund.benchmarkName}
                </span>
              </div>
              <a
                href={getValueResearchLink(fund.schemeCode, fund.schemeName)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs ml-2"
              >
                Verify
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

