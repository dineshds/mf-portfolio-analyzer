"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Holding } from "@/types/portfolio";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HoldingsTableProps {
  holdings: Holding[];
  onDeleteScheme?: (schemeCode: string) => void;
}

export function HoldingsTable({ holdings, onDeleteScheme }: HoldingsTableProps) {
  if (holdings.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 py-8">
            No holdings yet. Add your first transaction to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Holdings</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scheme Name</TableHead>
                <TableHead className="text-right">Units</TableHead>
                <TableHead className="text-right">Avg Cost</TableHead>
                <TableHead className="text-right">Current NAV</TableHead>
                <TableHead className="text-right">Invested</TableHead>
                <TableHead className="text-right">Current Value</TableHead>
                <TableHead className="text-right">Day Change</TableHead>
                <TableHead className="text-right">Total Return</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {holdings.map((holding) => {
                const returnIsPositive = holding.absoluteReturn >= 0;
                const dayChangeIsPositive = holding.dayChange >= 0;

                return (
                  <TableRow key={holding.schemeCode}>
                    <TableCell className="font-medium max-w-xs">
                      <div className="truncate" title={holding.schemeName}>
                        {holding.schemeName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {holding.schemeCode}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {holding.totalUnits.toFixed(4)}
                    </TableCell>
                    <TableCell className="text-right">
                      ₹{holding.averageCost.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      ₹{holding.currentNav.toFixed(4)}
                    </TableCell>
                    <TableCell className="text-right">
                      ₹{holding.totalInvested.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      ₹{holding.currentValue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </TableCell>
                    <TableCell
                      className={`text-right ${
                        dayChangeIsPositive ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {dayChangeIsPositive ? "+" : ""}
                      {holding.dayChangePercentage.toFixed(2)}%
                      <div className="text-xs">
                        ₹{holding.dayChange.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                      </div>
                    </TableCell>
                    <TableCell
                      className={`text-right font-medium ${
                        returnIsPositive ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {returnIsPositive ? "+" : ""}
                      {holding.absoluteReturn.toFixed(2)}%
                    </TableCell>
                    <TableCell className="text-right">
                      {onDeleteScheme && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDeleteScheme(holding.schemeCode)}
                        >
                          <Trash2 className="h-4 w-4 text-gray-500 hover:text-red-600" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

