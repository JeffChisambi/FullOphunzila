import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal, SectionHeading } from "./ui";

const audiences = [
  {
    n: "01",
    title: "Finishing school",
    body: "Working through Form 1 to Form 4 with notes, videos and quizzes that follow the Malawi syllabus line by line.",
  },
  {
    n: "02",
    title: "Repeating MSCE",
    body: "Targeted revision on the topics that cost you marks, with timed past-paper practice and instant feedback.",
  },
  {
    n: "03",
    title: "Studying around work",
    body: "Short lessons you can finish on a phone, saved progress, and an AI tutor that answers at 9pm.",
  },
  {
    n: "04",
    title: "Second chance learners",
    body: "Left school early? Start from where you actually are and build up — no classroom, no judgement.",
  },
];

const centres = [
  { city: "Lilongwe", note: "Registration open" },
  { city: "Blantyre", note: "Registration open" },
  { city: "Mzuzu", note: "Registration open" },
  { city: "Zomba", note: "Next intake" },
];

/**
 * Dark editorial band: who Ophunzila is for + accredited MSCE exam centres.
 * Mirrors the reference's numbered list rhythm but keeps Ophunzila's
 * "learn online, write in person" promise.
 */
const Audience = () => (
  <section className="oph-dark-section relative overflow-hidden px-5 py-20 sm:px-8 sm:py-24">
    <div className="oph-dotted pointer-events-none absolute inset-0 opacity-[0.18]" />

    <div className="relative mx-auto grid w-full max-w-[1240px] gap-14 lg:grid-cols-12 lg:gap-10">
      {/* Left: heading + centres */}
      <div className="lg:col-span-5">
        <SectionHeading
          index="02"
          eyebrow="Who it's for"
          tone="light"
          title={
            <>
              Built for people
              <br />
              who <span className="text-[var(--leaf)]">need it most.</span>
            </>
          }
          lede="Ophunzila is designed for the learner who cannot afford to fail again — and for anyone who never got a fair first run at school."
        />

        <Reveal delay={0.1}>
          <div className="mt-10 rounded-2xl border border-[rgba(243,239,230,0.16)] p-6">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--leaf)]" strokeWidth={1.75} />
              <span className="oph-mono text-[rgba(243,239,230,0.6)]">
                Accredited exam centres
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[rgba(243,239,230,0.62)]">
              Learn online, then sit your MSCE at a supervised physical centre.
              Same paper, same standard, real certificate.
            </p>
            <ul className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-[rgba(243,239,230,0.14)]">
              {centres.map((c) => (
                <li key={c.city} className="bg-[var(--forest-deep)] px-3.5 py-3">
                  <p className="text-sm font-semibold text-[var(--paper)]">{c.city}</p>
                  <p className="oph-mono mt-1 !text-[0.5625rem] text-[rgba(243,239,230,0.45)]">
                    {c.note}
                  </p>
                </li>
              ))}
            </ul>
            <Link to="/signup" className="oph-link mt-5 text-[var(--paper)]">
              Register for a sitting
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
      </div>

      {/* Right: numbered audience list */}
      <div className="lg:col-span-7">
        <ul>
          {audiences.map((a, i) => (
            <Reveal key={a.n} delay={i * 0.07} y={20}>
              <li className="group grid grid-cols-[auto_1fr] gap-x-5 border-t border-[rgba(243,239,230,0.16)] py-6 transition-colors last:border-b hover:border-[rgba(217,240,115,0.5)] sm:gap-x-8 sm:py-7">
                <span className="oph-mono mt-1 text-[rgba(243,239,230,0.4)] group-hover:text-[var(--lime)]">
                  {a.n}
                </span>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
                  <h3 className="oph-display min-w-[12ch] text-[1.7rem] text-[var(--paper)] sm:text-[2rem]">
                    {a.title}
                  </h3>
                  <p className="max-w-[42ch] text-sm leading-relaxed text-[rgba(243,239,230,0.6)]">
                    {a.body}
                  </p>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Audience;
