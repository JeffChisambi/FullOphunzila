import type { FC } from "react";
import { Play, BookOpen, Headphones } from "lucide-react";
import type { LessonContentMap } from "@/lib/api";

export type LessonMode = "video" | "reading" | "audio";

interface Props {
  mode:      LessonMode;
  onChange:  (m: LessonMode) => void;
  content:   LessonContentMap;
}

const MODES: { key: LessonMode; label: string; Icon: FC<{ size?: number; className?: string }> }[] = [
  { key: "video",   label: "Video",   Icon: Play },
  { key: "reading", label: "Reading", Icon: BookOpen },
  { key: "audio",   label: "Audio",   Icon: Headphones },
];

export default function LessonModeSwitcher({ mode, onChange, content }: Props) {
  return (
    <div className="flex items-center gap-1 bg-muted/60 rounded-lg p-1 w-fit">
      {MODES.map(({ key, label, Icon }) => {
        const available = content[key] !== null;
        const active    = mode === key;
        return (
          <button
            key={key}
            onClick={() => available && onChange(key)}
            disabled={!available}
            title={!available ? `${label} not available for this lesson` : undefined}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium
              transition-all duration-150 select-none
              ${active
                ? "bg-card text-foreground shadow-sm"
                : available
                  ? "text-muted-foreground hover:text-foreground"
                  : "text-muted-foreground/40 cursor-not-allowed opacity-50"
              }
            `}
          >
            <Icon size={14} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
