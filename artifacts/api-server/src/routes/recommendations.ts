import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, riskProfilesTable, recommendationsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  GenerateRecommendationBody,
  GetRecommendationParams,
  DeleteRecommendationParams,
  ListRecommendationsResponse,
  GetRecommendationResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeRecommendation(rec: typeof recommendationsTable.$inferSelect) {
  return {
    ...rec,
    expectedAnnualReturn: Number(rec.expectedAnnualReturn),
    riskScore: Number(rec.riskScore),
    assets: rec.assets as Array<{
      ticker: string;
      name: string;
      assetType: string;
      allocationPercent: number;
      rationale: string;
      expectedReturn: number;
      riskLevel: string;
    }>,
  };
}

router.get("/recommendations", async (_req, res): Promise<void> => {
  const recs = await db.select().from(recommendationsTable).orderBy(recommendationsTable.createdAt);
  res.json(ListRecommendationsResponse.parse(recs.map(serializeRecommendation)));
});

router.post("/recommendations", async (req, res): Promise<void> => {
  const parsed = GenerateRecommendationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db.select().from(riskProfilesTable).where(eq(riskProfilesTable.id, parsed.data.riskProfileId));
  if (!profile) {
    res.status(404).json({ error: "Risk profile not found" });
    return;
  }

  const systemPrompt = `You are an expert investment advisor AI. Generate detailed, personalized investment recommendations based on the user's risk profile.
Always respond with a valid JSON object matching exactly this structure:
{
  "summary": "Brief executive summary of the recommendation strategy",
  "rationale": "Detailed rationale explaining why this portfolio allocation suits the investor profile",
  "timeHorizon": "e.g., '5-10 years', '3-5 years'",
  "expectedAnnualReturn": <number between 3 and 20>,
  "riskScore": <number between 1 and 100>,
  "complianceNote": "Standard regulatory disclaimer",
  "assets": [
    {
      "ticker": "TICKER",
      "name": "Asset Name",
      "assetType": "stock|etf|bond|crypto|commodity|real_estate|cash",
      "allocationPercent": <number, all assets should sum to 100>,
      "rationale": "Why this specific asset",
      "expectedReturn": <annual % return>,
      "riskLevel": "low|medium|high"
    }
  ]
}`;

  const userMessage = `Generate investment recommendations for:
- Name: ${profile.name}
- Risk Tolerance: ${profile.riskTolerance}
- Investment Horizon: ${profile.investmentHorizon}
- Investment Goal: ${profile.investmentGoal}
- Experience Level: ${profile.experienceLevel}
${profile.age ? `- Age: ${profile.age}` : ""}
${profile.annualIncome ? `- Annual Income: $${Number(profile.annualIncome).toLocaleString()}` : ""}
${parsed.data.additionalContext ? `- Additional context: ${parsed.data.additionalContext}` : ""}

Provide 6-10 specific investment recommendations that form a cohesive, diversified portfolio appropriate for this profile. Include real tickers for well-known assets.`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    res.status(500).json({ error: "Failed to generate recommendation" });
    return;
  }

  const aiResult = JSON.parse(content);
  const [rec] = await db.insert(recommendationsTable).values({
    riskProfileId: parsed.data.riskProfileId,
    summary: aiResult.summary,
    rationale: aiResult.rationale,
    timeHorizon: aiResult.timeHorizon,
    expectedAnnualReturn: aiResult.expectedAnnualReturn.toString(),
    riskScore: aiResult.riskScore.toString(),
    complianceNote: aiResult.complianceNote,
    assets: aiResult.assets,
  }).returning();

  res.status(201).json(GetRecommendationResponse.parse(serializeRecommendation(rec)));
});

router.get("/recommendations/:id", async (req, res): Promise<void> => {
  const params = GetRecommendationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [rec] = await db.select().from(recommendationsTable).where(eq(recommendationsTable.id, params.data.id));
  if (!rec) {
    res.status(404).json({ error: "Recommendation not found" });
    return;
  }
  res.json(GetRecommendationResponse.parse(serializeRecommendation(rec)));
});

router.delete("/recommendations/:id", async (req, res): Promise<void> => {
  const params = DeleteRecommendationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [rec] = await db.delete(recommendationsTable).where(eq(recommendationsTable.id, params.data.id)).returning();
  if (!rec) {
    res.status(404).json({ error: "Recommendation not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
