import { Link } from "react-router-dom";
import { ArrowUpRight, FlaskConical, MousePointerClick, Sparkles } from "lucide-react";
import { Reveal, SectionHeading } from "./ui";
import circuits from "@/assets/experimentsthumbnail/circuits.png";
import density from "@/assets/experimentsthumbnail/density.png";
import pendulum from "@/assets/experimentsthumbnail/pendulum.png";
import pressure from "@/assets/experimentsthumbnail/pressure.png";
import refraction from "@/assets/experimentsthumbnail/refraction.png";

const labs = [
  { img: circuits, name: "Simple circuits", subject: "Physics" },
  { img: density, name: "Density & volume", subject: "Physics" },
  { img: refraction, name: "Refraction & lenses", subject: "Physics" },
  { img: pendulum, name: "The pendulum", subject: "Physics" },
  { img: pressure, name: "Pressure in fluids", subject: "Physics" },
];

const features = [
  {
    icon: MousePointerClick,
    title: "Drag, measure, record",
    body: "Move the apparatus, take readings and write them straight into your results table.",
  },
  {
    icon: FlaskConical,
    title: "Repeat without waste",
    body: "Break a beaker, miss the titration — reset and go again. Nothing is wasted, nobody gets hurt.",
  },
  {
    icon: Sparkles,
    title: "Hints when you're stuck",
    body: "Guided arrows and the AI tutor step in if the reading doesn't make sense.",
  },
];

/**
 * Ophunzila-only section: interactive virtual labs that replace the
 * physical equipment most learners cannot access.
 */
const VirtualLabs = () => (
  <section className="relative overflow-hidden px-5 py-20 sm:px-8 sm:py-24">
    <div className="mx-auto w-full max-w-[1240px]">
      <SectionHeading
        index="06"
        eyebrow="Virtual labs"
        title={
          <>
            Do the experiment,
            <br />
            not just read <span className="text-[var(--moss)]">about it.</span>
          </>
        }
        lede="Thirty hands-on experiments built into the Science and Physical Science courses. No lab bench, no equipment list and no fees."
        action={
          <Link to="/signup" className="oph-link self-start">
            Open the lab
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-2 gap-4">
            {labs.map((l, i) => (
              <Reveal
                key={l.name}
                delay={i * 0.05}
                className={i === 0 ? "col-span-2" : ""}
              >
                <figure
                  className={`oph-lift group overflow-hidden rounded-[1.1rem] border border-[var(--line)] bg-[var(--paper)] ${
                    i === 0 ? "" : ""
                  }`}
                >
                  <div className="overflow-hidden">
                    <img
                      src={l.img}
                      alt={`${l.name} experiment illustration`}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="text-[0.8125rem] font-semibold text-[var(--ink)]">
                      {l.name}
                    </span>
                    <span className="oph-mono shrink-0 text-[var(--muted)]">{l.subject}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          <p className="mt-4 text-[0.75rem] text-[var(--muted)]">
            Plus {25} more experiments across chemistry, biology and physics.
          </p>
        </div>

        {/* Copy */}
        <div className="lg:col-span-5">
          <ul className="border-t border-[var(--line)]">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.06} y={18}>
                <li className="flex gap-4 border-b border-[var(--line)] py-5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--paper-deep)] text-[var(--forest)]">
                    <f.icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--ink)]">{f.title}</h3>
                    <p className="mt-1 text-[0.8125rem] leading-relaxed text-[var(--muted)]">
                      {f.body}
                    </p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--paper-soft)] p-6">
            <p className="oph-display text-[1.5rem] leading-none text-[var(--ink)]">
              Schools: bring the lab to every learner.
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Bulk accounts, teacher dashboards and offline-friendly lessons
              for classrooms with or without equipment.
            </p>
            <a href="mailto:hello@ophunzila.com" className="oph-link mt-4">
              Talk to us about schools
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default VirtualLabs;
