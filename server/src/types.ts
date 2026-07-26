import { z } from "zod";

/**
 * Mirrors sdk/types.ts's AnalyticsEvent. Kept as a plain local type (rather than
 * importing across the package boundary) so `server/` builds independently with
 * its own tsconfig/rootDir. In a real monorepo these would be a shared workspace
 * package imported by both sides.
 */
export interface AnalyticsEvent {
  id: string;
  name: string;
  properties: Record<string, unknown>;
  timestamp: number;
  sessionId: string;
  userId?: string;
}

export const analyticsEventSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  properties: z.record(z.string(), z.unknown()).default({}),
  timestamp: z.number().int().positive(),
  sessionId: z.string().min(1),
  userId: z.string().min(1).optional(),
});

export const eventBatchSchema = z.object({
  events: z.array(analyticsEventSchema).min(1).max(500),
});
