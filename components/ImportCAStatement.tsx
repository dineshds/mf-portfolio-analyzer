"use client";

import { useState, useRef } from "react";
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
import { TransactionPreview } from "@/components/TransactionPreview";
import { parseCAMS_PDF } from "@/lib/services/pdf-parser";
import { bulkSaveTransactions, detectDuplicateTransaction } from "@/lib/services/storage";
import { ParsedTransaction, Transaction } from "@/types/portfolio";
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

interface ImportCAStatementProps {
  onImportComplete?: () => void;
}

export function ImportCAStatement({ onImportComplete }: ImportCAStatementProps) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedTransactions, setParsedTransactions] = useState<ParsedTransaction[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [importStatus, setImportStatus] = useState<{
    success: boolean;
    imported: number;
    skipped: number;
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setParsedTransactions([]);
      setImportStatus(null);
    }
  };

  const handleParsePDF = async () => {
    if (!file) {
      setError("Please select a PDF file");
      return;
    }

    setLoading(true);
    setError(null);
    setParsedTransactions([]);
    setImportStatus(null);

    try {
      const transactions = await parseCAMS_PDF(file, password);

      if (transactions.length === 0) {
        setError("No transactions found in the PDF");
        setLoading(false);
        return;
      }

      // Check for duplicates
      const enhancedTransactions = transactions.map((txn) => ({
        ...txn,
        isDuplicate: detectDuplicateTransaction({
          id: `temp_${Date.now()}`,
          schemeCode: txn.schemeCode || "",
          schemeName: txn.schemeName,
          category: txn.category,
          date: txn.date,
          nav: txn.nav,
          units: txn.units,
          amount: txn.amount,
        }),
      }));

      setParsedTransactions(enhancedTransactions);

      // Auto-select all non-duplicate transactions
      const nonDuplicateIds = new Set(
        enhancedTransactions
          .map((txn, idx) => (!txn.isDuplicate ? idx.toString() : null))
          .filter((id): id is string => id !== null)
      );
      setSelectedIds(nonDuplicateIds);

      setLoading(false);
    } catch (err: any) {
      console.error("Error parsing PDF:", err);
      setError(err.message || "Failed to parse PDF");
      setLoading(false);
    }
  };

  const handleToggleSelection = (index: number) => {
    const newSelected = new Set(selectedIds);
    const id = index.toString();

    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }

    setSelectedIds(newSelected);
  };

  const handleToggleAll = () => {
    if (selectedIds.size === parsedTransactions.filter(t => !t.isDuplicate).length) {
      setSelectedIds(new Set());
    } else {
      const allNonDuplicateIds = new Set(
        parsedTransactions
          .map((txn, idx) => (!txn.isDuplicate ? idx.toString() : null))
          .filter((id): id is string => id !== null)
      );
      setSelectedIds(allNonDuplicateIds);
    }
  };

  const handleImport = async () => {
    if (selectedIds.size === 0) {
      setError("Please select at least one transaction to import");
      return;
    }

    try {
      const selectedTransactions = Array.from(selectedIds)
        .map((id) => parseInt(id))
        .map((idx) => parsedTransactions[idx])
        .filter((txn) => txn.schemeCode) // Only import transactions with scheme codes
        .map(
          (txn): Transaction => ({
            id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            schemeCode: txn.schemeCode!,
            schemeName: txn.schemeName,
            category: txn.category,
            date: txn.date,
            nav: txn.nav,
            units: txn.units,
            amount: txn.amount,
          })
        );

      if (selectedTransactions.length === 0) {
        setError("No valid transactions to import. Please ensure scheme codes are available.");
        return;
      }

      bulkSaveTransactions(selectedTransactions);

      setImportStatus({
        success: true,
        imported: selectedTransactions.length,
        skipped: selectedIds.size - selectedTransactions.length,
        message: `Successfully imported ${selectedTransactions.length} transaction(s)`,
      });

      // Clear selections and parsed data
      setTimeout(() => {
        setParsedTransactions([]);
        setSelectedIds(new Set());
        setFile(null);
        setPassword("");
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        onImportComplete?.();
      }, 2000);
    } catch (err: any) {
      console.error("Error importing transactions:", err);
      setError(err.message || "Failed to import transactions");
    }
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => {
      setFile(null);
      setPassword("");
      setError(null);
      setParsedTransactions([]);
      setSelectedIds(new Set());
      setImportStatus(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="mr-2 h-4 w-4" />
          Import CAS
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import CAMS Consolidated Account Statement</DialogTitle>
          <DialogDescription>
            Upload your CAMS CAS PDF file and provide the password to import
            transactions
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="pdf-file">Select PDF File</Label>
            <div className="flex items-center gap-2">
              <Input
                id="pdf-file"
                type="file"
                accept=".pdf"
                ref={fileInputRef}
                onChange={handleFileChange}
                disabled={loading}
              />
              {file && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <FileText className="h-4 w-4" />
                  <span>{file.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <Label htmlFor="password">
              Password (DOB in DDMMYYYY format or PAN)
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="e.g., 01011990 or ABCDE1234F"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            <p className="text-xs text-gray-500">
              CAMS PDFs are typically password-protected with your Date of Birth
              (DDMMYYYY) or PAN number
            </p>
          </div>

          {/* Parse Button */}
          {!parsedTransactions.length && (
            <Button
              onClick={handleParsePDF}
              disabled={!file || loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Parsing PDF...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Parse PDF
                </>
              )}
            </Button>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Success Message */}
          {importStatus?.success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-green-900">Success!</p>
                <p className="text-sm text-green-700">{importStatus.message}</p>
                {importStatus.skipped > 0 && (
                  <p className="text-xs text-green-600 mt-1">
                    {importStatus.skipped} transaction(s) skipped (missing scheme codes)
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Transaction Preview */}
          {parsedTransactions.length > 0 && !importStatus && (
            <>
              <div className="space-y-2">
                <Label>Transaction Preview</Label>
                <TransactionPreview
                  transactions={parsedTransactions}
                  selectedIds={selectedIds}
                  onToggleSelection={handleToggleSelection}
                  onToggleAll={handleToggleAll}
                />
              </div>

              {parsedTransactions.some((t) => !t.schemeCode) && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-sm">
                  <p className="text-orange-900 font-medium">Note:</p>
                  <p className="text-orange-700">
                    Some transactions are missing scheme codes and will be skipped
                    during import. This can happen if the fund name couldn't be
                    matched with AMFI data.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Close
          </Button>
          {parsedTransactions.length > 0 && !importStatus && (
            <Button onClick={handleImport} disabled={selectedIds.size === 0}>
              Import {selectedIds.size} Transaction(s)
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

