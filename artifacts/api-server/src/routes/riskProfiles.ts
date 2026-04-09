import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, riskProfilesTable } from "@workspace/db";
import {
  CreateRiskProfileBody,
  UpdateRiskProfileBody,
  GetRiskProfileParams,
  UpdateRiskProfileParams,
  DeleteRiskProfileParams,
  ListRiskProfilesResponse,
  GetRiskProfileResponse,
  UpdateRiskProfileResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/risk-profiles", async (_req, res): Promise<void> => {
  const profiles = await db.select().from(riskProfilesTable).orderBy(riskProfilesTable.createdAt);
  res.json(ListRiskProfilesResponse.parse(profiles.map(p => ({
    ...p,
    annualIncome: p.annualIncome !== null ? Number(p.annualIncome) : null,
    age: p.age ?? null,
  }))));
});

router.post("/risk-profiles", async (req, res): Promise<void> => {
  const parsed = CreateRiskProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [profile] = await db.insert(riskProfilesTable).values({
    name: parsed.data.name,
    riskTolerance: parsed.data.riskTolerance,
    investmentHorizon: parsed.data.investmentHorizon,
    annualIncome: parsed.data.annualIncome?.toString() ?? null,
    investmentGoal: parsed.data.investmentGoal,
    age: parsed.data.age ?? null,
    experienceLevel: parsed.data.experienceLevel,
  }).returning();
  res.status(201).json(GetRiskProfileResponse.parse({
    ...profile,
    annualIncome: profile.annualIncome !== null ? Number(profile.annualIncome) : null,
    age: profile.age ?? null,
  }));
});

router.get("/risk-profiles/:id", async (req, res): Promise<void> => {
  const params = GetRiskProfileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [profile] = await db.select().from(riskProfilesTable).where(eq(riskProfilesTable.id, params.data.id));
  if (!profile) {
    res.status(404).json({ error: "Risk profile not found" });
    return;
  }
  res.json(GetRiskProfileResponse.parse({
    ...profile,
    annualIncome: profile.annualIncome !== null ? Number(profile.annualIncome) : null,
    age: profile.age ?? null,
  }));
});

router.patch("/risk-profiles/:id", async (req, res): Promise<void> => {
  const params = UpdateRiskProfileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateRiskProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.riskTolerance !== undefined) updateData.riskTolerance = parsed.data.riskTolerance;
  if (parsed.data.investmentHorizon !== undefined) updateData.investmentHorizon = parsed.data.investmentHorizon;
  if (parsed.data.annualIncome !== undefined) updateData.annualIncome = parsed.data.annualIncome?.toString() ?? null;
  if (parsed.data.investmentGoal !== undefined) updateData.investmentGoal = parsed.data.investmentGoal;
  if (parsed.data.age !== undefined) updateData.age = parsed.data.age ?? null;
  if (parsed.data.experienceLevel !== undefined) updateData.experienceLevel = parsed.data.experienceLevel;

  const [profile] = await db.update(riskProfilesTable).set(updateData).where(eq(riskProfilesTable.id, params.data.id)).returning();
  if (!profile) {
    res.status(404).json({ error: "Risk profile not found" });
    return;
  }
  res.json(UpdateRiskProfileResponse.parse({
    ...profile,
    annualIncome: profile.annualIncome !== null ? Number(profile.annualIncome) : null,
    age: profile.age ?? null,
  }));
});

router.delete("/risk-profiles/:id", async (req, res): Promise<void> => {
  const params = DeleteRiskProfileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [profile] = await db.delete(riskProfilesTable).where(eq(riskProfilesTable.id, params.data.id)).returning();
  if (!profile) {
    res.status(404).json({ error: "Risk profile not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
