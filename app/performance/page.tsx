"use client";

import { useEffect, useState } from "react";
import { PerformanceChart } from "@/components/PerformanceChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { GrowthPoint, TimePeriod, Transaction } from "@/types/portfolio";
import { getTransactions } from "@/lib/services/storage";
import { fetchNAVHistoryForPeriod, fetchNAVHistoriesBatch } from "@/lib/services/api";
import {
  getBenchmarkForFund,
  getBenchmarkForPortfolio,
  BenchmarkInfo,
} from "@/lib/services/benchmark-mapping";
import {
  calculateAlpha,
  calculateBeta,
  calculateReturns,
  normalizeGrowth,
} from "@/lib/utils/calculations";
import Link from "next/link";
import { ArrowLeft, TrendingUp, Info } from "lucide-react";
import { subYears, format } from "date-fns";

export default function PerformancePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [growthData, setGrowthData] = useState<GrowthPoint[]>([]);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("1Y");
  const [loading, setLoading] = useState(true);
  const [alpha, setAlpha] = useState<number>(0);
  const [beta, setBeta] = useState<number>(0);
  const [portfolioReturn, setPortfolioReturn] = useState<number>(0);
  const [benchmarkReturn, setBenchmarkReturn] = useState<number>(0);
  const [selectedFund, setSelectedFund] = useState<string>("ALL");
  const [availableFunds, setAvailableFunds] = useState<Array<{ code: string; name: string; category?: string }>>([]);
  const [currentBenchmark, setCurrentBenchmark] = useState<BenchmarkInfo | null>(null);

  const loadPerformanceData = async (period: TimePeriod, fundFilter: string) => {
    setLoading(true);
    try {
      const txns = getTransactions();
      setTransactions(txns);

      if (txns.length === 0) {
        setLoading(false);
        return;
      }

      // Get unique funds for dropdown
      const uniqueFunds = Array.from(
        new Map(txns.map(t => [t.schemeCode, { code: t.schemeCode, name: t.schemeName, category: t.category }])).values()
      );
      setAvailableFunds(uniqueFunds);

      // Filter transactions by selected fund
      const filteredTxns = fundFilter === "ALL" 
        ? txns 
        : txns.filter(t => t.schemeCode === fundFilter);

      // Determine the appropriate benchmark
      let benchmarkInfo: BenchmarkInfo;
      
      if (fundFilter === "ALL") {
        // For entire portfolio, use Nifty 500 (broad market)
        benchmarkInfo = getBenchmarkForPortfolio();
      } else {
        // For individual fund, get appropriate benchmark
        const selectedFundData = uniqueFunds.find(f => f.code === fundFilter);
        if (selectedFundData) {
          benchmarkInfo = getBenchmarkForFund(
            selectedFundData.code,
            selectedFundData.category || "",
            selectedFundData.name
          );
        } else {
          benchmarkInfo = getBenchmarkForPortfolio();
        }
      }
      
      setCurrentBenchmark(benchmarkInfo);

      // Determine start date based on period
      let startDate: Date;
      const today = new Date();

      switch (period) {
        case "1Y":
          startDate = subYears(today, 1);
          break;
        case "3Y":
          startDate = subYears(today, 3);
          break;
        case "5Y":
          startDate = subYears(today, 5);
          break;
        case "MAX":
          startDate = new Date(
            Math.min(...filteredTxns.map((t) => new Date(t.date).getTime()))
          );
          break;
        default:
          startDate = subYears(today, 1);
      }

      const startDateStr = format(startDate, "yyyy-MM-dd");
      const endDateStr = format(today, "yyyy-MM-dd");

      // Get unique scheme codes from filtered transactions
      const schemeCodes = Array.from(
        new Set(filteredTxns.map((t) => t.schemeCode))
      );

      // Fetch NAV history for all schemes using batch fetching (with rate limiting)
      console.log(`Fetching NAV history for ${schemeCodes.length} schemes...`);
      const navHistoryMap = await fetchNAVHistoriesBatch(
        schemeCodes,
        startDateStr,
        endDateStr
      );
      
      // Convert map to array in same order as schemeCodes
      const allNavHistories = schemeCodes.map(code => navHistoryMap.get(code) || []);
      
      // Check how many succeeded
      const successCount = allNavHistories.filter(h => h.length > 0).length;
      console.log(`Successfully fetched ${successCount}/${schemeCodes.length} NAV histories`);

      // Calculate portfolio value over time
      const portfolioValuesByDate: Record<string, number> = {};

      // Get all unique dates from all NAV histories
      const allDates = new Set<string>();
      allNavHistories.forEach((history) => {
        history.forEach((nav) => allDates.add(nav.date));
      });

      const sortedDates = Array.from(allDates).sort();

      for (const date of sortedDates) {
        let totalValue = 0;

        // For each scheme, calculate holdings value on this date
        for (let i = 0; i < schemeCodes.length; i++) {
          const schemeCode = schemeCodes[i];
          const schemeHistory = allNavHistories[i];

          // Get NAV for this date (or closest before)
          const navPoint = schemeHistory
            .filter((h) => h.date <= date)
            .pop();

          if (navPoint) {
            // Calculate units held on this date
            const relevantTxns = filteredTxns.filter(
              (t) => t.schemeCode === schemeCode && t.date <= date
            );
            const units = relevantTxns.reduce(
              (sum, t) => sum + t.units,
              0
            );
            totalValue += units * navPoint.nav;
          }
        }

        if (totalValue > 0) {
          portfolioValuesByDate[date] = totalValue;
        }
      }

      // Fetch benchmark data (using dynamic benchmark)
      console.log(`Fetching benchmark data for ${benchmarkInfo.name}...`);
      const benchmarkHistory = await fetchNAVHistoryForPeriod(
        benchmarkInfo.schemeCode,
        startDateStr,
        endDateStr
      );

      if (benchmarkHistory.length === 0) {
        console.warn(`No benchmark data available for ${benchmarkInfo.name}`);
      }

      // Create benchmark values map
      const benchmarkValuesByDate: Record<string, number> = {};
      benchmarkHistory.forEach((nav) => {
        benchmarkValuesByDate[nav.date] = nav.nav;
      });

      // Combine data - only include dates where we have both portfolio and benchmark values
      const combinedDates = sortedDates.filter(
        (date) =>
          portfolioValuesByDate[date] && benchmarkValuesByDate[date]
      );

      if (combinedDates.length === 0) {
        console.warn("No overlapping dates between portfolio and benchmark data");
        setGrowthData([]);
        setLoading(false);
        return;
      }

      const portfolioValues = combinedDates.map(
        (date) => portfolioValuesByDate[date]
      );
      const benchmarkValues = combinedDates.map(
        (date) => benchmarkValuesByDate[date]
      );

      // Normalize both to start at 100
      const normalizedPortfolio = normalizeGrowth(portfolioValues);
      const normalizedBenchmark = normalizeGrowth(benchmarkValues);

      // Create growth points
      const growth: GrowthPoint[] = combinedDates.map((date, i) => ({
        date,
        portfolio: normalizedPortfolio[i],
        benchmark: normalizedBenchmark[i],
      }));

      setGrowthData(growth);

      // Calculate returns for Alpha/Beta
      if (normalizedPortfolio.length > 1) {
        const portfolioRet = calculateReturns(normalizedPortfolio);
        const benchmarkRet = calculateReturns(normalizedBenchmark);

        const calculatedBeta = calculateBeta(portfolioRet, benchmarkRet);
        setBeta(calculatedBeta);

        // Calculate total returns
        const totalPortfolioReturn =
          normalizedPortfolio[normalizedPortfolio.length - 1] - 100;
        const totalBenchmarkReturn =
          normalizedBenchmark[normalizedBenchmark.length - 1] - 100;

        setPortfolioReturn(totalPortfolioReturn);
        setBenchmarkReturn(totalBenchmarkReturn);

        const calculatedAlpha = calculateAlpha(
          totalPortfolioReturn,
          totalBenchmarkReturn,
          calculatedBeta,
          6.5 // Risk-free rate
        );
        setAlpha(calculatedAlpha);
      }
    } catch (error) {
      console.error("Error loading performance data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPerformanceData(timePeriod, selectedFund);
  }, [timePeriod, selectedFund]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-20">
            <p className="text-gray-500">Loading performance data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <Link href="/">
              <Button variant="ghost" className="mb-2">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">
              Performance Analysis
            </h1>
            <p className="text-gray-500 mt-1">
              Compare {selectedFund === "ALL" ? "your portfolio" : "fund"} against {currentBenchmark?.name || "benchmark"}
            </p>
          </div>
        </div>

        {transactions.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <p className="text-center text-gray-500">
                No transactions found. Add transactions to see performance
                analysis.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Fund Selector and Time Period */}
            <div className="mb-6 flex flex-col md:flex-row gap-4">
              {/* Fund Selector */}
              <div className="flex-1 max-w-md">
                <Label htmlFor="fund-select" className="text-sm font-medium mb-2 block">
                  Select Fund
                </Label>
                <Select value={selectedFund} onValueChange={setSelectedFund}>
                  <SelectTrigger id="fund-select" className="w-full">
                    <SelectValue placeholder="Select a fund" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">
                      <span className="font-medium">Entire Portfolio</span>
                    </SelectItem>
                    {availableFunds.map((fund) => (
                      <SelectItem key={fund.code} value={fund.code}>
                        <span className="truncate">{fund.name}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {currentBenchmark && (
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    Comparing against: {currentBenchmark.name}
                  </p>
                )}
              </div>

              {/* Time Period Selector */}
              <div className="flex-1">
                <Label className="text-sm font-medium mb-2 block">
                  Time Period
                </Label>
                <div className="flex flex-wrap gap-2">
                  {(["1Y", "3Y", "5Y", "MAX"] as TimePeriod[]).map((period) => (
                    <Button
                      key={period}
                      variant={timePeriod === period ? "default" : "outline"}
                      onClick={() => setTimePeriod(period)}
                    >
                      {period}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Alpha and Beta Metrics */}
            <div className="grid gap-4 md:grid-cols-4 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Alpha</CardTitle>
                  <TrendingUp className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div
                    className={`text-2xl font-bold ${
                      alpha >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {alpha >= 0 ? "+" : ""}
                    {alpha.toFixed(2)}%
                  </div>
                  <p className="text-xs text-gray-500">
                    Excess return vs benchmark
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Beta</CardTitle>
                  <TrendingUp className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">
                    {beta.toFixed(2)}
                  </div>
                  <p className="text-xs text-gray-500">
                    {beta > 1
                      ? "More volatile"
                      : beta < 1
                      ? "Less volatile"
                      : "Same volatility"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {selectedFund === "ALL" ? "Portfolio" : "Fund"} Return
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div
                    className={`text-2xl font-bold ${
                      portfolioReturn >= 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {portfolioReturn >= 0 ? "+" : ""}
                    {portfolioReturn.toFixed(2)}%
                  </div>
                  <p className="text-xs text-gray-500">For selected period</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {currentBenchmark?.name || "Benchmark"} Return
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div
                    className={`text-2xl font-bold ${
                      benchmarkReturn >= 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {benchmarkReturn >= 0 ? "+" : ""}
                    {benchmarkReturn.toFixed(2)}%
                  </div>
                  <p className="text-xs text-gray-500">
                    {currentBenchmark?.description || "For period"}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Performance Chart */}
            <PerformanceChart
              data={growthData}
              title={`${selectedFund === "ALL" ? "Portfolio" : availableFunds.find(f => f.code === selectedFund)?.name || "Fund"} vs ${currentBenchmark?.name || "Benchmark"} (${timePeriod})`}
              benchmarkName={currentBenchmark?.name || "Benchmark"}
            />
          </>
        )}
      </div>
    </div>
  );
}
