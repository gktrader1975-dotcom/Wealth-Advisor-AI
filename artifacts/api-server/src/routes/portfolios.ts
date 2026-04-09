import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, portfoliosTable, holdingsTable } from "@workspace/db";
import {
  CreatePortfolioBody,
  UpdatePortfolioBody,
  GetPortfolioParams,
  UpdatePortfolioParams,
  DeletePortfolioParams,
  AddHoldingParams,
  AddHoldingBody,
  UpdateHoldingParams,
  UpdateHoldingBody,
  DeleteHoldingParams,
  AnalyzePortfolioParams,
  ListPortfoliosResponse,
  GetPortfolioResponse,
  UpdatePortfolioResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/portfolios", async (_req, res): Promise<void> => {
  const portfolios = await db.select().from(portfoliosTable).orderBy(portfoliosTable.createdAt);
  res.json(ListPortfoliosResponse.parse(portfolios.map(p => ({
    ...p,
    totalValue: Number(p.totalValue),
    riskProfileId: p.riskProfileId ?? null,
    description: p.description ?? null,
  }))));
});

router.post("/portfolios", async (req, res): Promise<void> => {
  const parsed = CreatePortfolioBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [portfolio] = await db.insert(portfoliosTable).values({
    name: parsed.data.name,
    riskProfileId: parsed.data.riskProfileId ?? null,
    description: parsed.data.description ?? null,
    currency: parsed.data.currency ?? "USD",
    totalValue: "0",
  }).returning();
  res.status(201).json({
    ...portfolio,
    totalValue: Number(portfolio.totalValue),
    riskProfileId: portfolio.riskProfileId ?? null,
    description: portfolio.description ?? null,
  });
});

router.get("/portfolios/:id", async (req, res): Promise<void> => {
  const params = GetPortfolioParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [portfolio] = await db.select().from(portfoliosTable).where(eq(portfoliosTable.id, params.data.id));
  if (!portfolio) {
    res.status(404).json({ error: "Portfolio not found" });
    return;
  }
  const holdings = await db.select().from(holdingsTable).where(eq(holdingsTable.portfolioId, params.data.id));
  res.json(GetPortfolioResponse.parse({
    ...portfolio,
    totalValue: Number(portfolio.totalValue),
    riskProfileId: portfolio.riskProfileId ?? null,
    description: portfolio.description ?? null,
    holdings: holdings.map(h => ({
      ...h,
      quantity: Number(h.quantity),
      purchasePrice: Number(h.purchasePrice),
      currentPrice: Number(h.currentPrice),
      sector: h.sector ?? null,
    })),
  }));
});

router.patch("/portfolios/:id", async (req, res): Promise<void> => {
  const params = UpdatePortfolioParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePortfolioBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.riskProfileId !== undefined) updateData.riskProfileId = parsed.data.riskProfileId ?? null;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description ?? null;

  const [portfolio] = await db.update(portfoliosTable).set(updateData).where(eq(portfoliosTable.id, params.data.id)).returning();
  if (!portfolio) {
    res.status(404).json({ error: "Portfolio not found" });
    return;
  }
  res.json(UpdatePortfolioResponse.parse({
    ...portfolio,
    totalValue: Number(portfolio.totalValue),
    riskProfileId: portfolio.riskProfileId ?? null,
    description: portfolio.description ?? null,
  }));
});

router.delete("/portfolios/:id", async (req, res): Promise<void> => {
  const params = DeletePortfolioParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(holdingsTable).where(eq(holdingsTable.portfolioId, params.data.id));
  const [portfolio] = await db.delete(portfoliosTable).where(eq(portfoliosTable.id, params.data.id)).returning();
  if (!portfolio) {
    res.status(404).json({ error: "Portfolio not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/portfolios/:id/holdings", async (req, res): Promise<void> => {
  const params = AddHoldingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = AddHoldingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [holding] = await db.insert(holdingsTable).values({
    portfolioId: params.data.id,
    ticker: parsed.data.ticker,
    name: parsed.data.name,
    assetType: parsed.data.assetType,
    quantity: parsed.data.quantity.toString(),
    purchasePrice: parsed.data.purchasePrice.toString(),
    currentPrice: parsed.data.currentPrice.toString(),
    sector: parsed.data.sector ?? null,
  }).returning();

  const allHoldings = await db.select().from(holdingsTable).where(eq(holdingsTable.portfolioId, params.data.id));
  const totalValue = allHoldings.reduce((sum, h) => sum + Number(h.quantity) * Number(h.currentPrice), 0);
  await db.update(portfoliosTable).set({ totalValue: totalValue.toString() }).where(eq(portfoliosTable.id, params.data.id));

  res.status(201).json({
    ...holding,
    quantity: Number(holding.quantity),
    purchasePrice: Number(holding.purchasePrice),
    currentPrice: Number(holding.currentPrice),
    sector: holding.sector ?? null,
  });
});

router.patch("/portfolios/:id/holdings/:holdingId", async (req, res): Promise<void> => {
  const params = UpdateHoldingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateHoldingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (parsed.data.quantity !== undefined) updateData.quantity = parsed.data.quantity.toString();
  if (parsed.data.currentPrice !== undefined) updateData.currentPrice = parsed.data.currentPrice.toString();
  if (parsed.data.purchasePrice !== undefined) updateData.purchasePrice = parsed.data.purchasePrice.toString();

  const [holding] = await db.update(holdingsTable).set(updateData).where(eq(holdingsTable.id, params.data.holdingId)).returning();
  if (!holding) {
    res.status(404).json({ error: "Holding not found" });
    return;
  }

  const allHoldings = await db.select().from(holdingsTable).where(eq(holdingsTable.portfolioId, params.data.id));
  const totalValue = allHoldings.reduce((sum, h) => sum + Number(h.quantity) * Number(h.currentPrice), 0);
  await db.update(portfoliosTable).set({ totalValue: totalValue.toString() }).where(eq(portfoliosTable.id, params.data.id));

  res.json({
    ...holding,
    quantity: Number(holding.quantity),
    purchasePrice: Number(holding.purchasePrice),
    currentPrice: Number(holding.currentPrice),
    sector: holding.sector ?? null,
  });
});

router.delete("/portfolios/:id/holdings/:holdingId", async (req, res): Promise<void> => {
  const params = DeleteHoldingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [holding] = await db.delete(holdingsTable).where(eq(holdingsTable.id, params.data.holdingId)).returning();
  if (!holding) {
    res.status(404).json({ error: "Holding not found" });
    return;
  }

  const allHoldings = await db.select().from(holdingsTable).where(eq(holdingsTable.portfolioId, params.data.id));
  const totalValue = allHoldings.reduce((sum, h) => sum + Number(h.quantity) * Number(h.currentPrice), 0);
  await db.update(portfoliosTable).set({ totalValue: totalValue.toString() }).where(eq(portfoliosTable.id, params.data.id));

  res.sendStatus(204);
});

router.get("/portfolios/:id/analysis", async (req, res): Promise<void> => {
  const params = AnalyzePortfolioParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [portfolio] = await db.select().from(portfoliosTable).where(eq(portfoliosTable.id, params.data.id));
  if (!portfolio) {
    res.status(404).json({ error: "Portfolio not found" });
    return;
  }
  const holdings = await db.select().from(holdingsTable).where(eq(holdingsTable.portfolioId, params.data.id));

  const totalValue = holdings.reduce((sum, h) => sum + Number(h.quantity) * Number(h.currentPrice), 0);
  const totalCost = holdings.reduce((sum, h) => sum + Number(h.quantity) * Number(h.purchasePrice), 0);
  const totalGainLoss = totalValue - totalCost;
  const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

  const sectorMap: Record<string, number> = {};
  const assetTypeMap: Record<string, number> = {};
  for (const h of holdings) {
    const value = Number(h.quantity) * Number(h.currentPrice);
    const sector = h.sector ?? "Other";
    sectorMap[sector] = (sectorMap[sector] ?? 0) + value;
    assetTypeMap[h.assetType] = (assetTypeMap[h.assetType] ?? 0) + value;
  }

  const sectorAllocation = Object.entries(sectorMap).map(([category, value]) => ({
    category,
    value,
    percentage: totalValue > 0 ? (value / totalValue) * 100 : 0,
  }));

  const assetTypeAllocation = Object.entries(assetTypeMap).map(([category, value]) => ({
    category,
    value,
    percentage: totalValue > 0 ? (value / totalValue) * 100 : 0,
  }));

  const numAssetTypes = Object.keys(assetTypeMap).length;
  const diversificationScore = Math.min(100, numAssetTypes * 15 + (sectorAllocation.length * 5));

  const maxConcentration = Math.max(...assetTypeAllocation.map(a => a.percentage), 0);
  const riskScore = Math.min(100, maxConcentration * 0.8 + (holdings.filter(h => h.assetType === "crypto").length * 5));

  const withPerfData = holdings.map(h => ({
    ...h,
    quantity: Number(h.quantity),
    purchasePrice: Number(h.purchasePrice),
    currentPrice: Number(h.currentPrice),
    gainPercent: ((Number(h.currentPrice) - Number(h.purchasePrice)) / Number(h.purchasePrice)) * 100,
    sector: h.sector ?? null,
  }));

  const sorted = [...withPerfData].sort((a, b) => b.gainPercent - a.gainPercent);
  const topPerformers = sorted.slice(0, 3);
  const underperformers = sorted.slice(-3).reverse();

  res.json(AnalyzePortfolioResponse.parse({
    portfolioId: params.data.id,
    totalValue,
    totalGainLoss,
    totalGainLossPercent,
    sectorAllocation,
    assetTypeAllocation,
    riskScore,
    diversificationScore,
    topPerformers,
    underperformers,
  }));
});

export default router;
