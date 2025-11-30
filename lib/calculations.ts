/**
 * Calculations Module
 * 
 * Re-exports from the utils directory for backward compatibility.
 * All calculation functions are now in lib/utils/calculations.ts
 * 
 * @module lib/calculations
 * @see lib/utils/calculations.ts for the main implementation
 */

export {
  calculateXIRR,
  calculateAbsoluteReturn,
  calculatePortfolioGrowth,
  calculateBeta,
  calculateAlpha,
  calculateReturns,
  normalizeGrowth,
  calculateAnnualizedReturn,
} from "./utils/calculations";
