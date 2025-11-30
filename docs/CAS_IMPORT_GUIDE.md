# CAMS CAS PDF Import - Testing & User Guide

## Feature Overview

The CAMS CAS PDF import feature allows users to bulk-import transactions from their Consolidated Account Statement PDF files directly into the portfolio tracker.

## How to Use

### 1. Access the Import Feature

- Click the **"Import CAS"** button on the dashboard (next to "Add Transaction")
- Or use it from the empty state if you have no transactions yet

### 2. Upload Your CAMS PDF

1. Click **"Select PDF File"** and choose your CAMS CAS PDF
2. Enter the **password** (typically your Date of Birth in DDMMYYYY format or PAN number)
3. Click **"Parse PDF"** to extract transactions

### 3. Review Transactions

The system will display a preview table showing:
- **Fund Name** - The mutual fund scheme name
- **Date** - Transaction date
- **Type** - Purchase, Redemption, etc.
- **Units** - Number of units
- **NAV** - Net Asset Value at transaction date
- **Amount** - Transaction amount
- **Status** - New, Duplicate, or Missing Code

Status indicators:
- 🟢 **New** - Ready to import
- 🟠 **No Code** - Scheme code couldn't be auto-matched (will be skipped)
- 🔴 **Duplicate** - Already exists in your portfolio (auto-deselected)

### 4. Select & Import

1. Review the auto-selected transactions
2. Check/uncheck individual transactions as needed
3. Click **"Import X Transaction(s)"** to add them to your portfolio
4. The dashboard will automatically refresh with updated data

## Testing Checklist

### Pre-Test Setup
- ✅ Dependencies installed (pdf-parse, pdf-lib)
- ✅ All components created
- ✅ API route functional
- ✅ Dashboard integrated

### Test Cases

#### Test 1: Basic Import
- [ ] Upload a valid CAMS PDF with correct password
- [ ] Verify transactions are extracted correctly
- [ ] Verify all fields (date, units, NAV, amount) are accurate
- [ ] Import selected transactions
- [ ] Verify transactions appear in dashboard

#### Test 2: Password Protection
- [ ] Try uploading without password (should show error)
- [ ] Try uploading with wrong password (should show clear error message)
- [ ] Upload with correct password (should succeed)

#### Test 3: Duplicate Detection
- [ ] Import a set of transactions
- [ ] Try importing the same PDF again
- [ ] Verify duplicates are marked and auto-deselected
- [ ] Verify only new transactions can be imported

#### Test 4: Missing Scheme Codes
- [ ] Test with funds that have unusual names
- [ ] Verify "No Code" warning is shown
- [ ] Verify these are skipped during import (not added to portfolio)

#### Test 5: Large Files
- [ ] Test with CAS containing 50+ transactions
- [ ] Verify parsing completes within reasonable time
- [ ] Verify all transactions are displayed
- [ ] Verify bulk import works correctly

#### Test 6: Edge Cases
- [ ] Empty PDF or non-CAMS PDF format
- [ ] Corrupted PDF file
- [ ] PDF with no transactions
- [ ] Transactions with zero units or negative amounts

### Expected Results

**Successful Import:**
- Transactions appear in Holdings Table
- Portfolio metrics update correctly
- No duplicate transactions created
- Correct benchmark mapping applied

**Error Handling:**
- Clear error messages for invalid password
- Warning for missing scheme codes
- Proper handling of unsupported formats

## Known Limitations

1. **Scheme Code Matching**: Not all fund names can be automatically matched to scheme codes. This depends on the AMFI API data quality.

2. **PDF Format Variations**: CAMS occasionally changes PDF format. The parser handles common formats but may need updates for new layouts.

3. **Password Formats**: Only supports DDMMYYYY (DOB) and PAN password formats used by CAMS.

4. **Transaction Types**: Currently supports Purchase, Redemption, Switch In/Out, and Dividend Reinvestment. Other types may need manual handling.

## Troubleshooting

### "Invalid password" error
- Verify you're using DOB in DDMMYYYY format (e.g., 01011990)
- Try your PAN number if DOB doesn't work
- Ensure PDF is from CAMS (not Karvy/KFintech)

### "No transactions found"
- Verify this is a Consolidated Account Statement (not a single fund statement)
- Check if PDF contains transaction data (not just holdings)
- Try exporting a fresh CAS from CAMS

### Transactions missing after import
- Check if they were marked as "No Code" (these are skipped)
- Verify they weren't detected as duplicates
- Check browser console for errors

### Wrong NAV or amounts
- Verify the source data in PDF is correct
- Check if the date format was parsed correctly
- Report the specific fund name for investigation

## Future Enhancements

- Support for Karvy/KFintech CAS format
- Manual scheme code mapping for unmatched funds
- Export feature (download transactions as CSV)
- Import history and undo functionality
- Better handling of corporate actions (bonus, split, merger)

## Technical Notes

### Files Created
- `lib/services/pdf-parser.ts` - PDF parsing logic
- `app/api/import-cas/route.ts` - Server-side API
- `components/ImportCAStatement.tsx` - Main import dialog
- `components/TransactionPreview.tsx` - Preview table
- Updated `lib/services/storage.ts` - Bulk operations
- Updated `types/portfolio.ts` - New interfaces
- Updated `app/page.tsx` - Dashboard integration

### Key Functions
- `parseCAMS_PDF()` - Client-side file upload
- `extractTransactionsFromText()` - Text parsing
- `bulkSaveTransactions()` - Batch import
- `detectDuplicateTransaction()` - Duplicate check

## Support

For issues or questions:
1. Check the console for detailed error messages
2. Verify your PDF is a valid CAMS CAS format
3. Try with a smaller date range first
4. Check the GitHub issues for known problems

