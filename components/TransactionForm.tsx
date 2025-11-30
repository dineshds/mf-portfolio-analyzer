"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FundSearchCombobox } from "@/components/FundSearchCombobox";
import { Transaction } from "@/types/portfolio";
import { saveTransaction } from "@/lib/services/storage";
import { fetchNAVForDate } from "@/lib/services/api";
import { FundOption } from "@/lib/services/fund-list";
import { Plus } from "lucide-react";

interface TransactionFormProps {
  onTransactionAdded?: () => void;
}

export function TransactionForm({ onTransactionAdded }: TransactionFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    schemeCode: "",
    schemeName: "",
    category: "",
    date: "",
    nav: "",
    units: "",
    amount: "",
  });

  const handleFundSelect = (fund: FundOption) => {
    setFormData((prev) => ({
      ...prev,
      schemeCode: fund.schemeCode,
      schemeName: fund.schemeName,
      category: fund.category || "", // Save category from fund selection
    }));
    setError(null);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleAutoFetchNAV = async () => {
    if (!formData.schemeCode || !formData.date) {
      setError("Please select a fund and date first");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const nav = await fetchNAVForDate(formData.schemeCode, formData.date);
      if (nav) {
        setFormData((prev) => ({ ...prev, nav: nav.toString() }));
      } else {
        setError("NAV not available for this date");
      }
    } catch (err) {
      setError("Failed to fetch NAV for the specified date");
    } finally {
      setLoading(false);
    }
  };

  const calculateMissingField = (data: typeof formData) => {
    const { units, amount, nav } = data;
    let calculatedData = { ...data };

    if (units && amount && !nav) {
      // Calculate NAV from units and amount
      const calculatedNav = parseFloat(amount) / parseFloat(units);
      calculatedData.nav = calculatedNav.toFixed(4);
    } else if (units && nav && !amount) {
      // Calculate amount from units and NAV
      const calculatedAmount = parseFloat(units) * parseFloat(nav);
      calculatedData.amount = calculatedAmount.toFixed(2);
    } else if (amount && nav && !units) {
      // Calculate units from amount and NAV
      const calculatedUnits = parseFloat(amount) / parseFloat(nav);
      calculatedData.units = calculatedUnits.toFixed(4);
    }

    return calculatedData;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.schemeCode || !formData.schemeName || !formData.date) {
      setError("Please fill in all required fields");
      return;
    }

    // Ensure at least two of three fields (units, amount, nav) are filled
    const hasUnits = formData.units !== "";
    const hasAmount = formData.amount !== "";
    const hasNav = formData.nav !== "";
    const filledCount = [hasUnits, hasAmount, hasNav].filter(Boolean).length;

    if (filledCount < 2) {
      setError("Please provide at least 2 of: Units, Amount, or NAV");
      return;
    }

    // Calculate missing field if needed - this returns the complete data
    const completeData = calculateMissingField(formData);

    // Validate that all three fields are now present
    if (!completeData.nav || !completeData.units || !completeData.amount) {
      setError("Could not calculate all required fields. Please check your inputs.");
      return;
    }

    // Check for valid numbers
    const navNum = parseFloat(completeData.nav);
    const unitsNum = parseFloat(completeData.units);
    const amountNum = parseFloat(completeData.amount);

    if (isNaN(navNum) || isNaN(unitsNum) || isNaN(amountNum) ||
        navNum <= 0 || unitsNum <= 0 || amountNum <= 0) {
      setError("Invalid values detected. Please check your inputs.");
      return;
    }

    const transaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      schemeCode: completeData.schemeCode,
      schemeName: completeData.schemeName,
      category: completeData.category, // Include category
      date: completeData.date,
      nav: navNum,
      units: unitsNum,
      amount: amountNum,
    };

    try {
      saveTransaction(transaction);
      setFormData({
        schemeCode: "",
        schemeName: "",
        category: "",
        date: "",
        nav: "",
        units: "",
        amount: "",
      });
      setOpen(false);
      onTransactionAdded?.();
    } catch (err) {
      setError("Failed to save transaction");
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      // Reset form when dialog closes
      setFormData({
        schemeCode: "",
        schemeName: "",
        category: "",
        date: "",
        nav: "",
        units: "",
        amount: "",
      });
      setError(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Transaction
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
          <DialogDescription>
            Search for a fund and enter your investment details
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {/* Fund Search */}
            <div className="grid gap-2">
              <Label>Search Fund *</Label>
              <FundSearchCombobox
                value={formData.schemeCode}
                onSelect={handleFundSelect}
                disabled={loading}
              />
              <p className="text-xs text-gray-500">
                Type to search by fund name, AMC, or category
              </p>
            </div>

            {/* Display selected fund details */}
            {formData.schemeCode && formData.schemeName && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="text-sm">
                  <p className="font-medium text-blue-900">
                    {formData.schemeName}
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Scheme Code: {formData.schemeCode}
                  </p>
                </div>
              </div>
            )}

            {/* Transaction Date */}
            <div className="grid gap-2">
              <Label htmlFor="date">Transaction Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange("date", e.target.value)}
                required
                max={new Date().toISOString().split("T")[0]}
              />
            </div>

            {/* NAV */}
            <div className="grid gap-2">
              <Label htmlFor="nav">NAV (Net Asset Value)</Label>
              <div className="flex gap-2">
                <Input
                  id="nav"
                  type="number"
                  step="0.0001"
                  placeholder="e.g., 45.5234"
                  value={formData.nav}
                  onChange={(e) => handleInputChange("nav", e.target.value)}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleAutoFetchNAV}
                  disabled={loading || !formData.date || !formData.schemeCode}
                  className="whitespace-nowrap"
                >
                  Auto-fetch
                </Button>
              </div>
            </div>

            {/* Units */}
            <div className="grid gap-2">
              <Label htmlFor="units">Units</Label>
              <Input
                id="units"
                type="number"
                step="0.0001"
                placeholder="e.g., 100.5"
                value={formData.units}
                onChange={(e) => handleInputChange("units", e.target.value)}
              />
            </div>

            {/* Amount */}
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount (₹)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="e.g., 10000"
                value={formData.amount}
                onChange={(e) => handleInputChange("amount", e.target.value)}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                {error}
              </div>
            )}

            {/* Help Text */}
            <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
              * Required fields. Provide at least 2 of: NAV, Units, or Amount
              (the third will be calculated automatically)
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
