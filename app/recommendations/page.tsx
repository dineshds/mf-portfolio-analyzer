"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  RefreshCw,
  Loader2,
  Target,
  TrendingUp,
  AlertTriangle,
  Settings,
  Lightbulb,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { getTransactions } from "@/lib/services/storage";
import { Holding, RiskProfile, RecommendationResult, FundAlphaData } from "@/types/portfolio";
import { fetchLatestNAVsBatch } from "@/lib/services/api";
import { calculatePortfolioAlphas } from "@/lib/services/alpha-calculator";
import {
  generateRecommendations,
  ALLOCATION_TARGETS,
  getScoreInfo,
} from "@/lib/services/recommendation-engine";
import { getTopFundsByCategory } from "@/lib/services/top-funds";
import { AllocationChart } from "@/components/AllocationChart";
import { RecommendationList } from "@/components/RecommendationCard";

export default function RecommendationsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [riskProfile, setRiskProfile] = useState<RiskProfile>("moderate");
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  const loadRecommendations = async () => {
    setLoading(true);
    setError(null);

    try {
      const transactions = getTransactions();

      if (transactions.length === 0) {
        setResult(null);
        setLoading(false);
        return;
      }

      // Group transactions by scheme and calculate holdings
      const schemeGroups = transactions.reduce((acc, txn) => {
        if (!acc[txn.schemeCode]) {
          acc[txn.schemeCode] = {
            schemeCode: txn.schemeCode,
            schemeName: txn.schemeName,
            totalUnits: 0,
            totalInvested: 0,
          };
        }
        acc[txn.schemeCode].totalUnits += txn.units;
        acc[txn.schemeCode].totalInvested += txn.amount;
        return acc;
      }, {} as Record<string, { schemeCode: string; schemeName: string; totalUnits: number; totalInvested: number }>);

      // Fetch latest NAVs (with error handling)
      const schemeCodes = Object.keys(schemeGroups);
      let navsMap = new Map<string, number>();
      try {
        navsMap = await fetchLatestNAVsBatch(schemeCodes);
      } catch (navError) {
        console.warn("Failed to fetch NAVs, using invested amounts as fallback:", navError);
      }

      // Calculate holdings (use invested amount as fallback if NAV not available)
      const holdings: Holding[] = Object.values(schemeGroups).map((group) => {
        const currentNav = navsMap.get(group.schemeCode) || 0;
        // If no NAV available, estimate current value as invested amount
        const currentValue = currentNav > 0 
          ? group.totalUnits * currentNav 
          : group.totalInvested;
        const averageCost = group.totalUnits > 0 ? group.totalInvested / group.totalUnits : 0;
        const absoluteReturn = group.totalInvested > 0 && currentNav > 0
          ? ((currentValue - group.totalInvested) / group.totalInvested) * 100
          : 0;

        return {
          schemeCode: group.schemeCode,
          schemeName: group.schemeName,
          totalUnits: group.totalUnits,
          totalInvested: group.totalInvested,
          averageCost,
          currentNav,
          currentValue,
          absoluteReturn,
          dayChange: 0,
          dayChangePercentage: 0,
        };
      });

      // Calculate alpha data (with error handling - don't block recommendations)
      // This is optional - recommendations work without it
      let alphaData: FundAlphaData[] = [];
      try {
        // Use a timeout to prevent blocking too long
        const alphaPromise = calculatePortfolioAlphas(transactions, "1Y");
        const timeoutPromise = new Promise<FundAlphaData[]>((_, reject) => 
          setTimeout(() => reject(new Error("Alpha calculation timeout")), 60000)
        );
        alphaData = await Promise.race([alphaPromise, timeoutPromise]);
      } catch (alphaError) {
        console.warn("Failed to calculate alpha data, continuing without it:", alphaError);
        // Recommendations will still work, just without "better alternatives" suggestions
      }

      // Get top funds by category
      const topFunds = getTopFundsByCategory();

      // Generate recommendations
      const recommendations = await generateRecommendations(
        holdings,
        alphaData,
        riskProfile,
        topFunds
      );

      setResult(recommendations);
    } catch (err: any) {
      console.error("Error loading recommendations:", err);
      setError(err.message || "Failed to load recommendations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, [riskProfile]);

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => new Set([...prev, id]));
  };

  const filteredRecommendations = result?.recommendations.filter(
    (r) => !dismissedIds.has(r.id)
  ) || [];

  const scoreInfo = result ? getScoreInfo(result.portfolioScore) : null;

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400 mr-3" />
            <span className="text-gray-500">Analyzing your portfolio...</span>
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
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Lightbulb className="h-8 w-8 text-yellow-500" />
              AI Recommendations
            </h1>
            <p className="text-gray-500 mt-1">
              Smart insights to optimize your portfolio
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Risk Profile:</span>
              <Select value={riskProfile} onValueChange={(v) => setRiskProfile(v as RiskProfile)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conservative">Conservative</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="aggressive">Aggressive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              onClick={loadRecommendations}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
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
        {!result && !error && (
          <Card>
            <CardContent className="py-12">
              <p className="text-center text-gray-500">
                No transactions found. Add transactions to get personalized recommendations.
              </p>
            </CardContent>
          </Card>
        )}

        {result && (
          <>
            {/* Portfolio Score */}
            <div className="grid gap-6 md:grid-cols-3 mb-8">
              <Card className={`${scoreInfo?.bgColor} border-2`}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Portfolio Health Score</p>
                      <div className="flex items-center gap-2">
                        <span className={`text-4xl font-bold ${scoreInfo?.color}`}>
                          {result.portfolioScore}
                        </span>
                        <span className="text-gray-400">/100</span>
                      </div>
                      <Badge className={`mt-2 ${scoreInfo?.bgColor} ${scoreInfo?.color}`}>
                        {scoreInfo?.label}
                      </Badge>
                    </div>
                    <Target className={`h-12 w-12 ${scoreInfo?.color} opacity-50`} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Active Recommendations</p>
                      <span className="text-4xl font-bold text-gray-900">
                        {filteredRecommendations.length}
                      </span>
                      <p className="text-sm text-gray-500 mt-1">
                        {filteredRecommendations.filter(r => r.priority === 'high').length} high priority
                      </p>
                    </div>
                    <AlertTriangle className="h-12 w-12 text-yellow-500 opacity-50" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Categories Tracked</p>
                      <span className="text-4xl font-bold text-gray-900">
                        {result.allocations.length}
                      </span>
                      <p className="text-sm text-gray-500 mt-1">
                        across your portfolio
                      </p>
                    </div>
                    <TrendingUp className="h-12 w-12 text-blue-500 opacity-50" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-8 lg:grid-cols-2">
              {/* Allocation Chart */}
              <div>
                <AllocationChart
                  allocations={result.allocations}
                  targets={ALLOCATION_TARGETS[riskProfile]}
                  title="Portfolio Allocation vs Target"
                />
              </div>

              {/* Recommendations */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-yellow-500" />
                      Recommendations
                      {dismissedIds.size > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-auto text-xs"
                          onClick={() => setDismissedIds(new Set())}
                        >
                          Show All ({dismissedIds.size} hidden)
                        </Button>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RecommendationList
                      recommendations={filteredRecommendations}
                      onDismiss={handleDismiss}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Allocation Targets Reference */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  {riskProfile.charAt(0).toUpperCase() + riskProfile.slice(1)} Risk Profile - Target Allocation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
                  {ALLOCATION_TARGETS[riskProfile]
                    .filter(t => t.idealPercent > 0)
                    .map((target) => (
                      <div
                        key={target.category}
                        className="p-3 bg-gray-50 rounded-lg text-center"
                      >
                        <p className="font-medium text-gray-900">{target.category}</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {target.idealPercent}%
                        </p>
                        <p className="text-xs text-gray-500">
                          Range: {target.minPercent}% - {target.maxPercent}%
                        </p>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            {/* Disclaimer */}
            <p className="text-xs text-gray-400 text-center mt-8">
              These recommendations are for informational purposes only and should not be considered
              financial advice. Past performance is not indicative of future results. Please consult
              a financial advisor before making investment decisions.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

