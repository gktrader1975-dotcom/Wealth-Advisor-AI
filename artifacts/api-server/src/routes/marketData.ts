import { Router, type IRouter } from "express";

const router: IRouter = Router();

const MARKET_ASSETS = [
  { ticker: "SPY", name: "SPDR S&P 500 ETF", assetType: "etf", price: 512.34, change: 4.21, changePercent: 0.83, marketCap: 517800000000, volume: 65432100, sector: "Broad Market" },
  { ticker: "AAPL", name: "Apple Inc.", assetType: "stock", price: 189.45, change: -1.23, changePercent: -0.65, marketCap: 2940000000000, volume: 54312000, sector: "Technology" },
  { ticker: "MSFT", name: "Microsoft Corporation", assetType: "stock", price: 418.12, change: 3.45, changePercent: 0.83, marketCap: 3100000000000, volume: 21543000, sector: "Technology" },
  { ticker: "GOOGL", name: "Alphabet Inc.", assetType: "stock", price: 175.23, change: 2.11, changePercent: 1.22, marketCap: 2180000000000, volume: 18765000, sector: "Technology" },
  { ticker: "AMZN", name: "Amazon.com Inc.", assetType: "stock", price: 198.65, change: -0.87, changePercent: -0.44, marketCap: 2070000000000, volume: 34521000, sector: "Consumer Discretionary" },
  { ticker: "NVDA", name: "NVIDIA Corporation", assetType: "stock", price: 875.43, change: 23.12, changePercent: 2.71, marketCap: 2160000000000, volume: 42198000, sector: "Technology" },
  { ticker: "BRK.B", name: "Berkshire Hathaway", assetType: "stock", price: 388.21, change: 1.34, changePercent: 0.35, marketCap: 868000000000, volume: 3421000, sector: "Financials" },
  { ticker: "JPM", name: "JPMorgan Chase", assetType: "stock", price: 205.34, change: -2.15, changePercent: -1.04, marketCap: 591000000000, volume: 8765000, sector: "Financials" },
  { ticker: "BTC-USD", name: "Bitcoin", assetType: "crypto", price: 67432.12, change: 1234.56, changePercent: 1.87, marketCap: 1323000000000, volume: 24567000000, sector: null },
  { ticker: "ETH-USD", name: "Ethereum", assetType: "crypto", price: 3512.89, change: -45.23, changePercent: -1.27, marketCap: 421000000000, volume: 12345000000, sector: null },
  { ticker: "TLT", name: "iShares 20+ Year Treasury Bond ETF", assetType: "etf", price: 89.45, change: 0.34, changePercent: 0.38, marketCap: 41200000000, volume: 21543000, sector: "Fixed Income" },
  { ticker: "GLD", name: "SPDR Gold Shares", assetType: "commodity", price: 198.34, change: 1.23, changePercent: 0.62, marketCap: 57300000000, volume: 8765000, sector: "Commodities" },
];

router.get("/market-data/summary", async (_req, res): Promise<void> => {
  res.json({
    lastUpdated: new Date().toISOString(),
    sentiment: "bullish",
    indices: [
      { name: "S&P 500", value: 5234.18, change: 43.21, changePercent: 0.83 },
      { name: "NASDAQ", value: 16432.56, change: 123.45, changePercent: 0.76 },
      { name: "Dow Jones", value: 39876.23, change: -87.34, changePercent: -0.22 },
      { name: "Russell 2000", value: 2076.45, change: 12.34, changePercent: 0.60 },
      { name: "VIX", value: 14.23, change: -0.87, changePercent: -5.76 },
    ],
    economicIndicators: [
      { name: "Federal Funds Rate", value: "5.25-5.50%", trend: "stable", description: "The Fed maintained rates at the current range, signaling potential cuts later this year" },
      { name: "CPI Inflation", value: "3.2% YoY", trend: "down", description: "Inflation continues to trend toward the 2% target, easing pressure on monetary policy" },
      { name: "Unemployment Rate", value: "3.8%", trend: "stable", description: "Labor market remains resilient with historically low unemployment" },
      { name: "GDP Growth", value: "2.1% QoQ", trend: "up", description: "Economy expanded at an annualized rate above expectations" },
      { name: "10-Year Treasury Yield", value: "4.32%", trend: "down", description: "Bond yields retreating as rate cut expectations build" },
      { name: "Dollar Index (DXY)", value: "104.23", trend: "stable", description: "USD relatively stable against major currencies" },
    ],
    marketNews: [
      "Fed signals patience on rate cuts, maintains current stance",
      "Tech sector leads market gains driven by AI adoption wave",
      "Corporate earnings season beats estimates across most sectors",
      "Oil prices stabilize amid geopolitical tensions and demand concerns",
      "Global equity markets showing resilience despite macro headwinds",
    ],
  });
});

router.get("/market-data/assets", async (_req, res): Promise<void> => {
  res.json(MARKET_ASSETS);
});

export default router;
