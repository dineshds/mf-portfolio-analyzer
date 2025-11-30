// Check localStorage for transactions
if (typeof window !== 'undefined') {
  const txns = localStorage.getItem('mf_transactions');
  if (txns) {
    const parsed = JSON.parse(txns);
    console.log('Transactions:', JSON.stringify(parsed, null, 2));
  } else {
    console.log('No transactions found');
  }
}
