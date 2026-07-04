"use client";

import { useState } from "react";
import { DiscoverInput } from "../types";

export default function DestinationForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (data: DiscoverInput) => void;
  isLoading: boolean;
}) {
  const [destination, setDestination] = useState("");
  const [vibe, setVibe] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (destination.trim() && vibe.trim()) {
      onSubmit({ destination: destination.trim(), vibe: vibe.trim() });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-4">
      <div className="flex flex-col space-y-2">
        <label htmlFor="destination" className="text-sm font-medium text-white/80">
          Where do you want to go?
        </label>
        <input
          id="destination"
          type="text"
          placeholder="e.g., Kyoto, Japan"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/5 p-4 text-white placeholder-white/30 backdrop-blur-md transition-colors focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/20"
          required
        />
      </div>

      <div className="flex flex-col space-y-2">
        <label htmlFor="vibe" className="text-sm font-medium text-white/80">
          What vibe are you looking for?
        </label>
        <input
          id="vibe"
          type="text"
          placeholder="e.g., Traditional, cyberpunk, relaxing"
          value={vibe}
          onChange={(e) => setVibe(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/5 p-4 text-white placeholder-white/30 backdrop-blur-md transition-colors focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/20"
          required
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 p-4 font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-indigo-500/25 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Discovering...
          </span>
        ) : (
          "Discover"
        )}
      </button>
    </form>
  );
}
