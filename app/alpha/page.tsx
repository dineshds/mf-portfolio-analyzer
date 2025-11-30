"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FundAlphaData, AlphaTimePeriod } from "@/types/portfolio";
import { getTransactions } from "@/lib/services/storage";
import {
  calculatePortfolioAlphas,
  groupByAlphaCategory,
  calculateAlphaSummary,
  ALPHA_THRESHOLDS,
} from "@/lib/services/alpha-calculator";
import { clearNAVCache } from "@/lib/services/nav-cache";
import { AlphaBarChart } from "@/components/AlphaBarChart";
import { FundAlphaCardList } from "@/components/FundAlphaCard";
import Link from "next/link";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Award,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
} from "lucide-react";

export default function AlphaAnalysisPage() {
  const [alphaData, setAlphaData] = useState<FundAlphaData[]>([]);
  const [timePeriod, setTimePeriod] = useState<AlphaTimePeriod>("1Y");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Collapsible sections state
  const [expandedSections, setExpandedSections] = useState({
    outperformers: true,
    neutral: true,
    underperformers: true,
  });

  const loadAlphaData = async (period: AlphaTimePeriod, forceRefresh: boolean = false) => {
    setLoading(true);
    setError(null);
    
    try {
      // Clear cache if force refresh requested
      if (forceRefresh) {
        clearNAVCache();
        console.log("NAV cache cleared, fetching fresh data...");
      }
      
      const transactions = getTransactions();
      
      if (transactions.length === 0) {
        setAlphaData([]);
        setLoading(false);
        return;
      }
      
      const alphas = await calculatePortfolioAlphas(transactions, period);
      setAlphaData(alphas);
    } catch (err: any) {
      console.error("Error loading alpha data:", err);
      setError(err.message || "Failed to load alpha data");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadAlphaData(timePeriod, true);
  };

  useEffect(() => {
    loadAlphaData(timePeriod);
  }, [timePeriod]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const { outperformers, neutral, underperformers } = groupByAlphaCategory(alphaData);
  const summary = calculateAlphaSummary(alphaData);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
            <p className="text-gray-500">Calculating alpha for your funds...</p>
            <p className="text-gray-400 text-sm mt-2">This may take a moment</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Alpha Analysis</h1>
            <p className="text-gray-500 mt-1">
              See how your funds perform vs their benchmarks
            </p>
          </div>
          
          {/* Time Period Selector and Refresh */}
          <div className="flex gap-2 items-center">
            {(["1Y", "3Y", "5Y", "YTD"] as AlphaTimePeriod[]).map((period) => (
              <Button
                key={period}
                variant={timePeriod === period ? "default" : "outline"}
                onClick={() => setTimePeriod(period)}
                disabled={loading}
              >
                {period}
              </Button>
            ))}
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={loading}
              title="Clear cache and refresh data"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <Card className="mb-8 border-red-200 bg-red-50">
            <CardContent className="py-6">
              <div className="flex items-center gap-3 text-red-700">
                <AlertTriangle className="h-5 w-5" />
                <p>{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {alphaData.length === 0 && !loading && !error && (
          <Card>
            <CardContent className="py-12">
              <p className="text-center text-gray-500">
                No funds found. Add transactions to see alpha analysis.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Data Source Notice */}
        {alphaData.length > 0 && alphaData[0]?.dataAsOfDate && (
          <Card className="mb-4 border-blue-200 bg-blue-50">
            <CardContent className="py-3">
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> NAV data from MFapi.in (free API). Latest available data: {alphaData[0].dataAsOfDate}. 
                Returns may differ from other sources with more recent data.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Summary Cards */}
        {alphaData.length > 0 && (
          <>
            <div className="grid gap-4 md:grid-cols-4 mb-8">
              {/* Average Alpha */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Alpha</CardTitle>
                  <TrendingUp className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${
                    summary.averageAlpha >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {summary.averageAlpha >= 0 ? '+' : ''}{summary.averageAlpha.toFixed(2)}%
                  </div>
                  <p className="text-xs text-gray-500">
                    Across {alphaData.length} funds
                  </p>
                </CardContent>
              </Card>

              {/* Best Performer */}
              <Card className="border-green-200 bg-green-50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-green-800">Best Performer</CardTitle>
                  <Award className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  {summary.bestPerformer ? (
                    <>
                      <div className="text-lg font-bold text-green-700 truncate" title={summary.bestPerformer.schemeName}>
                        {summary.bestPerformer.schemeName.substring(0, 20)}...
                      </div>
                      <p className="text-sm text-green-600 font-semibold">
                        +{summary.bestPerformer.alpha.toFixed(2)}% alpha
                      </p>
                    </>
                  ) : (
                    <p className="text-gray-500">N/A</p>
                  )}
                </CardContent>
              </Card>

              {/* Worst Performer */}
              <Card className="border-red-200 bg-red-50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-red-800">Needs Attention</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  {summary.worstPerformer ? (
                    <>
                      <div className="text-lg font-bold text-red-700 truncate" title={summary.worstPerformer.schemeName}>
                        {summary.worstPerformer.schemeName.substring(0, 20)}...
                      </div>
                      <p className="text-sm text-red-600 font-semibold">
                        {summary.worstPerformer.alpha.toFixed(2)}% alpha
                      </p>
                    </>
                  ) : (
                    <p className="text-gray-500">N/A</p>
                  )}
                </CardContent>
              </Card>

              {/* Distribution */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-sm font-medium">{outperformers.length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-gray-400" />
                      <span className="text-sm font-medium">{neutral.length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="text-sm font-medium">{underperformers.length}</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Outperformers / Neutral / Underperformers
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Outperformers Section */}
            <Card className="mb-6 border-green-200">
              <CardHeader
                className="cursor-pointer hover:bg-green-50 transition-colors"
                onClick={() => toggleSection('outperformers')}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <CardTitle className="text-green-800">
                        Outperformers
                      </CardTitle>
                      <p className="text-sm text-green-600">
                        Alpha &gt; {ALPHA_THRESHOLDS.OUTPERFORMER}% • {outperformers.length} fund{outperformers.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  {expandedSections.outperformers ? (
                    <ChevronUp className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  )}
                </div>
              </CardHeader>
              {expandedSections.outperformers && (
                <CardContent>
                  {outperformers.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <AlphaBarChart funds={outperformers} showVerifyLinks={false} />
                      </div>
                      <div>
                        <FundAlphaCardList funds={outperformers} />
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-8">
                      No funds are significantly outperforming their benchmarks
                    </p>
                  )}
                </CardContent>
              )}
            </Card>

            {/* Neutral Section */}
            <Card className="mb-6 border-gray-300">
              <CardHeader
                className="cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => toggleSection('neutral')}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <Minus className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <CardTitle className="text-gray-700">
                        Neutral
                      </CardTitle>
                      <p className="text-sm text-gray-500">
                        {ALPHA_THRESHOLDS.UNDERPERFORMER}% &lt; Alpha &lt; {ALPHA_THRESHOLDS.OUTPERFORMER}% • {neutral.length} fund{neutral.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  {expandedSections.neutral ? (
                    <ChevronUp className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  )}
                </div>
              </CardHeader>
              {expandedSections.neutral && (
                <CardContent>
                  {neutral.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <AlphaBarChart funds={neutral} showVerifyLinks={false} />
                      </div>
                      <div>
                        <FundAlphaCardList funds={neutral} />
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-8">
                      No funds in the neutral range
                    </p>
                  )}
                </CardContent>
              )}
            </Card>

            {/* Underperformers Section */}
            <Card className="mb-6 border-red-200">
              <CardHeader
                className="cursor-pointer hover:bg-red-50 transition-colors"
                onClick={() => toggleSection('underperformers')}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <TrendingDown className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <CardTitle className="text-red-800">
                        Underperformers
                      </CardTitle>
                      <p className="text-sm text-red-600">
                        Alpha &lt; {ALPHA_THRESHOLDS.UNDERPERFORMER}% • {underperformers.length} fund{underperformers.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  {expandedSections.underperformers ? (
                    <ChevronUp className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  )}
                </div>
              </CardHeader>
              {expandedSections.underperformers && (
                <CardContent>
                  {underperformers.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <AlphaBarChart funds={underperformers} showVerifyLinks={false} />
                      </div>
                      <div>
                        <FundAlphaCardList funds={underperformers} />
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-8">
                      No funds are significantly underperforming their benchmarks
                    </p>
                  )}
                </CardContent>
              )}
            </Card>

            {/* Legend */}
            <Card className="bg-gray-50">
              <CardContent className="py-4">
                <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-green-500" />
                    <span>Outperformer (&gt;{ALPHA_THRESHOLDS.OUTPERFORMER}%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-gray-400" />
                    <span>Neutral ({ALPHA_THRESHOLDS.UNDERPERFORMER}% to {ALPHA_THRESHOLDS.OUTPERFORMER}%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-red-500" />
                    <span>Underperformer (&lt;{ALPHA_THRESHOLDS.UNDERPERFORMER}%)</span>
                  </div>
                </div>
                <p className="text-center text-xs text-gray-400 mt-3">
                  Alpha = Fund Return - Expected Return (based on benchmark and risk)
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

