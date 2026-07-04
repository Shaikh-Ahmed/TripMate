"use client";

import { DiscoverOutput } from "../types";

export default function ItineraryResults({
  data,
  isCached,
}: {
  data: DiscoverOutput | null;
  isCached: boolean;
}) {
  if (!data) return null;

  return (
    <div
      className="w-full max-w-4xl space-y-12 rounded-3xl border border-white/10 bg-black/40 p-8 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-700"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-white">Your Immersive Itinerary</h2>
        {isCached && (
          <span className="flex items-center gap-2 rounded-full bg-green-500/20 px-4 py-1.5 text-sm font-semibold text-green-300 ring-1 ring-inset ring-green-500/30">
            ⚡ Cached (<span className="tabular-nums">100ms</span>)
          </span>
        )}
      </div>

      <section aria-labelledby="attractions-heading" className="space-y-6">
        <h3 id="attractions-heading" className="text-2xl font-semibold text-indigo-300">
          📍 Key Attractions & Hidden Gems
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.attractions.map((attr, i) => (
            <div key={i} className="group relative rounded-2xl bg-white/5 p-6 transition-colors hover:bg-white/10">
              {attr.isOffTheBeatenPath && (
                <span className="absolute -top-3 right-4 rounded-full bg-pink-500/20 px-3 py-1 text-xs font-bold text-pink-300 ring-1 ring-pink-500/30">
                  Hidden Gem
                </span>
              )}
              <h4 className="text-xl font-bold text-white mb-2">{attr.name}</h4>
              <p className="text-sm text-white/70 mb-4">{attr.description}</p>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-indigo-200">Context: {attr.locationContext}</p>
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(attr.name)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
                  aria-label={`View ${attr.name} on Google Maps`}
                >
                  📍 View on Maps
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="stories-heading" className="space-y-6">
        <h3 id="stories-heading" className="text-2xl font-semibold text-amber-300">
          📜 Cultural Stories & Heritage
        </h3>
        <div className="space-y-6">
          {data.stories.map((story, i) => (
            <article key={i} className="rounded-2xl border-l-4 border-amber-500 bg-gradient-to-r from-amber-500/10 to-transparent p-6">
              <h4 className="text-xl font-bold text-white mb-3">{story.title}</h4>
              <p className="text-white/80 leading-relaxed mb-4">{story.content}</p>
              <p className="text-sm text-amber-200">
                <strong className="font-semibold text-amber-400">Significance:</strong> {story.historicalSignificance}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="events-heading" className="space-y-6">
        <h3 id="events-heading" className="text-2xl font-semibold text-emerald-300">
          🎉 Local Events & Experiences
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {data.events.map((event, i) => (
            <div key={i} className="rounded-2xl bg-white/5 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-xl font-bold text-white pr-4">{event.name}</h4>
                  <span className="rounded-md bg-emerald-500/20 px-2 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    {event.type}
                  </span>
                </div>
                <p className="text-sm text-white/70 mb-4">{event.description}</p>
                <a 
                  href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.name)}&details=${encodeURIComponent(event.description)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-block mb-4 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                  aria-label={`Add ${event.name} to Google Calendar`}
                >
                  📅 Add to Calendar
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-emerald-200">Authenticity:</span>
                <div className="flex flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500" 
                    style={{ width: `${(event.authenticityScore / 10) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-emerald-400 tabular-nums">{event.authenticityScore}/10</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
