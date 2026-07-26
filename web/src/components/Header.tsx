interface HeaderProps {
  live: boolean;
}

export function Header({ live }: HeaderProps) {
  return (
    <header className="px-6 pt-8 pb-0 md:px-10 md:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-dusk-amber">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 17c1.5-5 3-9 5-9 1.4 0 1.4 2.2 2.6 2.2 1.4 0 1.7-3.2 3.2-3.2 2 0 3.5 5.5 5.2 10"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M3 19h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.4" />
            </svg>
            <span className="font-display text-sm font-semibold uppercase tracking-[0.28em]">
              Kamel Ride
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-dusk-text md:text-4xl">
            Event Analytics
          </h1>
          <p className="mt-1 font-body text-sm text-dusk-muted">
            Trip lifecycle events, collected and aggregated in real time.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-dusk-border bg-dusk-panel px-3 py-1.5 font-mono text-xs text-dusk-muted">
          <span
            className={`h-2 w-2 rounded-full ${live ? "bg-dusk-teal animate-blink" : "bg-dusk-muted"}`}
            aria-hidden="true"
          />
          {live ? "LIVE" : "IDLE"}
        </div>
      </div>

      {/* Signature element: an animated route trace, standing in for a live GPS ping. */}
      <div className="relative mt-6 h-[2px] w-full overflow-hidden bg-dusk-border">
        <div className="h-full w-full bg-route-line opacity-70" />
        {live && (
          <div className="absolute -top-[3px] left-0 h-2 w-2 rounded-full bg-dusk-amber shadow-[0_0_10px_2px_rgba(232,163,61,0.7)] animate-pulse_dot" />
        )}
      </div>
    </header>
  );
}
