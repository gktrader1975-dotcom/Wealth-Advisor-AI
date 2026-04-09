import { pgTable, text, serial, timestamp, numeric, integer, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const recommendationsTable = pgTable("recommendations", {
  id: serial("id").primaryKey(),
  riskProfileId: integer("risk_profile_id").notNull(),
  summary: text("summary").notNull(),
  rationale: text("rationale").notNull(),
  timeHorizon: text("time_horizon").notNull(),
  expectedAnnualReturn: numeric("expected_annual_return", { precision: 8, scale: 4 }).notNull(),
  riskScore: numeric("risk_score", { precision: 5, scale: 2 }).notNull(),
  complianceNote: text("compliance_note").notNull(),
  assets: json("assets").notNull().$type<Array<{
    ticker: string;
    name: string;
    assetType: string;
    allocationPercent: number;
    rationale: string;
    expectedReturn: number;
    riskLevel: string;
  }>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRecommendationSchema = createInsertSchema(recommendationsTable).omit({ id: true, createdAt: true });
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type Recommendation = typeof recommendationsTable.$inferSelect;
