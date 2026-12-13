import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Marquee, Reveal } from "./ui";
import heroStudent from "@/assets/landing/hero-student.jpg";
import learnerConfident from "@/assets/landing/learner-confident.jpg";
import mentorSession from "@/assets/landing/mentor-session.jpg";

const subjects = [
  "Mathematics",
  "Biology",
  "Physical Science",
  "English",
  "Chichewa",
  "Geography",
  "History",
  "Agriculture",
  "Life Skills",
  "Business Studies",
  "Chemistry",
  "Physics",
];

const stats = [
  { value: "10", label: "subjects mapped across the full MSCE syllabus" },
  { value: "800+", label: "Lessons, notes and worked examples" },
  { value: "24/7", label: "AI tutor in English and Chichewa" },
];

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

const Hero = () => {
  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
      <div className="mx-auto w-full max-w-[1240px]">
        {/* Meta row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
          <span className="oph-mono text-[var(--muted)]">[Online MSCE academy]</span>
          <span className="oph-mono hidden text-[var(--muted)] sm:inline">
            [Aligned to the Malawi MSCE syllabus]
          </span>
          <span className="oph-mono text-[var(--muted)]">[Est. Lilongwe]</span>
        </div>

        <div className="grid gap-10 pt-8 lg:grid-cols-12 lg:gap-8 lg:pt-12">
          {/* ── Left: headline ─────────────────────────────────── */}
          <div className="lg:col-span-7">
            <motion.h1
              className="oph-display text-[var(--ink)]"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
            >
              <motion.span
                className="block text-[clamp(3.1rem,8.2vw,6.6rem)]"
                variants={{
                  hidden: { opacity: 0, y: 26 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
                }}
              >
                Learn it.
              </motion.span>
              <motion.span
                className="block text-[clamp(3.1rem,8.2vw,6.6rem)]"
                variants={{
                  hidden: { opacity: 0, y: 26 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
                }}
              >
                Understand it.
              </motion.span>
              <motion.span
                className="flex flex-wrap items-baseline gap-x-4 text-[clamp(3.1rem,8.2vw,6.6rem)]"
                variants={{
                  hidden: { opacity: 0, y: 26 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
                }}
              >
                <span className="text-[var(--moss)]">Pass it.</span>
                {/* inline portrait, editorial-style */}
                <span className="relative inline-block h-[clamp(3.4rem,8vw,6rem)] w-[clamp(5rem,15vw,10.5rem)] overflow-hidden rounded-full align-middle">
                  <img
                    src={learnerConfident}
                    alt="Ophunzila learner"
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                </span>
              </motion.span>
            </motion.h1>

            <motion.p
              className="oph-copy mt-7 max-w-[46ch] text-[1.0625rem] sm:text-[1.125rem]"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.42, ease }}
            >
              Syllabus-aligned lessons, real exam practice and an AI tutor that
              explains every step — in English or Chichewa. Built for learners
              finishing school, repeating MSCE, or studying around a job.
            </motion.p>

            <motion.div
              className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.54, ease }}
            >
              <Link
                to="/signup"
                className="oph-btn oph-btn--dark group h-12 px-6"
              >
                Start free — no card
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                />
              </Link>
              <a href="#paths" className="oph-link self-start py-3 sm:self-auto">
                See the subjects
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>
            </motion.div>

            <motion.div
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[var(--line)] pt-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.7 }}
            >
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2">
                  {[mentorSession, learnerConfident, heroStudent].map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt=""
                      aria-hidden="true"
                      className="h-7 w-7 rounded-full border-2 border-[var(--paper)] object-cover"
                      loading="lazy"
                    />
                  ))}
                </div>
                <span className="text-[0.8125rem] text-[var(--muted)]">
                  <strong className="font-semibold text-[var(--ink)]">Growing</strong> community of learners
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--leaf)]" />
                <span className="text-[0.8125rem] text-[var(--muted)]">
                  Built for MSCE learners across Malawi
                </span>
              </div>
            </motion.div>
          </div>

          {/* ── Right: portrait card ───────────────────────────── */}
          <div className="lg:col-span-5">
            <motion.div
              className="relative"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.25, ease }}
            >
              <figure className="relative">
                <div className="oph-media relative aspect-[4/5] w-full rounded-[1.5rem] sm:aspect-[5/6]">
                  <img
                    src={heroStudent}
                    alt="A Malawian student holding a laptop and notebook, ready to study"
                    className="h-full w-full object-cover"
                    loading="eager"
                    decoding="async"
                  />
                  {/* soft paper vignette */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(13,42,33,0.55)] via-transparent to-transparent" />

                  {/* caption overlay */}
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="oph-mono text-[rgba(243,239,230,0.7)]">Currently studying</p>
                      <p className="oph-display mt-1 text-[1.65rem] leading-none text-[var(--paper)]">
                        Mathematics · Form 4
                      </p>
                    </div>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--paper)] text-[var(--ink)]">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </div>
                </div>

                {/* floating progress chip */}
                <div className="absolute -left-3 top-6 hidden rotate-[-3deg] rounded-xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3 shadow-[0_18px_40px_-24px_rgba(23,35,28,0.6)] sm:block">
                  <p className="oph-mono text-[var(--muted)]">Today</p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                    3 lessons · 1 quiz
                  </p>
                </div>

                {/* rotating sticker */}
                <div className="absolute -right-4 -top-5 hidden h-24 w-24 sm:block">
                  <svg viewBox="0 0 100 100" className="oph-spin-slow h-full w-full">
                    <defs>
                      <path id="hero-sticker" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                    </defs>
                    <text className="fill-[var(--tangerine)] font-mono text-[9.4px] uppercase tracking-[0.24em]">
                      <textPath href="#hero-sticker">
                        Ophunzila · study smart ·
                      </textPath>
                    </text>
                  </svg>
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="oph-display grid h-10 w-10 place-items-center rounded-full bg-[var(--forest)] text-[1.05rem] text-[var(--paper)]">
                      O
                    </span>
                  </span>
                </div>
              </figure>
            </motion.div>
          </div>
        </div>

        {/* ── Stat strip ──────────────────────────────────────── */}
        <Reveal delay={0.1}>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.value} className="bg-[var(--paper)] px-6 py-6 sm:px-7">
                <p className="oph-display text-[2.6rem] leading-none text-[var(--ink)]">
                  {s.value}
                </p>
                <p className="mt-2 max-w-[24ch] text-[0.8125rem] leading-relaxed text-[var(--muted)]">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* ── Ticker ─────────────────────────────────────────────── */}
      <div className="mt-14 -mx-5 border-y border-[var(--line)] bg-[var(--paper-soft)] py-3 sm:-mx-8">
        <Marquee speed="46s">
          {subjects.map((s) => (
            <span key={s} className="flex items-center">
              <span className="oph-mono px-6 text-[var(--ink)] opacity-80">{s}</span>
              <span className="text-[var(--tangerine)]">✳</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
};

export default Hero;
