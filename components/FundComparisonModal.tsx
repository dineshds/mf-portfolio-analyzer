"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRightLeft,
  ExternalLink,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { getValueResearchLink, getMoneyControlLink } from "@/lib/utils/external-links";

interface FundInfo {
  code: string;
  name: string;
  return1Y: number;
  alpha?: number;
  category?: string;
  expenseRatio?: number;
  aum?: number;
}

interface FundComparisonModalProps {
  currentFund: FundInfo;
  suggestedFunds: FundInfo[];
  trigger?: React.ReactNode;
}

function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

function formatCurrency(value: number): string {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} Cr`;
  } else if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2)} L`;
  }
  return `₹${value.toFixed(0)}`;
}

function ComparisonRow({ 
  label, 
  currentValue, 
  suggestedValue, 
  format = 'text',
  higherIsBetter = true 
}: { 
  label: string; 
  currentValue: string | number | undefined; 
  suggestedValue: string | number | undefined;
  format?: 'text' | 'percent' | 'currency';
  higherIsBetter?: boolean;
}) {
  const current = currentValue ?? '-';
  const suggested = suggestedValue ?? '-';
  
  let currentFormatted = current.toString();
  let suggestedFormatted = suggested.toString();
  
  if (format === 'percent' && typeof current === 'number') {
    currentFormatted = formatPercent(current);
  }
  if (format === 'percent' && typeof suggested === 'number') {
    suggestedFormatted = formatPercent(suggested);
  }
  
  // Determine which is better
  let currentBetter = false;
  let suggestedBetter = false;
  
  if (typeof current === 'number' && typeof suggested === 'number') {
    if (higherIsBetter) {
      currentBetter = current > suggested;
      suggestedBetter = suggested > current;
    } else {
      currentBetter = current < suggested;
      suggestedBetter = suggested < current;
    }
  }

  return (
    <div className="grid grid-cols-3 gap-4 py-2 border-b border-gray-100 last:border-0">
      <div className="text-gray-600 text-sm">{label}</div>
      <div className={`text-center font-medium ${currentBetter ? 'text-green-600' : ''}`}>
        {currentFormatted}
        {currentBetter && <CheckCircle2 className="inline h-3 w-3 ml-1" />}
      </div>
      <div className={`text-center font-medium ${suggestedBetter ? 'text-green-600' : ''}`}>
        {suggestedFormatted}
        {suggestedBetter && <CheckCircle2 className="inline h-3 w-3 ml-1" />}
      </div>
    </div>
  );
}

export function FundComparisonModal({ currentFund, suggestedFunds, trigger }: FundComparisonModalProps) {
  const [selectedFund, setSelectedFund] = useState<FundInfo>(suggestedFunds[0]);
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <ArrowRightLeft className="h-4 w-4 mr-2" />
            Compare Funds
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5" />
            Fund Comparison
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Fund Selector */}
          <div>
            <p className="text-sm text-gray-500 mb-2">Compare with:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedFunds.map((fund) => (
                <Button
                  key={fund.code}
                  variant={selectedFund.code === fund.code ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFund(fund)}
                  className="text-xs"
                >
                  {fund.name.length > 25 ? fund.name.substring(0, 25) + '...' : fund.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Comparison Table */}
          <Card>
            <CardContent className="pt-4">
              {/* Header */}
              <div className="grid grid-cols-3 gap-4 pb-3 border-b-2 border-gray-200">
                <div className="text-gray-500 text-sm font-medium">Metric</div>
                <div className="text-center">
                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                    Current
                  </Badge>
                </div>
                <div className="text-center">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    Suggested
                  </Badge>
                </div>
              </div>

              {/* Fund Names */}
              <div className="grid grid-cols-3 gap-4 py-3 border-b border-gray-100">
                <div className="text-gray-600 text-sm">Fund Name</div>
                <div className="text-center text-sm font-medium text-gray-900 truncate" title={currentFund.name}>
                  {currentFund.name.length > 20 ? currentFund.name.substring(0, 20) + '...' : currentFund.name}
                </div>
                <div className="text-center text-sm font-medium text-gray-900 truncate" title={selectedFund.name}>
                  {selectedFund.name.length > 20 ? selectedFund.name.substring(0, 20) + '...' : selectedFund.name}
                </div>
              </div>

              {/* Metrics */}
              <ComparisonRow
                label="1Y Return"
                currentValue={currentFund.return1Y}
                suggestedValue={selectedFund.return1Y}
                format="percent"
                higherIsBetter={true}
              />
              
              {currentFund.alpha !== undefined && (
                <ComparisonRow
                  label="Alpha"
                  currentValue={currentFund.alpha}
                  suggestedValue={selectedFund.alpha}
                  format="percent"
                  higherIsBetter={true}
                />
              )}

              {currentFund.expenseRatio !== undefined && selectedFund.expenseRatio !== undefined && (
                <ComparisonRow
                  label="Expense Ratio"
                  currentValue={`${currentFund.expenseRatio}%`}
                  suggestedValue={`${selectedFund.expenseRatio}%`}
                  higherIsBetter={false}
                />
              )}

              {currentFund.aum !== undefined && selectedFund.aum !== undefined && (
                <ComparisonRow
                  label="AUM"
                  currentValue={formatCurrency(currentFund.aum)}
                  suggestedValue={formatCurrency(selectedFund.aum)}
                />
              )}

              {/* Return Difference */}
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Return Difference</span>
                  <span className={`font-bold ${selectedFund.return1Y > currentFund.return1Y ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedFund.return1Y > currentFund.return1Y ? '+' : ''}
                    {(selectedFund.return1Y - currentFund.return1Y).toFixed(2)}%
                  </span>
                </div>
                {selectedFund.return1Y > currentFund.return1Y && (
                  <p className="text-xs text-gray-500 mt-1">
                    The suggested fund outperformed by {(selectedFund.return1Y - currentFund.return1Y).toFixed(2)}% in the last year.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* External Links */}
          <div className="flex flex-wrap gap-3 justify-center">
            <a
              href={getValueResearchLink(currentFund.code, currentFund.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              View Current on VR <ExternalLink className="h-3 w-3" />
            </a>
            <span className="text-gray-300">|</span>
            <a
              href={getValueResearchLink(selectedFund.code, selectedFund.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              View Suggested on VR <ExternalLink className="h-3 w-3" />
            </a>
            <span className="text-gray-300">|</span>
            <a
              href={getMoneyControlLink(selectedFund.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              Search on MC <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-gray-400 text-center">
            Past performance is not indicative of future results. Please do your own research before investing.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

