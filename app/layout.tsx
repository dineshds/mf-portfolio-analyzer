import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MF Portfolio Tracker | Track Your Mutual Fund Investments",
  description: "Track and analyze your Indian mutual fund portfolio with performance metrics, XIRR calculations, and benchmark comparisons against Nifty 50.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
