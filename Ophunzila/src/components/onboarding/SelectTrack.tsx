import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { FlaskConical, BookOpen, CheckCircle2 } from "lucide-react";
import { useOnboarding, TrackType } from "@/contexts/OnboardingContext";

interface Props {
  onNext: () => void;
  onBack: () => void;
}

const TRACKS: {
  id:          TrackType;
  label:       string;
  icon:        ReactNode;
  description: string;
  subjects:    string[];
}[] = [
  {
    id:          "sciences",
    label:       "Sciences",
    icon:        <FlaskConical size={26} />,
    description: "Ideal for students pursuing medicine, engineering, or natural sciences.",
    subjects:    ["Mathematics", "Biology", "Chemistry", "Physics", "Agricultural Science", "Computer Studies"],
  },
  {
    id:          "humanities",
    label:       "Humanities",
    icon:        <BookOpen size={26} />,
    description: "Perfect for students interested in law, business, social sciences, or arts.",
    subjects:    ["English", "History", "Geography", "Civic Education", "Bible Knowledge", "French", "Chichewa"],
  },
];

export default function SelectTrack({ onNext, onBack }: Props) {
  const { state, setTrack } = useOnboarding();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading font-extrabold text-2xl text-foreground">
          Choose your track
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          This determines which subjects are shown to you.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {TRACKS.map((track, i) => {
          const selected = state.track === track.id;
          return (
            <motion.button
              key={track.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => setTrack(track.id)}
              className={`relative flex flex-col gap-4 p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                selected
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
              }`}
            >
              {selected && (
                <CheckCircle2 size={18} className="absolute top-3 right-3 text-primary" />
              )}

              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                selected ? "bg-primary text-white" : "bg-muted text-muted-foreground"
              }`}>
                {track.icon}
              </div>

              <div>
                <p className="font-bold text-foreground text-lg">{track.label}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {track.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-1">
                {track.subjects.slice(0, 4).map(s => (
                  <span
                    key={s}
                    className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full ${
                      selected
                        ? "bg-primary/15 text-primary"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {s}
                  </span>
                ))}
                {track.subjects.length > 4 && (
                  <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                    +{track.subjects.length - 4} more
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 border border-border bg-card text-foreground font-semibold py-3.5 rounded-xl text-sm hover:bg-muted/50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!state.track}
          className="flex-1 bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
