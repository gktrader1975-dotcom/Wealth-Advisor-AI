import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const riskProfilesTable = pgTable("risk_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  riskTolerance: text("risk_tolerance").notNull().default("moderate"),
  investmentHorizon: text("investment_horizon").notNull().default("medium"),
  annualIncome: numeric("annual_income", { precision: 15, scale: 2 }),
  investmentGoal: text("investment_goal").notNull(),
  age: integer("age"),
  experienceLevel: text("experience_level").notNull().default("beginner"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertRiskProfileSchema = createInsertSchema(riskProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRiskProfile = z.infer<typeof insertRiskProfileSchema>;
export type RiskProfile = typeof riskProfilesTable.$inferSelect;
