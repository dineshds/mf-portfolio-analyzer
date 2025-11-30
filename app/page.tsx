"use client";

import { useEffect, useState } from "react";
import { TransactionForm } from "@/components/TransactionForm";
import { ImportCAStatement } from "@/components/ImportCAStatement";
import { PortfolioSummary } from "@/components/PortfolioSummary";
import { HoldingsTable } from "@/components/HoldingsTable";
import { Transaction, Holding, PortfolioMetrics } from "@/types/portfolio";
import { getTransactions, getTransactionsByScheme, deleteTransaction, fixBrokenTransactions } from "@/lib/services/storage";
import { fetchLatestNAVsBatch } from "@/lib/services/api";
import { getCacheInfo } from "@/lib/services/nav-cache";
import { calculateXIRR, calculateAbsoluteReturn } from "@/lib/utils/calculations";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, Lightbulb } from "lucide-react";

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [metrics, setMetrics] = useState<PortfolioMetrics>({
    totalInvested: 0,
    currentValue: 0,
    absoluteReturn: 0,
    absoluteReturnAmount: 0,
    xirr: 0,
    dayChange: 0,
    dayChangePercentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadTime, setLoadTime] = useState<number | null>(null);

  const loadPortfolio = async () => {
    const startTime = performance.now();
    setLoading(true);
    
    try {
      // First, fix any broken transactions
      const fixedCount = fixBrokenTransactions();
      if (fixedCount > 0) {
        console.log(`Fixed ${fixedCount} broken transaction(s)`);
      }

      const txns = getTransactions();
      setTransactions(txns);

      if (txns.length === 0) {
        setLoading(false);
        return;
      }

      // Group transactions by scheme code
      const schemeGroups = txns.reduce((acc, txn) => {
        if (!acc[txn.schemeCode]) {
          acc[txn.schemeCode] = [];
        }
        acc[txn.schemeCode].push(txn);
        return acc;
      }, {} as Record<string, Transaction[]>);

      const schemeCodes = Object.keys(schemeGroups);
      
      // Fetch all NAVs in parallel with caching (MUCH FASTER!)
      console.log(`Fetching NAVs for ${schemeCodes.length} schemes...`);
      const navMap = await fetchLatestNAVsBatch(schemeCodes);
      
      // Log cache performance
      const cacheInfo = getCacheInfo();
      console.log(`Cache stats: ${cacheInfo.stats.hits} hits, ${cacheInfo.stats.misses} misses`);

      // Calculate holdings for each scheme using cached NAVs
      const calculatedHoldings = Object.entries(schemeGroups).map(
        ([schemeCode, schemeTxns]) => {
          const totalUnits = schemeTxns.reduce(
            (sum, txn) => sum + txn.units,
            0
          );
          const totalInvested = schemeTxns.reduce(
            (sum, txn) => sum + txn.amount,
            0
          );
          const averageCost = totalInvested / totalUnits;

          // Get NAV from our pre-fetched map, or fall back to last transaction NAV
          const currentNav = navMap.get(schemeCode) || schemeTxns[schemeTxns.length - 1].nav;
          const currentValue = totalUnits * currentNav;
          const absoluteReturn = calculateAbsoluteReturn(
            totalInvested,
            currentValue
          );

          return {
            schemeCode,
            schemeName: schemeTxns[0].schemeName,
            totalUnits,
            totalInvested,
            averageCost,
            currentNav,
            currentValue,
            absoluteReturn,
            dayChange: 0,
            dayChangePercentage: 0,
          } as Holding;
        }
      );

      setHoldings(calculatedHoldings);

      // Calculate portfolio metrics
      const totalInvested = calculatedHoldings.reduce(
        (sum, h) => sum + h.totalInvested,
        0
      );
      const currentValue = calculatedHoldings.reduce(
        (sum, h) => sum + h.currentValue,
        0
      );
      const absoluteReturn = calculateAbsoluteReturn(
        totalInvested,
        currentValue
      );
      const absoluteReturnAmount = currentValue - totalInvested;
      const dayChange = calculatedHoldings.reduce(
        (sum, h) => sum + h.dayChange,
        0
      );
      const dayChangePercentage =
        totalInvested > 0 ? (dayChange / totalInvested) * 100 : 0;

      // Calculate XIRR
      let xirr = 0;
      try {
        xirr = calculateXIRR(txns, currentValue);
      } catch (error) {
        console.error("Error calculating XIRR:", error);
      }

      setMetrics({
        totalInvested,
        currentValue,
        absoluteReturn,
        absoluteReturnAmount,
        xirr,
        dayChange,
        dayChangePercentage,
      });
      
      const endTime = performance.now();
      setLoadTime(Math.round(endTime - startTime));
      console.log(`Portfolio loaded in ${Math.round(endTime - startTime)}ms`);
    } catch (error) {
      console.error("Error loading portfolio:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolio();
  }, []);

  const handleTransactionAdded = () => {
    loadPortfolio();
  };

  const handleDeleteScheme = (schemeCode: string) => {
    if (confirm("Delete all transactions for this fund?")) {
      try {
        // Get all transactions for this scheme
        const schemeTxns = getTransactionsByScheme(schemeCode);
        
        // Delete each transaction
        schemeTxns.forEach((txn) => {
          deleteTransaction(txn.id);
        });
        
        // Reload portfolio
        loadPortfolio();
      } catch (error) {
        console.error("Error deleting transactions:", error);
        alert("Failed to delete transactions. Please try again.");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-20">
            <p className="text-gray-500">Loading portfolio...</p>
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
            <h1 className="text-3xl font-bold text-gray-900">
              Mutual Fund Portfolio
            </h1>
            <p className="text-gray-500 mt-1">
              Track and analyze your investments
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/performance">
              <Button variant="outline">
                <BarChart3 className="mr-2 h-4 w-4" />
                Performance
              </Button>
            </Link>
            <Link href="/alpha">
              <Button variant="outline">
                <TrendingUp className="mr-2 h-4 w-4" />
                Alpha Analysis
              </Button>
            </Link>
            <Link href="/recommendations">
              <Button variant="outline" className="bg-yellow-50 border-yellow-200 hover:bg-yellow-100">
                <Lightbulb className="mr-2 h-4 w-4 text-yellow-600" />
                AI Recommendations
              </Button>
            </Link>
            <ImportCAStatement onImportComplete={handleTransactionAdded} />
            <TransactionForm onTransactionAdded={handleTransactionAdded} />
          </div>
        </div>

        {/* Portfolio Summary */}
        <div className="mb-8">
          <PortfolioSummary metrics={metrics} />
        </div>

        {/* Holdings Table */}
        <HoldingsTable
          holdings={holdings}
          onDeleteScheme={handleDeleteScheme}
        />

        {/* Empty State */}
        {transactions.length === 0 && (
          <div className="mt-8 text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Get started with your portfolio
            </h3>
            <p className="text-gray-500 mb-6">
              Add your first mutual fund transaction or import from CAMS statement
            </p>
            <div className="flex justify-center gap-3">
              <ImportCAStatement onImportComplete={handleTransactionAdded} />
              <TransactionForm onTransactionAdded={handleTransactionAdded} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
