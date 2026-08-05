import type { FC } from "react";
import ReactMarkdown from "react-markdown";
import { Play, Headphones, BookOpen, AlertCircle } from "lucide-react";
import type { LessonContentMap } from "@/lib/api";
import type { LessonMode } from "./LessonModeSwitcher";

interface Props {
  mode:    LessonMode;
  content: LessonContentMap;
}

/* Convert a YouTube watch URL to an embeddable URL */
function toYouTubeEmbed(url: string): string {
  try {
    const u = new URL(url);
    const v = u.searchParams.get("v") || u.pathname.split("/").pop();
    if (v) return `https://www.youtube.com/embed/${v}`;
  } catch {}
  return url;
}

function EmptyMode({ icon: Icon, label }: { icon: FC<{ size?: number; className?: string }>; label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
      <Icon size={40} className="opacity-30" />
      <p className="text-sm">{label} content has not been added for this lesson yet.</p>
    </div>
  );
}

export default function LessonContent({ mode, content }: Props) {
  /* -- VIDEO -- */
  if (mode === "video") {
    const item = content.video;
    if (!item?.content_url) return <EmptyMode icon={Play} label="Video" />;

    const isYouTube = item.content_url.includes("youtube.com") || item.content_url.includes("youtu.be");
    const embedUrl  = isYouTube ? toYouTubeEmbed(item.content_url) : null;

    return (
      <div className="w-full px-4 sm:px-6">
        {embedUrl ? (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
            <iframe
              src={embedUrl}
              title="Lesson video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
          </div>
        ) : (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
            <video
              src={item.content_url}
              controls
              className="w-full h-full object-contain"
            />
          </div>
        )}
      </div>
    );
  }

  /* -- READING -- */
  if (mode === "reading") {
    const item = content.reading;
    if (!item?.text_content) return <EmptyMode icon={BookOpen} label="Reading" />;

    return (
      <div className="bg-card rounded-xl border border-border p-6 max-w-none">
        <div 
          className="prose prose-sm sm:prose-base max-w-none
            prose-headings:font-heading prose-headings:text-foreground
            prose-p:text-foreground/80 prose-p:leading-relaxed
            prose-strong:text-foreground prose-li:text-foreground/80
            prose-ul:list-disc prose-ul:pl-5 prose-ol:list-decimal prose-ol:pl-5
            prose-code:bg-muted prose-code:px-1 prose-code:rounded
            prose-table:border prose-table:border-border prose-th:bg-muted prose-th:p-2 prose-td:p-2 prose-td:border-t prose-td:border-border
            dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: item.text_content }}
        />
      </div>
    );
  }

  /* -- AUDIO -- */
  if (mode === "audio") {
    const item = content.audio;
    if (!item?.content_url) return <EmptyMode icon={Headphones} label="Audio" />;

    return (
      <div className="bg-card rounded-xl border border-border p-6 flex flex-col items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
          <Headphones size={32} className="text-primary" />
        </div>
        <p className="text-sm text-muted-foreground">Listen to the audio for this lesson</p>
        <audio
          src={item.content_url}
          controls
          className="w-full max-w-md"
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
      <AlertCircle size={16} />
      <span className="text-sm">Unknown content mode.</span>
    </div>
  );
}
