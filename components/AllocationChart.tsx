"use client";

import { PortfolioAllocation, AllocationTarget, FundCategory } from "@/types/portfolio";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

interface AllocationChartProps {
  allocations: PortfolioAllocation[];
  targets: AllocationTarget[];
  title?: string;
}

// Colors for different allocation states
const COLORS = {
  good: "#10B981",      // Green - within range
  warning: "#F59E0B",   // Yellow - slightly off
  danger: "#EF4444",    // Red - significantly off
  neutral: "#6B7280",   // Gray - no target
};

function getStatusColor(current: number, target: AllocationTarget): string {
  if (current >= target.minPercent && current <= target.maxPercent) {
    return COLORS.good;
  } else if (
    current >= target.minPercent - 5 && current <= target.maxPercent + 5
  ) {
    return COLORS.warning;
  }
  return COLORS.danger;
}

function getStatusIcon(current: number, target: AllocationTarget) {
  if (current >= target.minPercent && current <= target.maxPercent) {
    return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  } else if (
    current >= target.minPercent - 5 && current <= target.maxPercent + 5
  ) {
    return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
  }
  return <XCircle className="h-4 w-4 text-red-500" />;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      category: string;
      current: number;
      ideal: number;
      min: number;
      max: number;
      value: number;
    };
  }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const data = payload[0].payload;

  return (
    <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
      <p className="font-semibold text-gray-900 mb-2">{data.category}</p>
      <div className="space-y-1 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Current:</span>
          <span className="font-medium">{data.current.toFixed(1)}%</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Ideal:</span>
          <span className="text-blue-600">{data.ideal}%</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Range:</span>
          <span className="text-gray-600">{data.min}% - {data.max}%</span>
        </div>
      </div>
    </div>
  );
}

export function AllocationChart({ allocations, targets, title = "Portfolio Allocation" }: AllocationChartProps) {
  // Create a map for quick target lookup
  const targetMap = new Map<FundCategory, AllocationTarget>();
  for (const target of targets) {
    targetMap.set(target.category, target);
  }

  // Prepare chart data - include all categories with targets
  const chartData: Array<{
    category: string;
    current: number;
    ideal: number;
    min: number;
    max: number;
    value: number;
    color: string;
  }> = [];

  // First, add categories that have allocations
  const addedCategories = new Set<string>();
  
  for (const alloc of allocations) {
    const target = targetMap.get(alloc.category);
    addedCategories.add(alloc.category);
    
    chartData.push({
      category: alloc.category,
      current: alloc.percent,
      ideal: target?.idealPercent || 0,
      min: target?.minPercent || 0,
      max: target?.maxPercent || 100,
      value: alloc.value,
      color: target ? getStatusColor(alloc.percent, target) : COLORS.neutral,
    });
  }

  // Add missing essential categories
  const essentialCategories: FundCategory[] = ['Large Cap', 'Mid Cap', 'Small Cap'];
  for (const category of essentialCategories) {
    if (!addedCategories.has(category)) {
      const target = targetMap.get(category);
      if (target) {
        chartData.push({
          category,
          current: 0,
          ideal: target.idealPercent,
          min: target.minPercent,
          max: target.maxPercent,
          value: 0,
          color: COLORS.danger,
        });
      }
    }
  }

  // Sort by current allocation (highest first)
  chartData.sort((a, b) => b.current - a.current);

  const totalValue = allocations.reduce((sum, a) => sum + a.value, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{title}</span>
          <span className="text-sm font-normal text-gray-500">
            Total: ₹{(totalValue / 100000).toFixed(2)}L
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Bar Chart */}
        <div style={{ height: Math.max(chartData.length * 50, 200) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
              <XAxis
                type="number"
                domain={[0, 60]}
                tickFormatter={(value) => `${value}%`}
                stroke="#6b7280"
                style={{ fontSize: "12px" }}
              />
              <YAxis
                type="category"
                dataKey="category"
                width={90}
                stroke="#6b7280"
                style={{ fontSize: "12px" }}
                tick={{ fill: '#374151' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="current"
                radius={[0, 4, 4, 0]}
                maxBarSize={25}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
              {/* Reference lines for ideal allocation */}
              {chartData.map((entry, index) => (
                <ReferenceLine
                  key={`ref-${index}`}
                  x={entry.ideal}
                  stroke="#3B82F6"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 justify-center text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-green-500" />
            <span className="text-gray-600">Within Range</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-yellow-500" />
            <span className="text-gray-600">Slightly Off</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-red-500" />
            <span className="text-gray-600">Needs Attention</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 border-2 border-blue-500 border-dashed" />
            <span className="text-gray-600">Ideal Target</span>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="mt-6 space-y-2">
          {chartData.map((item) => {
            const target = targetMap.get(item.category as FundCategory);
            return (
              <div
                key={item.category}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center gap-3">
                  {target ? getStatusIcon(item.current, target) : null}
                  <div>
                    <span className="font-medium text-gray-900">{item.category}</span>
                    {item.value > 0 && (
                      <span className="text-gray-500 text-sm ml-2">
                        (₹{(item.value / 100000).toFixed(2)}L)
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="font-bold" style={{ color: item.color }}>
                      {item.current.toFixed(1)}%
                    </span>
                    {target && (
                      <span className="text-gray-400 text-sm ml-1">
                        / {target.idealPercent}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// Compact version for dashboard
export function AllocationSummary({ allocations }: { allocations: PortfolioAllocation[] }) {
  const totalValue = allocations.reduce((sum, a) => sum + a.value, 0);

  return (
    <div className="space-y-2">
      {allocations.slice(0, 5).map((alloc) => (
        <div key={alloc.category} className="flex items-center gap-2">
          <div className="flex-1">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">{alloc.category}</span>
              <span className="font-medium">{alloc.percent.toFixed(1)}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full"
                style={{ width: `${Math.min(alloc.percent, 100)}%` }}
              />
            </div>
          </div>
        </div>
      ))}
      {allocations.length > 5 && (
        <p className="text-sm text-gray-500 text-center">
          +{allocations.length - 5} more categories
        </p>
      )}
    </div>
  );
}

