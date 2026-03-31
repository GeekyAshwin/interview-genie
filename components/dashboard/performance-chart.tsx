interface PerformanceChartProps {
  scores: number[];
}

export function PerformanceChart({ scores }: PerformanceChartProps) {
  const safeScores = scores.length ? scores : [0];

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3">
        {safeScores.map((score, index) => (
          <div key={`${score}-${index}`} className="flex flex-1 flex-col items-center gap-2">
            <div
              className="w-full rounded-t-2xl bg-gradient-to-t from-primary to-accent"
              style={{ height: `${Math.max(score, 8)}%` }}
            />
            <span className="text-xs text-muted-foreground">#{index + 1}</span>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">Recent performance trend across your last interview sessions.</p>
    </div>
  );
}
