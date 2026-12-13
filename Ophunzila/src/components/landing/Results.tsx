import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Reveal, SectionHeading } from "./ui";
import learnerWorkshop from "@/assets/landing/learner-workshop.jpg";
import learnerConfident from "@/assets/landing/learner-confident.jpg";

const metrics = [
  { value: "10", label: "MSCE subjects mapped end-to-end, Form 1 to Form 4", note: "Full syllabus coverage" },
  { value: "800+", label: "lessons, worked notes and past-paper questions", note: "Growing every term" },
  { value: "30+", label: "interactive virtual lab experiments included", note: "Science and Physical Science" },
  { value: "24/7", label: "AI tutor availability, in English and Chichewa", note: "No queue, no office hours" },
];

const centres = [
  { city: "Lilongwe", status: "Active", detail: "Central region" },
  { city: "Blantyre", status: "Active", detail: "Southern region" },
  { city: "Mzuzu", status: "Active", detail: "Northern region" },
  { city: "Zomba", status: "Next intake", detail: "Registration open" },
];

/**
 * Proof + physical exam centres. Sits after the labs to answer the
 * "but where do I sit the exam?" question before pricing.
 */
const Results = () => (
  <section className="relative overflow-hidden border-y border-[var(--line)] bg-[var(--paper-soft)] px-5 py-20 sm:px-8 sm:py-24">
    <div className="mx-auto w-full max-w-[1240px]">
      <SectionHeading
        index="07"
        eyebrow="Progress & exam centres"
        title={
          <>
            Learn online.
            <br />
            Write it <span className="text-[var(--moss)]">for real.</span>
          </>
        }
        lede="We don't stop at a video library. Track every lesson you finish — then sit your MSCE at a supervised, accredited exam centre."
      />

      {/* Metrics */}
      <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m, i) => (
          <Reveal key={m.value} delay={i * 0.05} className="bg-[var(--paper)]">
            <div className="h-full bg-[var(--paper)] p-6">
              <p className="oph-display text-[2.8rem] leading-none text-[var(--ink)]">
                {m.value}
              </p>
              <p className="mt-2 text-[0.8125rem] leading-relaxed text-[var(--ink-soft)]">
                {m.label}
              </p>
              <p className="oph-mono mt-4 !text-[0.5625rem] text-[var(--muted)]">{m.note}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Imagery */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-5 gap-4">
            <Reveal className="col-span-3">
              <div className="oph-media oph-zoom aspect-[4/5] overflow-hidden rounded-[1.25rem]">
                <img
                  src={learnerWorkshop}
                  alt="A study group working together in a classroom"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </Reveal>
            <Reveal delay={0.08} className="col-span-2 flex flex-col gap-4">
              <div className="oph-media oph-zoom aspect-square overflow-hidden rounded-[1.25rem]">
                <img
                  src={learnerConfident}
                  alt="A confident student holding her notebook"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between rounded-[1.25rem] bg-[var(--forest)] p-5 text-[var(--paper)]">
                <MapPin className="h-5 w-5 text-[var(--lime)]" strokeWidth={1.75} />
                <div>
                  <p className="oph-display text-[1.6rem] leading-none">4 centres</p>
                  <p className="mt-1 text-[0.75rem] text-[rgba(243,239,230,0.65)]">
                    with more opening across Malawi
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Centre table */}
        <div className="lg:col-span-5">
          <div className="flex items-baseline justify-between border-t border-[var(--line-strong)] pt-4">
            <span className="oph-mono text-[var(--muted)]">Exam centre</span>
            <span className="oph-mono text-[var(--muted)]">Status</span>
          </div>
          <ul>
            {centres.map((c, i) => (
              <Reveal key={c.city} delay={i * 0.05} y={16}>
                <li className="flex items-center justify-between gap-4 border-b border-[var(--line)] py-4">
                  <div>
                    <p className="oph-display text-[1.5rem] leading-none text-[var(--ink)]">
                      {c.city}
                    </p>
                    <p className="mt-1 text-[0.75rem] text-[var(--muted)]">{c.detail}</p>
                  </div>
                  <span
                    className={`oph-mono rounded-full px-2.5 py-1 ${
                      c.status === "Active"
                        ? "bg-[rgba(29,187,141,0.14)] text-[var(--moss)]"
                        : "bg-[var(--paper-deep)] text-[var(--muted)]"
                    }`}
                  >
                    {c.status}
                  </span>
                </li>
              </Reveal>
            ))}
          </ul>

          <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">
            Exams follow the Malawi National Examinations Board format and are
            professionally invigilated, so your certificate carries full weight
            with employers and colleges.
          </p>

          <Link to="/signup" className="oph-btn oph-btn--dark mt-6 w-full">
            Register for a sitting
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default Results;
