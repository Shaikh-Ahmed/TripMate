"use client";

import { useState } from "react";
import DestinationForm from "../components/DestinationForm";
import ItineraryResults from "../components/ItineraryResults";
import { DiscoverInput, DiscoverOutput } from "../types";

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<DiscoverOutput | null>(null);
  const [isCached, setIsCached] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDiscover = async (input: DiscoverInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to fetch itinerary");
      }

      const json = await res.json();
      setData(json.data);
      setIsCached(json.cached);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-purple-900 to-slate-900 text-white selection:bg-pink-500/30">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-black">
        Skip to main content
      </a>

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-4 py-24 sm:px-6 lg:px-8">
        {/* Decorative blobs */}
        <div className="absolute top-0 -left-4 h-72 w-72 rounded-full bg-purple-500 opacity-20 mix-blend-multiply blur-3xl filter animate-blob" />
        <div className="absolute top-0 -right-4 h-72 w-72 rounded-full bg-indigo-500 opacity-20 mix-blend-multiply blur-3xl filter animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-20 h-72 w-72 rounded-full bg-pink-500 opacity-20 mix-blend-multiply blur-3xl filter animate-blob animation-delay-4000" />

        <div className="z-10 flex w-full flex-col items-center space-y-12 text-center" id="main-content">
          <div className="space-y-6">
            <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 pb-2">
                Destination Discovery
              </span>
              <span className="block text-4xl sm:text-5xl lg:text-6xl mt-2">
                & Cultural Experiences
              </span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-indigo-100/80 sm:text-xl">
              Planning authentic travel takes hours. We do it in 10 seconds.
              Tell us where and your vibe, and our multi-agent AI builds your perfect cultural itinerary.
            </p>
          </div>

          <DestinationForm onSubmit={handleDiscover} isLoading={isLoading} />

          {error && (
            <div role="alert" className="w-full max-w-lg rounded-xl bg-red-500/10 p-4 text-sm text-red-400 ring-1 ring-inset ring-red-500/20">
              <span className="font-bold">Error:</span> {error}
            </div>
          )}

          <div className="w-full flex justify-center mt-12">
            <ItineraryResults data={data} isCached={isCached} />
          </div>
        </div>
      </div>
    </main>
  );
}
