// PDF Parser for CAMS Consolidated Account Statement
import { ParsedTransaction } from "@/types/portfolio";

/**
 * Parse CAMS CAS PDF and extract transactions
 * This is a client-side helper that prepares the file for server-side parsing
 */
export async function parseCAMS_PDF(
  file: File,
  password: string
): Promise<ParsedTransaction[]> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("password", password);

  try {
    const response = await fetch("/api/import-cas", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = "Failed to parse PDF";
      try {
        const error = await response.json();
        errorMessage = error.message || errorMessage;
      } catch {
        // If response is not JSON, try to get text
        const text = await response.text();
        errorMessage = text || `Server error (${response.status})`;
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    
    // Log the parsed data for debugging
    console.log("=== PARSED CAS DATA ===");
    console.log("Total transactions:", data.transactions?.length || 0);
    console.log("Valid:", data.valid);
    console.log("Invalid:", data.invalid);
    if (data.debug) {
      console.log("Text preview:", data.debug.textPreview);
    }
    console.log("Full response:", JSON.stringify(data, null, 2));
    
    return data.transactions as ParsedTransaction[];
  } catch (error) {
    console.error("Error parsing CAMS PDF:", error);
    throw error;
  }
}

/**
 * Extract transactions from PDF text content
 * CAMS format typically includes:
 * - Folio Number
 * - Scheme Name
 * - Transaction Date, Description, Amount, Units, NAV, Balance
 */
export function extractTransactionsFromText(
  text: string
): ParsedTransaction[] {
  const transactions: ParsedTransaction[] = [];
  const lines = text.split("\n");

  let currentScheme = "";
  let currentFolio = "";

  // CAMS CAS patterns
  const schemePattern = /^([A-Z][A-Za-z\s&\-\.]+(?:Fund|FUND).*?)$/;
  const folioPattern = /Folio\s*(?:No|Number)?[\s:]*([A-Z0-9\/]+)/i;
  
  // Transaction line pattern: Date, Description, Amount, Units, Price/NAV, Unit Balance
  // Example: 01-Apr-2024  Purchase  10,000.00  220.5500  45.3400  220.5500
  const transactionPattern =
    /(\d{2}-[A-Za-z]{3}-\d{4})\s+(Purchase|Redemption|Switch|Dividend|SIP)\s+(?:[\-\d,\.]+)\s+([\d,\.]+)\s+([\d,\.]+)\s+([\d,\.]+)/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Check for scheme name
    const schemeMatch = line.match(schemePattern);
    if (schemeMatch) {
      currentScheme = schemeMatch[1].trim();
      continue;
    }

    // Check for folio number
    const folioMatch = line.match(folioPattern);
    if (folioMatch) {
      currentFolio = folioMatch[1];
      continue;
    }

    // Check for transaction
    const txnMatch = line.match(transactionPattern);
    if (txnMatch && currentScheme) {
      const [, date, type, units, nav, balance] = txnMatch;

      // Parse date from DD-MMM-YYYY to YYYY-MM-DD
      const parsedDate = parseDateFromCAMS(date);
      
      // Calculate amount (units * NAV)
      const unitsNum = parseFloat(units.replace(/,/g, ""));
      const navNum = parseFloat(nav.replace(/,/g, ""));
      const amount = Math.abs(unitsNum * navNum);

      // Determine transaction type
      let transactionType: ParsedTransaction["type"] = "Purchase";
      if (type.toLowerCase().includes("redemption") || type.toLowerCase().includes("redeem")) {
        transactionType = "Redemption";
      } else if (type.toLowerCase().includes("switch")) {
        transactionType = unitsNum > 0 ? "Switch In" : "Switch Out";
      } else if (type.toLowerCase().includes("dividend")) {
        transactionType = "Dividend Reinvestment";
      }

      transactions.push({
        schemeName: currentScheme,
        folioNumber: currentFolio,
        date: parsedDate,
        type: transactionType,
        units: Math.abs(unitsNum),
        nav: navNum,
        amount: amount,
      });
    }
  }

  return transactions;
}

/**
 * Parse date from CAMS format (DD-MMM-YYYY) to ISO format (YYYY-MM-DD)
 */
function parseDateFromCAMS(dateStr: string): string {
  const months: Record<string, string> = {
    jan: "01",
    feb: "02",
    mar: "03",
    apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dec: "12",
  };

  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;

  const day = parts[0].padStart(2, "0");
  const month = months[parts[1].toLowerCase()];
  const year = parts[2];

  return `${year}-${month}-${day}`;
}

/**
 * Map scheme name to scheme code using AMFI API
 */
export async function mapSchemeNameToCode(
  schemeName: string
): Promise<string | null> {
  try {
    // Search for the fund in AMFI data
    const response = await fetch(
      `/api/amfi?search=${encodeURIComponent(schemeName)}`
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    // Find exact or close match
    if (data.funds && data.funds.length > 0) {
      // Try exact match first
      const exactMatch = data.funds.find(
        (fund: any) =>
          fund.schemeName.toLowerCase() === schemeName.toLowerCase()
      );

      if (exactMatch) {
        return exactMatch.schemeCode;
      }

      // Return first result as best guess
      return data.funds[0].schemeCode;
    }

    return null;
  } catch (error) {
    console.error("Error mapping scheme name to code:", error);
    return null;
  }
}

/**
 * Validate parsed transactions
 */
export function validateTransactions(
  transactions: ParsedTransaction[]
): {
  valid: ParsedTransaction[];
  invalid: { transaction: ParsedTransaction; reason: string }[];
} {
  const valid: ParsedTransaction[] = [];
  const invalid: { transaction: ParsedTransaction; reason: string }[] = [];

  for (const txn of transactions) {
    // Validate required fields
    if (!txn.schemeName) {
      invalid.push({ transaction: txn, reason: "Missing scheme name" });
      continue;
    }

    if (!txn.date || isNaN(new Date(txn.date).getTime())) {
      invalid.push({ transaction: txn, reason: "Invalid date" });
      continue;
    }

    if (!txn.units || txn.units <= 0) {
      invalid.push({ transaction: txn, reason: "Invalid units" });
      continue;
    }

    if (!txn.nav || txn.nav <= 0) {
      invalid.push({ transaction: txn, reason: "Invalid NAV" });
      continue;
    }

    if (!txn.amount || txn.amount <= 0) {
      invalid.push({ transaction: txn, reason: "Invalid amount" });
      continue;
    }

    valid.push(txn);
  }

  return { valid, invalid };
}

/**
 * Clean and normalize scheme name for better matching
 */
export function normalizeSchemeName(schemeName: string): string {
  return schemeName
    .trim()
    .replace(/\s+/g, " ") // Normalize whitespace
    .replace(/\(.*?\)/g, "") // Remove parenthetical content
    .replace(/\-\s*(Direct|Regular)\s*Plan/i, "") // Remove plan type
    .replace(/\-\s*(Growth|Dividend|IDCW)/i, "") // Remove option type
    .trim();
}

