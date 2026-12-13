import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clock3, GraduationCap, Layers } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal, SectionHeading } from "./ui";
import { cn } from "@/lib/utils";
import pathSciences from "@/assets/landing/path-sciences.jpg";
import pathMaths from "@/assets/landing/path-maths.jpg";
import pathLanguages from "@/assets/landing/path-languages.jpg";
import pathHumanities from "@/assets/landing/path-humanities.jpg";
import pathCommerce from "@/assets/landing/path-commerce.jpg";

type Path = {
  n: string;
  name: string;
  short: string;
  subjects: string[];
  image: string;
  level: string;
  weeks: string;
  blurb: string;
  highlight: string;
};

const paths: Path[] = [
  {
    n: "01",
    name: "Sciences",
    short: "Bio · Chem · Physics",
    subjects: ["Biology", "Chemistry", "Physics", "Physical Science"],
    image: pathSciences,
    level: "Form 1 – 4",
    weeks: "14 weeks",
    blurb:
      "Everything the exam actually tests — cells, chemical reactions and forces — with diagrams, virtual labs and past-paper drills.",
    highlight: "Includes 30+ interactive virtual experiments",
  },
  {
    n: "02",
    name: "Mathematics",
    short: "Core · Additional",
    subjects: ["Mathematics", "Additional Maths", "Statistics"],
    image: pathMaths,
    level: "Beginner friendly",
    weeks: "16 weeks",
    blurb:
      "Algebra, geometry, trigonometry and functions broken into small steps, each with worked examples you can replay.",
    highlight: "Step-by-step solutions on every past paper",
  },
  {
    n: "03",
    name: "Languages",
    short: "English · Chichewa",
    subjects: ["English", "Chichewa", "Literature"],
    image: pathLanguages,
    level: "Form 1 – 4",
    weeks: "12 weeks",
    blurb:
      "Comprehension, composition and grammar with model answers, plus spoken practice feedback from the AI tutor.",
    highlight: "Essay feedback in under a minute",
  },
  {
    n: "04",
    name: "Humanities",
    short: "Geo · History · Life Skills",
    subjects: ["Geography", "History", "Life Skills", "Social Studies"],
    image: pathHumanities,
    level: "Form 1 – 4",
    weeks: "10 weeks",
    blurb:
      "Map work, source questions and structured essays — the three places most marks are quietly lost.",
    highlight: "Source-question drills with marking schemes",
  },
  {
    n: "05",
    name: "Commerce & Agriculture",
    short: "Business · Agriculture",
    subjects: ["Business Studies", "Agriculture", "Commerce"],
    image: pathCommerce,
    level: "Beginner friendly",
    weeks: "12 weeks",
    blurb:
      "From bookkeeping basics to crop science, taught through local case studies you will recognise from home.",
    highlight: "Local case studies and field examples",
  },
];

const Paths = () => {
  const [active, setActive] = useState(0);
  const current = paths[active];

  return (
    <section
      id="paths"
      className="relative scroll-mt-20 overflow-hidden px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[1240px]">
        <SectionHeading
          index="02"
          eyebrow="Learning paths"
          title={
            <>
              Pick a path.
              <br />
              We map the <span className="text-[var(--moss)]">rest.</span>
            </>
          }
          lede="Five paths, each mapped to the MSCE syllabus. Every path has a weekly rhythm, real past-paper practice and a teacher who actually answers."
          action={
            <Link to="/signup" className="oph-link self-start">
              Find your path
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* List */}
          <div className="lg:col-span-7">
            <ul className="border-t border-[var(--line)]">
              {paths.map((p, i) => {
                const isActive = i === active;
                return (
                  <li key={p.n} className="border-b border-[var(--line)]">
                    <button
                      type="button"
                      onClick={() => setActive(i)}
                      aria-expanded={isActive}
                      className={cn(
                        "group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-4 py-5 text-left transition-colors sm:gap-x-6",
                        isActive ? "text-[var(--ink)]" : "text-[var(--ink)]/70 hover:text-[var(--ink)]",
                      )}
                    >
                      <span
                        className={cn(
                          "oph-mono transition-colors",
                          isActive ? "text-[var(--tangerine)]" : "text-[var(--muted)]",
                        )}
                      >
                        {p.n}
                      </span>
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-5">
                        <h3 className="oph-display text-[1.85rem] leading-none sm:text-[2.25rem]">
                          {p.name}
                        </h3>
                        <span className="oph-mono text-[var(--muted)]">{p.short}</span>
                      </div>
                      <span
                        className={cn(
                          "grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-300",
                          isActive
                            ? "rotate-45 border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                            : "border-[var(--line-strong)] text-[var(--ink)] group-hover:border-[var(--ink)]",
                        )}
                      >
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          key="details"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="grid gap-4 pb-6 pl-[2.4rem] sm:grid-cols-[1fr_auto] sm:items-end sm:pl-[3rem]">
                            <div>
                              <p className="max-w-[48ch] text-sm leading-relaxed text-[var(--ink-soft)]">
                                {p.blurb}
                              </p>
                              <div className="mt-4 flex flex-wrap gap-1.5">
                                {p.subjects.map((s) => (
                                  <span
                                    key={s}
                                    className="rounded-full border border-[var(--line)] px-2.5 py-1 text-[0.6875rem] font-medium text-[var(--ink-soft)]"
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <Link
                              to="/signup"
                              className="oph-link shrink-0 self-start text-[var(--tangerine-deep)] sm:self-end"
                            >
                              Start this path
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Preview card */}
          <div className="lg:col-span-5">
            <div className="sticky top-24">
              <div className="relative overflow-hidden rounded-[1.5rem] border border-[var(--line)] bg-[var(--paper)]">
                <div className="relative aspect-[5/4] overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={current.image}
                      src={current.image}
                      alt={`${current.name} study materials`}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="absolute inset-0 h-full w-full object-cover"
                      loading="lazy"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <span className="oph-mono rounded-full bg-[rgba(243,239,230,0.92)] px-3 py-1 text-[var(--ink)]">
                      {current.n} / 05
                    </span>
                    <span className="oph-mono rounded-full bg-[rgba(13,42,33,0.85)] px-3 py-1 text-[var(--paper)]">
                      {current.weeks}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-4 border-b border-[var(--line)] pb-4">
                    <span className="oph-mono flex items-center gap-1.5 text-[var(--muted)]">
                      <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {current.subjects.length} subjects
                    </span>
                    <span className="oph-mono flex items-center gap-1.5 text-[var(--muted)]">
                      <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {current.level}
                    </span>
                    <span className="oph-mono ml-auto flex items-center gap-1.5 text-[var(--muted)]">
                      <Clock3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Self-paced
                    </span>
                  </div>

                  <h4 className="oph-display mt-4 text-[1.7rem] leading-none text-[var(--ink)]">
                    {current.name} path
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {current.highlight}
                  </p>

                  <Link
                    to="/signup"
                    className="oph-btn oph-btn--dark mt-5 w-full"
                  >
                    Explore this path
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
              <p className="mt-3 text-center text-[0.75rem] text-[var(--muted)]">
                All paths include the AI tutor, quizzes and progress tracking.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Paths;
