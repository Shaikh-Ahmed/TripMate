import { DiscoverInput } from "../../types";

export function sanitizeForPrompt(text: string, maxLength = 200): string {
  return text
    .replace(/[\x00-\x08\x0B-\x1F\x7F]/g, "") // control characters
    .replace(/`{3,}/g, "")                       // triple-backtick injection
    .replace(/<script[^>]*>.*?<\/script>/gi, "") // script tags
    .trim()
    .slice(0, maxLength);
}

export function buildAttractionPrompt(input: DiscoverInput): string {
  const dest = sanitizeForPrompt(input.destination);
  const vibe = sanitizeForPrompt(input.vibe);
  
  return `You are an expert travel geographic and attraction agent.
User is traveling to: ${dest}
Desired vibe/theme: ${vibe}

Return ONLY valid JSON matching this exact schema:
{
  "attractions": [
    {
      "name": "string",
      "description": "string",
      "isOffTheBeatenPath": true,
      "locationContext": "string"
    }
  ]
}

Rules:
- Generate exactly 3 attractions.
- No markdown, no explanation, no code fences, only JSON.`;
}

export function buildStorytellerPrompt(input: DiscoverInput): string {
  const dest = sanitizeForPrompt(input.destination);
  const vibe = sanitizeForPrompt(input.vibe);
  
  return `You are an expert cultural storyteller agent for ${dest}.
Desired vibe/theme: ${vibe}

Return ONLY valid JSON matching this exact schema:
{
  "stories": [
    {
      "title": "string",
      "content": "string (at least 3 sentences)",
      "historicalSignificance": "string"
    }
  ]
}

Rules:
- Generate exactly 2 immersive stories promoting local heritage.
- No markdown, no explanation, no code fences, only JSON.`;
}

export function buildEventsPrompt(input: DiscoverInput): string {
  const dest = sanitizeForPrompt(input.destination);
  const vibe = sanitizeForPrompt(input.vibe);
  
  return `You are an expert local event and authentic experience agent for ${dest}.
Desired vibe/theme: ${vibe}

Return ONLY valid JSON matching this exact schema:
{
  "events": [
    {
      "name": "string",
      "description": "string",
      "type": "food|community|art|music|other",
      "authenticityScore": 10 // number 1-10
    }
  ]
}

Rules:
- Generate exactly 3 events or experiences.
- No markdown, no explanation, no code fences, only JSON.`;
}
