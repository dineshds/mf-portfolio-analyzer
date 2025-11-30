// API route to proxy AMFI fund data requests
// This avoids CORS issues by making the request from the server

import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Fetch from AMFI server-side (no CORS issues)
    const response = await fetch('https://www.amfiindia.com/spages/NAVAll.txt', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      // Add timeout
      signal: AbortSignal.timeout(30000), // 30 seconds
    });

    if (!response.ok) {
      throw new Error(`AMFI API returned status ${response.status}`);
    }

    const text = await response.text();

    // Return the text data
    return new NextResponse(text, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate', // Cache for 24 hours
      },
    });
  } catch (error) {
    console.error('Error fetching from AMFI:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch fund data from AMFI',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

