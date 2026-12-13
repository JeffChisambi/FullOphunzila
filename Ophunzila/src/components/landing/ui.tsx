import { useRef, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

/* ══════════════════════════════════════════════════════════════════
   Shared editorial primitives for the Ophunzila landing page.
   Aesthetics borrowed from the Coursiva reference: mono bracket
   labels, hairline rules, giant condensed display type, numbered
   section headers and warm paper surfaces.
   ══════════════════════════════════════════════════════════════════ */

/* ── Numbered section header:  02 / Learning paths ──────────────── */
export const SectionTag = ({
  index,
  children,
  tone = "dark",
  className,
}: {
  index: string;
  children: ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) => (
  <div
    className={cn(
      "flex items-center gap-3 border-t pt-4",
      tone === "dark" ? "border-[var(--line)]" : "border-[rgba(243,239,230,0.2)]",
      className,
    )}
  >
    <span
      className={cn(
        "oph-mono px-2 py-1 leading-none",
        tone === "dark"
          ? "bg-[var(--ink)] text-[var(--paper)]"
          : "bg-[var(--paper)] text-[var(--ink)]",
      )}
    >
      {index}
    </span>
    <span
      className={cn(
        "oph-mono",
        tone === "dark" ? "text-[var(--muted)]" : "text-[rgba(243,239,230,0.6)]",
      )}
    >
      {children}
    </span>
    <span
      className={cn(
        "ml-auto hidden h-px flex-1 sm:block",
        tone === "dark" ? "bg-[var(--line)]" : "bg-[rgba(243,239,230,0.16)]",
      )}
    />
  </div>
);

/* ── Scroll reveal ──────────────────────────────────────────────── */
export const Reveal = ({
  children,
  delay = 0,
  y = 26,
  className,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

/* ── Section heading block (display title + lede + action) ──────── */
export const SectionHeading = ({
  index,
  eyebrow,
  title,
  lede,
  tone = "dark",
  align = "left",
  className,
  action,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
  action?: ReactNode;
}) => (
  <div className={className}>
    <SectionTag index={index} tone={tone}>
      {eyebrow}
    </SectionTag>
    <div
      className={cn(
        "mt-6 flex flex-col gap-6",
        align === "center"
          ? "items-center text-center"
          : "md:flex-row md:items-end md:justify-between",
      )}
    >
      <h2
        className={cn(
          "oph-display max-w-[16ch] text-[clamp(2.6rem,6vw,4.6rem)]",
          tone === "light" ? "text-[var(--paper)]" : "text-[var(--ink)]",
          align === "center" && "max-w-[22ch]",
        )}
      >
        {title}
      </h2>
      {(lede || action) && (
        <div
          className={cn(
            "flex flex-col gap-4 md:max-w-[34ch]",
            align === "center" && "items-center",
          )}
        >
          {lede && (
            <p
              className={cn(
                "oph-copy",
                tone === "light" && "!text-[rgba(243,239,230,0.66)]",
              )}
            >
              {lede}
            </p>
          )}
          {action}
        </div>
      )}
    </div>
  </div>
);

/* ── Marquee ────────────────────────────────────────────────────── */
export const Marquee = ({
  children,
  speed = "38s",
  reverse = false,
  className,
}: {
  children: ReactNode;
  speed?: string;
  reverse?: boolean;
  className?: string;
}) => (
  <div className={cn("oph-marquee-group relative flex overflow-hidden", className)}>
    <div
      className={cn("oph-marquee", reverse && "oph-marquee--reverse")}
      style={{ ["--oph-marquee-speed" as string]: speed }}
    >
      <div className="flex shrink-0 items-center">{children}</div>
      <div className="flex shrink-0 items-center" aria-hidden="true">
        {children}
      </div>
    </div>
  </div>
);
