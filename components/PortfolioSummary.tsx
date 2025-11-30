"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PortfolioMetrics } from "@/types/portfolio";
import { TrendingUp, TrendingDown, DollarSign, Target } from "lucide-react";

interface PortfolioSummaryProps {
  metrics: PortfolioMetrics;
}

export function PortfolioSummary({ metrics }: PortfolioSummaryProps) {
  const isPositive = metrics.absoluteReturnAmount >= 0;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
          <DollarSign className="h-4 w-4 text-gray-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ₹{metrics.totalInvested.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Current Value</CardTitle>
          <Target className="h-4 w-4 text-gray-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ₹{metrics.currentValue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </div>
          <p className={`text-xs ${isPositive ? "text-green-600" : "text-red-600"}`}>
            {isPositive ? "+" : ""}₹{metrics.absoluteReturnAmount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Absolute Return</CardTitle>
          {isPositive ? (
            <TrendingUp className="h-4 w-4 text-green-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-600" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${isPositive ? "text-green-600" : "text-red-600"}`}>
            {isPositive ? "+" : ""}{metrics.absoluteReturn.toFixed(2)}%
          </div>
          {metrics.dayChange !== 0 && (
            <p className={`text-xs ${metrics.dayChange >= 0 ? "text-green-600" : "text-red-600"}`}>
              {metrics.dayChange >= 0 ? "+" : ""}₹{metrics.dayChange.toLocaleString("en-IN", { maximumFractionDigits: 0 })} today
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">XIRR</CardTitle>
          {metrics.xirr >= 0 ? (
            <TrendingUp className="h-4 w-4 text-green-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-600" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${metrics.xirr >= 0 ? "text-green-600" : "text-red-600"}`}>
            {metrics.xirr >= 0 ? "+" : ""}{metrics.xirr.toFixed(2)}%
          </div>
          <p className="text-xs text-gray-500">Annualized return</p>
        </CardContent>
      </Card>
    </div>
  );
}

