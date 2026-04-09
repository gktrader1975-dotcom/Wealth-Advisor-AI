import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db, portfoliosTable, holdingsTable, recommendationsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/overview", async (_req, res): Promise<void> => {
  const portfolios = await db.select().from(portfoliosTable);
  const holdings = await db.select().from(holdingsTable);
  const recentRecs = await db.select().from(recommendationsTable).orderBy(desc(recommendationsTable.createdAt)).limit(3);

  const totalPortfoliosValue = portfolios.reduce((sum, p) => sum + Number(p.totalValue), 0);
  const totalHoldings = holdings.length;

  const holdingsWithPerf = holdings.map(h => ({
    ...h,
    quantity: Number(h.quantity),
    purchasePrice: Number(h.purchasePrice),
    currentPrice: Number(h.currentPrice),
    sector: h.sector ?? null,
    gainPercent: ((Number(h.currentPrice) - Number(h.purchasePrice)) / Number(h.purchasePrice)) * 100,
  }));

  const totalCurrentValue = holdingsWithPerf.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0);
  const totalCostBasis = holdingsWithPerf.reduce((sum, h) => sum + h.quantity * h.purchasePrice, 0);
  const totalGainLoss = totalCurrentValue - totalCostBasis;
  const totalGainLossPercent = totalCostBasis > 0 ? (totalGainLoss / totalCostBasis) * 100 : 0;

  const topGainers = [...holdingsWithPerf]
    .sort((a, b) => b.gainPercent - a.gainPercent)
    .slice(0, 5);

  res.json({
    totalPortfoliosValue,
    totalPortfolios: portfolios.length,
    totalHoldings,
    totalGainLoss,
    totalGainLossPercent,
    recentRecommendations: recentRecs.map(r => ({
      ...r,
      expectedAnnualReturn: Number(r.expectedAnnualReturn),
      riskScore: Number(r.riskScore),
      assets: r.assets,
    })),
    marketSentiment: "bullish",
    topGainers,
  });
});

export default router;
