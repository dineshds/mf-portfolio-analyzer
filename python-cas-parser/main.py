# Python CAS Parser Microservice

from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import casparser
import tempfile
import os
from typing import Optional
from decimal import Decimal
from datetime import datetime

app = FastAPI(title="CAS Parser Service", version="1.0.0")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "CAS Parser Service is running", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}


def convert_decimal(value):
    """Convert Decimal to float for JSON serialization"""
    if value is None:
        return 0.0
    if isinstance(value, Decimal):
        return float(value)
    return float(value) if value else 0.0


def format_date_iso(date_value) -> str:
    """Convert various date formats to ISO format (YYYY-MM-DD)"""
    if date_value is None:
        return ''
    
    # If it's already a date object, format it
    if hasattr(date_value, 'isoformat'):
        return date_value.isoformat()
    
    # If it's a string, try to parse and reformat
    date_str = str(date_value)
    
    # Try common formats
    formats_to_try = [
        '%d-%b-%Y',   # 01-Apr-2024
        '%d/%m/%Y',   # 01/04/2024
        '%Y-%m-%d',   # 2024-04-01 (already ISO)
        '%d-%m-%Y',   # 01-04-2024
    ]
    
    for fmt in formats_to_try:
        try:
            parsed_date = datetime.strptime(date_str, fmt)
            return parsed_date.strftime('%Y-%m-%d')
        except ValueError:
            continue
    
    # If all parsing fails, return as-is
    return date_str


@app.post("/parse-cas")
async def parse_cas(
    file: UploadFile = File(...),
    password: str = Form(...),
    include_opening_balance: bool = Form(default=True)
):
    """
    Parse CAMS/KFintech CAS PDF and return structured transaction data
    
    CASData structure (Pydantic model):
    - statement_period: StatementPeriod (from_, to)
    - folios: List[Folio]
    - investor_info: InvestorInfo (name, email, address, mobile)
    - cas_type: CASFileType
    - file_type: FileType
    
    Folio structure:
    - folio: str
    - amc: str
    - schemes: List[Scheme]
    
    Scheme structure:
    - scheme: str (name)
    - isin: str (optional)
    - amfi: str (optional - AMFI code)
    - open: Decimal (opening balance units)
    - close: Decimal (closing balance units)
    - valuation: SchemeValuation (nav, value, date)
    - transactions: List[TransactionData]
    
    TransactionData structure:
    - date: date or str
    - description: str
    - amount: Decimal/float
    - units: Decimal/float
    - nav: Decimal/float
    - type: TransactionType
    """
    temp_path = None
    
    try:
        # Validate file is PDF
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="File must be a PDF")
        
        # Save uploaded file to temporary location
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_path = temp_file.name
        
        try:
            # Parse CAS using casparser - returns a CASData Pydantic model
            cas_data = casparser.read_cas_pdf(temp_path, password=password)
            
            print(f"=== CAS Data Type: {type(cas_data).__name__} ===")
            print(f"=== File Type: {cas_data.file_type} ===")
            print(f"=== CAS Type: {cas_data.cas_type} ===")
            
            # Get statement period start date for opening balance transactions (in ISO format)
            statement_start_date = '2024-04-01'  # Default
            if cas_data.statement_period and cas_data.statement_period.from_:
                statement_start_date = format_date_iso(cas_data.statement_period.from_)
            
            # Extract transactions from all folios
            transactions = []
            opening_balances = []  # Separate list for opening balance entries
            
            print(f"Number of folios: {len(cas_data.folios)}")
            
            for folio in cas_data.folios:
                folio_number = folio.folio
                amc = folio.amc
                
                print(f"Processing folio: {folio_number} (AMC: {amc})")
                print(f"  Schemes in this folio: {len(folio.schemes)}")
                
                for scheme in folio.schemes:
                    scheme_name = scheme.scheme
                    scheme_amfi = scheme.amfi  # AMFI code
                    scheme_isin = scheme.isin
                    opening_units = convert_decimal(scheme.open)
                    closing_units = convert_decimal(scheme.close)
                    
                    print(f"    Scheme: {scheme_name}")
                    print(f"      AMFI: {scheme_amfi}, ISIN: {scheme_isin}")
                    print(f"      Opening Balance: {opening_units} units")
                    print(f"      Closing Balance: {closing_units} units")
                    print(f"      Transactions: {len(scheme.transactions)}")
                    
                    # If include_opening_balance is True and there's an opening balance,
                    # create an "Opening Balance" transaction
                    if include_opening_balance and opening_units > 0:
                        # Get NAV from valuation if available, otherwise we'll need to look it up
                        opening_nav = 0.0
                        if hasattr(scheme, 'valuation') and scheme.valuation:
                            # Use the valuation NAV as a reference (it's the closing NAV)
                            opening_nav = convert_decimal(scheme.valuation.nav) if scheme.valuation.nav else 0.0
                        
                        opening_balance_txn = {
                            'schemeName': scheme_name,
                            'schemeCode': scheme_amfi,
                            'isin': scheme_isin,
                            'folioNumber': folio_number,
                            'date': statement_start_date,  # Already in ISO format
                            'description': 'Opening Balance',
                            'units': opening_units,
                            'nav': opening_nav,  # Will be updated by frontend with actual NAV
                            'amount': opening_units * opening_nav if opening_nav else 0.0,
                            'type': 'Purchase',  # Treat as Purchase for portfolio calculation
                            'isOpeningBalance': True,
                            'needsNavLookup': opening_nav == 0.0,
                        }
                        opening_balances.append(opening_balance_txn)
                        print(f"      Added opening balance: {opening_units} units")
                    
                    for txn in scheme.transactions:
                        # Debug first transaction
                        if len(transactions) == 0:
                            print(f"      First transaction:")
                            print(f"        date: {txn.date}")
                            print(f"        description: {txn.description}")
                            print(f"        amount: {txn.amount}")
                            print(f"        units: {txn.units}")
                            print(f"        nav: {txn.nav}")
                            print(f"        type: {txn.type}")
                        
                        # Convert date to ISO format string (YYYY-MM-DD)
                        txn_date = format_date_iso(txn.date)
                        
                        # Get description
                        description = txn.description or ''
                        
                        transaction = {
                            'schemeName': scheme_name,
                            'schemeCode': scheme_amfi,  # Use AMFI code as scheme code
                            'isin': scheme_isin,
                            'folioNumber': folio_number,
                            'date': txn_date,
                            'description': description,
                            'units': convert_decimal(txn.units),
                            'nav': convert_decimal(txn.nav),
                            'amount': convert_decimal(txn.amount),
                            'isOpeningBalance': False,
                        }
                        
                        # Determine transaction type from description
                        desc_lower = description.lower()
                        if 'redemption' in desc_lower or 'redeem' in desc_lower:
                            transaction['type'] = 'Redemption'
                        elif 'switch out' in desc_lower or 'switch-out' in desc_lower:
                            transaction['type'] = 'Switch Out'
                        elif 'switch in' in desc_lower or 'switch-in' in desc_lower:
                            transaction['type'] = 'Switch In'
                        elif 'switch' in desc_lower:
                            # Determine by units - positive = in, negative = out
                            if txn.units and convert_decimal(txn.units) > 0:
                                transaction['type'] = 'Switch In'
                            else:
                                transaction['type'] = 'Switch Out'
                        elif 'dividend' in desc_lower and 'reinvest' in desc_lower:
                            transaction['type'] = 'Dividend Reinvestment'
                        elif 'dividend' in desc_lower:
                            transaction['type'] = 'Dividend'
                        elif 'sip' in desc_lower or 'systematic' in desc_lower:
                            transaction['type'] = 'SIP'
                        else:
                            transaction['type'] = 'Purchase'
                        
                        transactions.append(transaction)
            
            # Combine opening balances with transactions
            all_transactions = opening_balances + transactions
            
            print(f"=== Opening balances extracted: {len(opening_balances)} ===")
            print(f"=== Regular transactions extracted: {len(transactions)} ===")
            print(f"=== Total entries: {len(all_transactions)} ===")
            
            # Extract investor info (Pydantic model)
            investor_info = {}
            if cas_data.investor_info:
                investor_info = {
                    'name': cas_data.investor_info.name or '',
                    'email': cas_data.investor_info.email or '',
                    'address': cas_data.investor_info.address or '',
                    'mobile': cas_data.investor_info.mobile or '',
                }
            
            # Extract statement period (Pydantic model)
            # Note: 'from' is aliased as 'from_' in Python
            statement_period = {'from': '', 'to': ''}
            if cas_data.statement_period:
                from_date = cas_data.statement_period.from_
                to_date = cas_data.statement_period.to
                statement_period = {
                    'from': format_date_iso(from_date) if from_date else '',
                    'to': format_date_iso(to_date) if to_date else '',
                }
            
            return {
                'success': True,
                'transactions': all_transactions,
                'totalFound': len(all_transactions),
                'openingBalanceCount': len(opening_balances),
                'transactionCount': len(transactions),
                'investorInfo': investor_info,
                'statementPeriod': statement_period,
                'casType': str(cas_data.cas_type) if cas_data.cas_type else 'UNKNOWN',
                'fileType': str(cas_data.file_type) if cas_data.file_type else 'UNKNOWN',
            }
        
        except Exception as parse_error:
            print(f"=== Parse Error: {str(parse_error)} ===")
            print(f"=== Error Type: {type(parse_error).__name__} ===")
            
            # Check if it's a password error
            error_msg = str(parse_error).lower()
            if 'password' in error_msg or 'decrypt' in error_msg or 'encrypted' in error_msg:
                raise HTTPException(
                    status_code=401,
                    detail="Invalid password or unable to decrypt PDF. CAMS PDFs typically use DOB (DDMMYYYY) or PAN as password."
                )
            else:
                raise HTTPException(
                    status_code=500,
                    detail=f"Failed to parse CAS PDF: {str(parse_error)}"
                )
        
        finally:
            # Clean up temporary file
            if temp_path and os.path.exists(temp_path):
                os.remove(temp_path)
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"=== Unexpected Error: {str(e)} ===")
        raise HTTPException(
            status_code=500,
            detail=f"Unexpected error: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
