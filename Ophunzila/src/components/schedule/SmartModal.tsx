import { useState } from "react";
import { X, Loader2, Wand2, Info, CheckCircle2 } from "lucide-react";

interface Props {
  onGenerate: (opts: { sessionsPerWeek: number; weeksAhead: number }) => void;
  onClose: () => void;
  loading: boolean;
  result: { created: number } | null;
}

export default function SmartModal({ onGenerate, onClose, loading, result }: Props) {
  const [sessionsPerWeek, setSessionsPerWeek] = useState(2);
  const [weeksAhead,      setWeeksAhead]      = useState(4);

  function handleGenerate() {
    onGenerate({ sessionsPerWeek, weeksAhead });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-background rounded-2xl shadow-2xl w-full max-w-md p-6 border border-border">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Wand2 className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-lg font-bold text-foreground">Smart Schedule</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        {result ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-950/40 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-lg font-bold text-foreground mb-1">Schedule Generated!</p>
            <p className="text-sm text-muted-foreground">
              {result.created === 0
                ? "No new sessions added — your schedule may already have sessions for these times."
                : `${result.created} study session${result.created !== 1 ? "s" : ""} added to your calendar.`}
            </p>
            <button
              onClick={onClose}
              className="mt-5 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary/90"
            >
              View My Schedule
            </button>
          </div>
        ) : (
          <>
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 mb-5 flex gap-2 text-sm text-primary">
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              <span>Sessions will be created based on your enrolled subjects, balanced across the week to avoid overload.</span>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Sessions per week, per subject
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map(n => (
                    <button
                      key={n}
                      onClick={() => setSessionsPerWeek(n)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                        sessionsPerWeek === n
                          ? "bg-primary text-white border-primary"
                          : "border-border text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {n}x
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Generate schedule for
                </label>
                <div className="flex gap-2">
                  {[2, 4, 6, 8].map(w => (
                    <button
                      key={w}
                      onClick={() => setWeeksAhead(w)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                        weeksAhead === w
                          ? "bg-primary text-white border-primary"
                          : "border-border text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {w}w
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={onClose}
                className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <Wand2 className="w-4 h-4" />
                Generate
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
