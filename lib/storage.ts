/**
 * Storage Module
 * 
 * Re-exports from the services directory for backward compatibility.
 * All storage-related functions are now in lib/services/storage.ts
 * 
 * @module lib/storage
 * @see lib/services/storage.ts for the main implementation
 */

export {
  getTransactions,
  saveTransaction,
  updateTransaction,
  deleteTransaction,
  clearAllTransactions,
  getTransactionsByScheme,
  fixBrokenTransactions,
  bulkSaveTransactions,
  detectDuplicateTransaction,
  exportTransactionsToJSON,
  importTransactionsFromJSON,
} from "./services/storage";
