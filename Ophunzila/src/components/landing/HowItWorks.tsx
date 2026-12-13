import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionHeading } from "./ui";
import learnerPlanning from "@/assets/landing/learner-planning.jpg";
import mentorSession from "@/assets/landing/mentor-session.jpg";
import learnerBuilding from "@/assets/landing/learner-building.jpg";
import learnerNight from "@/assets/landing/learner-night.jpg";

const steps = [
  {
    n: "01",
    phase: "Week 0",
    title: "Pick your subject",
    body: "Take the three-minute placement quiz or browse every MSCE subject. We suggest a starting point that fits the form you're in and the time you actually have.",
    image: learnerPlanning,
    alt: "A learner writing a weekly study plan in a notebook",
  },
  {
    n: "02",
    phase: "Weeks 1–10",
    title: "Learn a little, every week",
    body: "Short lessons, worked notes and a quiz after each topic. The AI tutor explains anything that didn't land — in English or Chichewa, at whatever hour you study.",
    image: learnerNight,
    alt: "A student studying at night by lamplight",
  },
  {
    n: "03",
    phase: "Practice phase",
    title: "Sit real past papers",
    body: "Timed papers from previous MSCE sittings, marked instantly against the scheme, so you know exactly which topics are still costing you marks.",
    image: learnerBuilding,
    alt: "A learner working through a project at a desk",
  },
  {
    n: "04",
    phase: "Exam day",
    title: "Write it for real",
    body: "Walk into an accredited, supervised exam centre with your revision behind you. Same paper, same standard — and a certificate employers recognise.",
    image: mentorSession,
    alt: "A tutor guiding a learner through an online session",
  },
];

/**
 * "Four simple steps" — the reference's signature 2-column image grid
 * with numbered step labels, but telling Ophunzila's story.
 */
const HowItWorks = () => (
  <section
    id="how-it-works"
    className="relative scroll-mt-20 overflow-hidden border-y border-[var(--line)] bg-[var(--paper-soft)] px-5 py-20 sm:px-8 sm:py-24"
  >
    <div className="mx-auto w-full max-w-[1240px]">
      <SectionHeading
        index="04"
        eyebrow="How it works"
        title={
          <>
            Four simple
            <br />
            steps to <span className="text-[var(--moss)]">pass.</span>
          </>
        }
        lede="No endless video library. A clear weekly rhythm you can keep next to a job, a family, or both."
      />

      <div className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-2">
        {steps.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.06}>
            <article className="group flex h-full flex-col">
              <div className="flex items-center justify-between border-t border-[var(--line)] pt-4">
                <span className="oph-mono flex items-center gap-2 text-[var(--ink)]">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--ink)] text-[0.5625rem] text-[var(--paper)]">
                    {s.n}
                  </span>
                  {s.phase}
                </span>
                <ArrowUpRight
                  className="h-4 w-4 text-[var(--muted)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--ink)]"
                  strokeWidth={1.75}
                />
              </div>

              <div className="oph-media oph-zoom mt-4 aspect-[16/10] overflow-hidden rounded-[1.1rem]">
                <img
                  src={s.image}
                  alt={s.alt}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <h3 className="oph-display mt-5 text-[1.9rem] leading-none text-[var(--ink)]">
                {s.title}
              </h3>
              <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-[var(--ink-soft)]">
                {s.body}
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorks;
