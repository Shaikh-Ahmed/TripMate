import { z } from "zod";

export const DiscoverInputSchema = z.object({
  destination: z.string().min(2).max(100),
  vibe: z.string().min(2).max(50),
});

export type DiscoverInput = z.infer<typeof DiscoverInputSchema>;

export const AttractionSchema = z.object({
  name: z.string(),
  description: z.string(),
  isOffTheBeatenPath: z.boolean(),
  locationContext: z.string(),
});

export const StorySchema = z.object({
  title: z.string(),
  content: z.string(),
  historicalSignificance: z.string(),
});

export const EventSchema = z.object({
  name: z.string(),
  description: z.string(),
  type: z.enum(["food", "community", "art", "music", "other"]),
  authenticityScore: z.number().min(1).max(10),
});

export const DiscoverOutputSchema = z.object({
  attractions: z.array(AttractionSchema),
  stories: z.array(StorySchema),
  events: z.array(EventSchema),
});

export type DiscoverOutput = z.infer<typeof DiscoverOutputSchema>;
