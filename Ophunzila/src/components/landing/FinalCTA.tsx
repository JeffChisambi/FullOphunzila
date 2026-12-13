import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "./ui";

/**
 * Closing band. Dark inverted panel with the reference's
 * "your next skill starts in a few weeks" energy.
 */
const FinalCTA = () => (
  <section className="relative px-5 py-20 sm:px-8 sm:py-24">
    <div className="mx-auto w-full max-w-[1240px]">
      <div className="oph-dark-section relative overflow-hidden rounded-[1.75rem] px-6 py-14 sm:px-12 sm:py-20">
        <div className="oph-dotted pointer-events-none absolute inset-0 opacity-[0.16]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/4 h-[26rem] w-[26rem] rounded-full opacity-20 blur-[100px]"
          style={{ background: "radial-gradient(circle, #d9f073 0%, transparent 70%)" }}
        />

        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <span className="oph-mono text-[rgba(243,239,230,0.5)]">[10] Start learning</span>
            <Reveal>
              <h2 className="oph-display mt-5 text-[clamp(2.8rem,7vw,5.4rem)] text-[var(--paper)]">
                Your next chance
                <br />
                starts in <span className="text-[var(--lime)]">a few weeks.</span>
              </h2>
            </Reveal>
            <p className="mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed text-[rgba(243,239,230,0.66)]">
              Free to start, no card needed. Pick a subject today and sit your
              first practice paper this week.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to="/signup" className="oph-btn oph-btn--accent h-12 px-6">
                Create free account
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <Link to="/login" className="oph-btn oph-btn--ghost-light h-12 px-6">
                I already have an account
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <ul className="space-y-3 border-t border-[rgba(243,239,230,0.2)] pt-5">
              {[
                "10 subjects, full MSCE syllabus",
                "AI tutor in English & Chichewa",
                "30+ virtual science experiments",
                "Accredited exam centres in 4 cities",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[0.8125rem] leading-relaxed text-[rgba(243,239,230,0.72)]"
                >
                  <span className="mt-[0.4rem] inline-block h-1 w-1 shrink-0 rounded-full bg-[var(--lime)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default FinalCTA;
