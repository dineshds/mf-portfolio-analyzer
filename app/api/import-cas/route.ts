// API Route for importing CAMS CAS PDF
// This proxies to the Python casparser microservice
import { NextRequest, NextResponse } from "next/server";
import { mapSchemeNameToCode } from "@/lib/services/pdf-parser";
import { ParsedTransaction } from "@/types/portfolio";

const PYTHON_SERVICE_URL = process.env.PYTHON_CAS_PARSER_URL || "http://localhost:8000";

// Fetch historical NAV for a scheme on a specific date
async function fetchHistoricalNav(schemeCode: string, date: string): Promise<number | null> {
  try {
    // AMFI API doesn't provide historical NAV directly
    // We'll use mfapi.in which has historical data
    const response = await fetch(`https://api.mfapi.in/mf/${schemeCode}`);
    if (!response.ok) return null;
    
    const data = await response.json();
    if (!data.data || !Array.isArray(data.data)) return null;
    
    // Find NAV for the specific date or closest available date
    const targetDate = new Date(date);
    const targetDateStr = `${String(targetDate.getDate()).padStart(2, '0')}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${targetDate.getFullYear()}`;
    
    // Look for exact match first
    for (const entry of data.data) {
      if (entry.date === targetDateStr) {
        return parseFloat(entry.nav);
      }
    }
    
    // If no exact match, find closest date within 7 days
    for (const entry of data.data) {
      const [day, month, year] = entry.date.split('-');
      const entryDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      const diffDays = Math.abs((targetDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 7) {
        console.log(`Found NAV ${entry.nav} for ${schemeCode} on ${entry.date} (target: ${targetDateStr})`);
        return parseFloat(entry.nav);
      }
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching historical NAV for ${schemeCode}:`, error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("=== Import CAS API called ===");
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const password = formData.get("password") as string;

    console.log("File:", file?.name, "Size:", file?.size);
    console.log("Password provided:", !!password);

    if (!file) {
      return NextResponse.json(
        { success: false, message: "No file provided" },
        { status: 400 }
      );
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { success: false, message: "File must be a PDF" },
        { status: 400 }
      );
    }

    // Forward request to Python casparser service
    console.log("Forwarding to Python casparser service at:", PYTHON_SERVICE_URL);
    
    try {
      const pythonResponse = await fetch(`${PYTHON_SERVICE_URL}/parse-cas`, {
        method: "POST",
        body: formData,
      });

      if (!pythonResponse.ok) {
        const errorData = await pythonResponse.json().catch(() => ({ detail: "Unknown error" }));
        console.error("Python service error:", errorData);
        return NextResponse.json(
          {
            success: false,
            message: errorData.detail || "Failed to parse CAS PDF",
          },
          { status: pythonResponse.status }
        );
      }

      const pythonData = await pythonResponse.json();
      console.log("Python service returned:", pythonData.totalFound, "transactions");
      console.log("Opening balances:", pythonData.openingBalanceCount || 0);
      console.log("Regular transactions:", pythonData.transactionCount || 0);

      if (!pythonData.success || !pythonData.transactions) {
        return NextResponse.json(
          {
            success: false,
            message: "No transactions found in the PDF",
          },
          { status: 400 }
        );
      }

      const transactions = pythonData.transactions as (ParsedTransaction & { 
        isOpeningBalance?: boolean; 
        needsNavLookup?: boolean;
      })[];
      
      console.log("=== Sample Transactions (first 3) ===");
      console.log(JSON.stringify(transactions.slice(0, 3), null, 2));

      // Process transactions - map scheme names and fetch historical NAV for opening balances
      console.log("Processing transactions...");
      const enhancedTransactions = await Promise.all(
        transactions.map(async (txn) => {
          let enhancedTxn = { ...txn };
          
          // Map scheme name to code if not present
          if (!enhancedTxn.schemeCode) {
            const schemeCode = await mapSchemeNameToCode(txn.schemeName);
            console.log(`Mapped "${txn.schemeName}" -> ${schemeCode || 'NOT FOUND'}`);
            enhancedTxn.schemeCode = schemeCode || undefined;
          }
          
          // For opening balance entries, fetch historical NAV
          if (txn.isOpeningBalance && txn.needsNavLookup && enhancedTxn.schemeCode) {
            console.log(`Fetching historical NAV for ${enhancedTxn.schemeCode} on ${txn.date}`);
            const historicalNav = await fetchHistoricalNav(enhancedTxn.schemeCode, txn.date);
            if (historicalNav) {
              enhancedTxn.nav = historicalNav;
              enhancedTxn.amount = enhancedTxn.units * historicalNav;
              console.log(`  NAV: ${historicalNav}, Amount: ${enhancedTxn.amount}`);
            }
          }
          
          return enhancedTxn;
        })
      );

      console.log("=== Final Enhanced Transactions (count) ===");
      console.log("Total:", enhancedTransactions.length);

      return NextResponse.json({
        success: true,
        transactions: enhancedTransactions,
        totalFound: pythonData.totalFound,
        openingBalanceCount: pythonData.openingBalanceCount || 0,
        transactionCount: pythonData.transactionCount || 0,
        investorInfo: pythonData.investorInfo,
        statementPeriod: pythonData.statementPeriod,
        casType: pythonData.casType,
      });
    } catch (fetchError: any) {
      console.error("Error calling Python service:", fetchError);
      
      // Check if Python service is not running
      if (fetchError.code === 'ECONNREFUSED') {
        return NextResponse.json(
          {
            success: false,
            message: "CAS Parser service is not running. Please start the Python microservice on port 8000. See python-cas-parser/README.md for instructions.",
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: `Failed to connect to CAS parser service: ${fetchError.message}`,
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Unexpected error in import-cas API:", error);
    console.error("Error stack:", error.stack);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "An unexpected error occurred",
        error: error.toString(),
      },
      { status: 500 }
    );
  }
}

// Handle OPTIONS for CORS if needed
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
