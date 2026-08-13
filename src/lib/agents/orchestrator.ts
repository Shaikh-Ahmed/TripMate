import { GoogleGenAI } from "@google/genai";
import { DiscoverInput, DiscoverOutput } from "../../types";
import { buildAttractionPrompt, buildStorytellerPrompt, buildEventsPrompt } from "./prompts";
import { logInfo, logError } from "../logger";
import { GenerationError } from "../errors";

// Determine project dynamically or fall back to ADC defaults if possible
const project = process.env.GOOGLE_CLOUD_PROJECT || "your-project-id";
const location = process.env.GOOGLE_CLOUD_LOCATION || "us-central1";
const model = "gemini-2.5-flash"; // Upgraded to the ultra-fast 2.5 version!

export async function runDiscoverWorkflow(input: DiscoverInput): Promise<DiscoverOutput> {
  try {
    // Initialize Google Gen AI SDK for Vertex AI
    // We MUST explicitly pass the vertexai object, otherwise it defaults to Google AI Studio
    const ai = new GoogleGenAI({
      project: project,
      location: location,
      vertexai: true,
    });

    logInfo("Starting parallel prompt workflow", { destination: input.destination });

    // 1. Prepare prompts for the three specialized agents
    const pAttractions = buildAttractionPrompt(input);
    const pStories = buildStorytellerPrompt(input);
    const pEvents = buildEventsPrompt(input);

    const config = { responseMimeType: "application/json" };

    // 2. Fan out all three prompts concurrently. Note: Promise.all is
    //    all-or-nothing - one rejection discards the other two results.
    const [resAttractions, resStories, resEvents] = await Promise.all([
      ai.models.generateContent({ model: model, contents: pAttractions, config }),
      ai.models.generateContent({ model: model, contents: pStories, config }),
      ai.models.generateContent({ model: model, contents: pEvents, config }),
    ]);

    // 3. Extract JSON from responses
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const extractJson = (response: any) => {
      const text = response.text;
      try {
        return JSON.parse(text);
      } catch {
        logError("Failed to parse agent JSON output", { text });
        throw new GenerationError("Agent returned malformed JSON");
      }
    };

    const attractionsData = extractJson(resAttractions);
    const storiesData = extractJson(resStories);
    const eventsData = extractJson(resEvents);

    // 4. Merge outputs
    return {
      attractions: attractionsData.attractions || [],
      stories: storiesData.stories || [],
      events: eventsData.events || [],
    };
    
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error(String(err));
    logError("Workflow execution failed", { error: error.message, stack: error.stack });
    throw new GenerationError("Failed to generate itinerary", error);
  }
}

