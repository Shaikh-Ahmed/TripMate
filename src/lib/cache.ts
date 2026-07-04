import { DiscoverInput, DiscoverOutput } from "../types";
import { logInfo, logError } from "./logger";
import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Initialize Firebase Admin for real Firestore caching
let db: FirebaseFirestore.Firestore | null = null;
try {
  if (getApps().length === 0) {
    initializeApp();
  }
  db = getFirestore();
} catch (error) {
  logError("Failed to initialize Firestore cache", { error: String(error) });
}

export async function hashInput(input: Record<string, unknown>): Promise<string> {
  const normalised = JSON.stringify(input, Object.keys(input).sort())
    .toLowerCase()
    .replace(/\s+/g, " ");
  
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalised));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 20);
  } else {
    const cryptoModule = await import("crypto");
    return cryptoModule.createHash("sha256").update(normalised).digest("hex").slice(0, 20);
  }
}

export async function getCache(input: DiscoverInput): Promise<DiscoverOutput | null> {
  if (!db) return null; // Graceful fallback if no db

  try {
    const key = await hashInput(input);
    const doc = await db.collection("itinerary_cache").doc(key).get();
    
    if (doc.exists) {
      const data = doc.data() as { data: DiscoverOutput; cachedAt: number };
      if (Date.now() - data.cachedAt < 7 * 24 * 60 * 60 * 1000) {
        logInfo("Cache hit", { key });
        return data.data;
      }
    }
    
    logInfo("Cache miss", { key });
    return null;
  } catch (err) {
    logError("Cache read failed", { error: String(err) });
    return null;
  }
}

export async function setCache(input: DiscoverInput, data: DiscoverOutput): Promise<void> {
  if (!db) return; // Graceful fallback

  try {
    const key = await hashInput(input);
    await db.collection("itinerary_cache").doc(key).set({ data, cachedAt: Date.now() });
    logInfo("Cache set", { key });
  } catch (err) {
    logError("Cache write failed", { error: String(err) });
  }
}
