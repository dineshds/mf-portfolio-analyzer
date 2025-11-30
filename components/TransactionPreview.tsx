"use client";

import { ParsedTransaction } from "@/types/portfolio";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, AlertTriangle } from "lucide-react";

interface TransactionPreviewProps {
  transactions: ParsedTransaction[];
  selectedIds: Set<string>;
  onToggleSelection: (index: number) => void;
  onToggleAll: () => void;
}

export function TransactionPreview({
  transactions,
  selectedIds,
  onToggleSelection,
  onToggleAll,
}: TransactionPreviewProps) {
  const allSelected = selectedIds.size === transactions.length && transactions.length > 0;
  const someSelected = selectedIds.size > 0 && selectedIds.size < transactions.length;

  const getStatusBadge = (transaction: ParsedTransaction) => {
    if (transaction.isDuplicate) {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          Duplicate
        </Badge>
      );
    }

    if (!transaction.schemeCode) {
      return (
        <Badge variant="warning" className="flex items-center gap-1 bg-orange-500">
          <AlertTriangle className="h-3 w-3" />
          No Code
        </Badge>
      );
    }

    return (
      <Badge variant="default" className="flex items-center gap-1 bg-green-600">
        <CheckCircle2 className="h-3 w-3" />
        New
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>No transactions to preview</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="max-h-[500px] overflow-y-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-gray-50 z-10">
            <TableRow>
              <TableHead className="w-[50px]">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={onToggleAll}
                  aria-label="Select all"
                  className={someSelected ? "data-[state=checked]:bg-gray-500" : ""}
                />
              </TableHead>
              <TableHead>Fund Name</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Units</TableHead>
              <TableHead className="text-right">NAV</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((txn, index) => (
              <TableRow
                key={index}
                className={`${
                  txn.isDuplicate ? "bg-red-50" : ""
                } ${!txn.schemeCode ? "bg-orange-50" : ""}`}
              >
                <TableCell>
                  <Checkbox
                    checked={selectedIds.has(index.toString())}
                    onCheckedChange={() => onToggleSelection(index)}
                    disabled={txn.isDuplicate}
                    aria-label={`Select transaction ${index + 1}`}
                  />
                </TableCell>
                <TableCell className="font-medium">
                  <div className="max-w-[300px]">
                    <p className="truncate">{txn.schemeName}</p>
                    {txn.folioNumber && (
                      <p className="text-xs text-gray-500">
                        Folio: {txn.folioNumber}
                      </p>
                    )}
                    {txn.schemeCode && (
                      <p className="text-xs text-gray-500">
                        Code: {txn.schemeCode}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell>{formatDate(txn.date)}</TableCell>
                <TableCell>
                  <Badge variant="outline">{txn.type}</Badge>
                </TableCell>
                <TableCell className="text-right font-mono">
                  {txn.units.toFixed(4)}
                </TableCell>
                <TableCell className="text-right font-mono">
                  ₹{txn.nav.toFixed(4)}
                </TableCell>
                <TableCell className="text-right font-mono">
                  {formatCurrency(txn.amount)}
                </TableCell>
                <TableCell>{getStatusBadge(txn)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="bg-gray-50 px-4 py-3 border-t flex items-center justify-between">
        <div className="text-sm text-gray-600">
          <span className="font-medium">{selectedIds.size}</span> of{" "}
          <span className="font-medium">{transactions.length}</span> transactions
          selected
        </div>
        <div className="flex gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-600"></div>
            <span>New</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span>Missing Code</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-600"></div>
            <span>Duplicate</span>
          </div>
        </div>
      </div>
    </div>
  );
}

