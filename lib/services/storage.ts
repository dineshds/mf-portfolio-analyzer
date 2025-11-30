// LocalStorage utility functions for managing transactions

import { Transaction } from "@/types/portfolio";

const STORAGE_KEY = "mf_transactions";

/**
 * Get all transactions from LocalStorage
 */
export function getTransactions(): Transaction[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return [];
    }
    return JSON.parse(data) as Transaction[];
  } catch (error) {
    console.error("Error reading transactions from localStorage:", error);
    return [];
  }
}

/**
 * Save a new transaction to LocalStorage
 */
export function saveTransaction(transaction: Transaction): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const transactions = getTransactions();
    transactions.push(transaction);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error("Error saving transaction to localStorage:", error);
    throw new Error("Failed to save transaction");
  }
}

/**
 * Update an existing transaction
 */
export function updateTransaction(
  id: string,
  data: Partial<Transaction>
): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const transactions = getTransactions();
    const index = transactions.findIndex((t) => t.id === id);

    if (index === -1) {
      throw new Error("Transaction not found");
    }

    transactions[index] = { ...transactions[index], ...data };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error("Error updating transaction:", error);
    throw new Error("Failed to update transaction");
  }
}

/**
 * Delete a transaction by ID
 */
export function deleteTransaction(id: string): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const transactions = getTransactions();
    const filtered = transactions.filter((t) => t.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error deleting transaction:", error);
    throw new Error("Failed to delete transaction");
  }
}

/**
 * Clear all transactions (useful for testing/reset)
 */
export function clearAllTransactions(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing transactions:", error);
    throw new Error("Failed to clear transactions");
  }
}

/**
 * Get transactions for a specific scheme code
 */
export function getTransactionsByScheme(schemeCode: string): Transaction[] {
  const transactions = getTransactions();
  return transactions.filter((t) => t.schemeCode === schemeCode);
}

/**
 * Fix broken transactions that have missing or invalid units/amount/nav
 * Recalculates missing fields based on available data
 */
export function fixBrokenTransactions(): number {
  if (typeof window === "undefined") {
    return 0;
  }

  try {
    const transactions = getTransactions();
    let fixedCount = 0;

    const fixedTransactions = transactions.map((txn) => {
      // Check if transaction has invalid values
      const hasInvalidUnits = !txn.units || txn.units === 0 || isNaN(txn.units);
      const hasInvalidAmount = !txn.amount || txn.amount === 0 || isNaN(txn.amount);
      const hasInvalidNav = !txn.nav || txn.nav === 0 || isNaN(txn.nav);

      // If all three are invalid, we can't fix it
      if (hasInvalidUnits && hasInvalidAmount && hasInvalidNav) {
        return txn;
      }

      let fixed = { ...txn };
      let needsFix = false;

      // Calculate units if missing but we have amount and nav
      if (hasInvalidUnits && !hasInvalidAmount && !hasInvalidNav) {
        fixed.units = fixed.amount / fixed.nav;
        needsFix = true;
      }

      // Calculate amount if missing but we have units and nav
      if (hasInvalidAmount && !hasInvalidUnits && !hasInvalidNav) {
        fixed.amount = fixed.units * fixed.nav;
        needsFix = true;
      }

      // Calculate nav if missing but we have units and amount
      if (hasInvalidNav && !hasInvalidUnits && !hasInvalidAmount) {
        fixed.nav = fixed.amount / fixed.units;
        needsFix = true;
      }

      if (needsFix) {
        fixedCount++;
      }

      return fixed;
    });

    if (fixedCount > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fixedTransactions));
    }

    return fixedCount;
  } catch (error) {
    console.error("Error fixing broken transactions:", error);
    return 0;
  }
}

/**
 * Bulk save transactions to LocalStorage
 * Useful for importing multiple transactions at once
 */
export function bulkSaveTransactions(transactions: Transaction[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const existingTransactions = getTransactions();
    const allTransactions = [...existingTransactions, ...transactions];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allTransactions));
  } catch (error) {
    console.error("Error bulk saving transactions:", error);
    throw new Error("Failed to bulk save transactions");
  }
}

/**
 * Detect if a transaction is a duplicate
 * Checks by scheme code, date, amount, and units
 */
export function detectDuplicateTransaction(newTxn: Transaction): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const transactions = getTransactions();

  return transactions.some(
    (txn) =>
      txn.schemeCode === newTxn.schemeCode &&
      txn.date === newTxn.date &&
      Math.abs(txn.amount - newTxn.amount) < 0.01 && // Allow small float differences
      Math.abs(txn.units - newTxn.units) < 0.0001 // Allow small float differences
  );
}

/**
 * Export transactions to JSON string
 * Useful for backup or transferring data
 */
export function exportTransactionsToJSON(): string {
  const transactions = getTransactions();
  return JSON.stringify(transactions, null, 2);
}

/**
 * Import transactions from JSON string
 * Can merge with existing or replace all
 */
export function importTransactionsFromJSON(
  jsonString: string,
  replaceAll: boolean = false
): number {
  if (typeof window === "undefined") {
    return 0;
  }

  try {
    const importedTransactions = JSON.parse(jsonString) as Transaction[];

    if (!Array.isArray(importedTransactions)) {
      throw new Error("Invalid JSON format");
    }

    if (replaceAll) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(importedTransactions));
      return importedTransactions.length;
    } else {
      bulkSaveTransactions(importedTransactions);
      return importedTransactions.length;
    }
  } catch (error) {
    console.error("Error importing transactions from JSON:", error);
    throw new Error("Failed to import transactions");
  }
}

