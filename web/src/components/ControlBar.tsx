const WINDOWS = [
  { label: "15m", minutes: 15 },
  { label: "1h", minutes: 60 },
  { label: "6h", minutes: 360 },
  { label: "24h", minutes: 1440 },
];

interface ControlBarProps {
  windowMinutes: number;
  onWindowChange: (minutes: number) => void;
  simulating: boolean;
  onToggleSimulate: () => void;
}

export function ControlBar({ windowMinutes, onWindowChange, simulating, onToggleSimulate }: ControlBarProps) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-6 md:px-10">
      <div className="flex items-center gap-1 rounded-lg border border-dusk-border bg-dusk-panel p-1">
        {WINDOWS.map((w) => (
          <button
            key={w.minutes}
            onClick={() => onWindowChange(w.minutes)}
            className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${
              windowMinutes === w.minutes
                ? "bg-dusk-amber text-dusk-bg"
                : "text-dusk-muted hover:text-dusk-text"
            }`}
          >
            {w.label}
          </button>
        ))}
      </div>

      <button
        onClick={onToggleSimulate}
        className={`flex items-center gap-2 rounded-lg border px-4 py-2 font-mono text-xs font-medium transition-colors ${
          simulating
            ? "border-dusk-rose/40 bg-dusk-rose/10 text-dusk-rose hover:bg-dusk-rose/15"
            : "border-dusk-amber/40 bg-dusk-amber/10 text-dusk-amber hover:bg-dusk-amber/15"
        }`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${simulating ? "bg-dusk-rose animate-blink" : "bg-dusk-amber"}`} />
        {simulating ? "Stop simulated traffic" : "Simulate traffic"}
      </button>
    </div>
  );
}
