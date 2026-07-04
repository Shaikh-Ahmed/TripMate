import { NextResponse } from "next/server";
import { getApps } from "firebase-admin/app";

export async function GET() {
  const startTime = Date.now();
  
  const status = {
    status: "ok",
    services: {
      vertexAI: "configured",
      firestore: getApps().length > 0 ? "initialized" : "unconfigured",
      geminiModel: "gemini-2.5-flash",
    },
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(status, {
    headers: {
      "X-Response-Time": `${Date.now() - startTime}ms`,
    }
  });
}
