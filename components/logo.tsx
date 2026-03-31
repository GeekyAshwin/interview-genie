export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/20 text-lg font-bold text-primary">
        IG
      </div>
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-primary">Interview Genie</p>
        <p className="text-xs text-muted-foreground">AI-powered technical interview prep</p>
      </div>
    </div>
  );
}
