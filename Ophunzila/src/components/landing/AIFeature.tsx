import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Languages, Repeat2, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal, SectionHeading } from "./ui";
import { cn } from "@/lib/utils";

type Turn = {
  q: string;
  a: string;
  chip: string;
};

const turns: Turn[] = [
  {
    chip: "Biology · Photosynthesis",
    q: "Can you explain photosynthesis in Chichewa?",
    a: "Eya! Mu photosynthesis, chomera chimatenga kuwala kwa dzuwa, madzi ndi mpweya wa carbon dioxide, ndipo chimapanga shuga ndi oxygen. Ndiko kuti chomera chimapanga chakudya chake chokha.",
  },
  {
    chip: "Mathematics · Quadratics",
    q: "Why do we use the quadratic formula?",
    a: "Because factorising only works when the numbers are friendly. The formula x = (−b ± √(b² − 4ac)) / 2a solves every quadratic — even the ones that don't factorise neatly. Want to try one together?",
  },
  {
    chip: "Physical Science · Circuits",
    q: "I don't get why adding resistors in parallel lowers resistance.",
    a: "Think of parallel paths as extra lanes on a road. More lanes means traffic (current) moves more easily, so the total resistance drops. That's why 1/R_total = 1/R₁ + 1/R₂.",
  },
];

const abilities = [
  {
    icon: Languages,
    title: "Explains in Chichewa or English",
    body: "Ask for any topic in the language you think in. Switch mid-conversation, no penalty.",
  },
  {
    icon: Repeat2,
    title: "Repeats until it lands",
    body: "Same idea, new angle — a diagram, an analogy, a worked example. It won't give up before you do.",
  },
  {
    icon: Sparkles,
    title: "Knows the syllabus, not the internet",
    body: "Answers stay inside the MSCE syllabus, so you never revise a topic the exam doesn't test.",
  },
];

/**
 * Dark showcase for the AI tutor. Includes a small interactive chat
 * demo driven by three sample questions.
 */
const AIFeature = () => {
  const [active, setActive] = useState(0);
  const turn = turns[active];

  return (
    <section className="oph-dark-section relative overflow-hidden px-5 py-20 sm:px-8 sm:py-24">
      <div className="oph-dotted pointer-events-none absolute inset-0 opacity-[0.14]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/4 h-[26rem] w-[26rem] rounded-full opacity-[0.16] blur-[90px]"
        style={{ background: "radial-gradient(circle, #1dbb8d 0%, transparent 70%)" }}
      />

      <div className="relative mx-auto w-full max-w-[1240px]">
        <SectionHeading
          index="05"
          eyebrow="AI tutor"
          tone="light"
          title={
            <>
              A tutor that
              <br />
              never gets <span className="text-[var(--lime)]">tired.</span>
            </>
          }
          lede="Stuck at 10pm with a chapter nobody explained properly? Ask. It answers in your language, at your level, as many times as you need."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Chat demo */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[1.5rem] border border-[rgba(243,239,230,0.16)] bg-[rgba(243,239,230,0.04)]">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[rgba(243,239,230,0.14)] px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="relative grid h-9 w-9 place-items-center rounded-full bg-[var(--leaf)] text-[var(--forest-deep)]">
                    <Sparkles className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--paper)]">Ophunzila AI</p>
                    <p className="oph-mono !text-[0.5625rem] text-[rgba(243,239,230,0.5)]">
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[var(--leaf)] align-middle" />
                      Online · English / Chichewa
                    </p>
                  </div>
                </div>
                <span className="oph-mono hidden text-[rgba(243,239,230,0.4)] sm:inline">
                  Demo
                </span>
              </div>

              {/* Thread */}
              <div className="space-y-5 px-5 py-6 sm:px-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[rgba(243,239,230,0.1)] px-4 py-3 text-sm leading-relaxed text-[var(--paper)]">
                        {turn.q}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--leaf)] text-[var(--forest-deep)]">
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={2.1} />
                      </span>
                      <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-[rgba(243,239,230,0.14)] bg-[rgba(243,239,230,0.06)] px-4 py-3 text-sm leading-relaxed text-[rgba(243,239,230,0.85)]">
                        {turn.a}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Question switchers */}
              <div className="border-t border-[rgba(243,239,230,0.14)] px-5 py-4 sm:px-6">
                <p className="oph-mono mb-3 text-[rgba(243,239,230,0.4)]">Try a question</p>
                <div className="flex flex-wrap gap-2">
                  {turns.map((t, i) => (
                    <button
                      key={t.chip}
                      type="button"
                      onClick={() => setActive(i)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-left text-[0.6875rem] font-medium transition-colors",
                        i === active
                          ? "border-[var(--leaf)] bg-[var(--leaf)] text-[var(--forest-deep)]"
                          : "border-[rgba(243,239,230,0.22)] text-[rgba(243,239,230,0.68)] hover:border-[rgba(243,239,230,0.5)] hover:text-[var(--paper)]",
                      )}
                    >
                      {t.chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Abilities */}
          <div className="lg:col-span-5">
            <ul className="border-t border-[rgba(243,239,230,0.16)]">
              {abilities.map((a, i) => (
                <Reveal key={a.title} delay={i * 0.06} y={18}>
                  <li className="flex gap-4 border-b border-[rgba(243,239,230,0.16)] py-5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[rgba(243,239,230,0.2)] text-[var(--lime)]">
                      <a.icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--paper)]">{a.title}</h3>
                      <p className="mt-1 text-[0.8125rem] leading-relaxed text-[rgba(243,239,230,0.6)]">
                        {a.body}
                      </p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/signup" className="oph-btn oph-btn--accent">
                Try the AI tutor
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <Link to="/ai-tutor" className="oph-btn oph-btn--ghost-light">
                See it in action
              </Link>
            </div>

            <p className="oph-mono mt-5 text-[rgba(243,239,230,0.4)]">
              Unlimited questions on every paid plan
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIFeature;
