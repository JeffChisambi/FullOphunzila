import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { Reveal, SectionHeading } from "./ui";
import { cn } from "@/lib/utils";

type Plan = {
  name: string;
  tag: string;
  price: string;
  unit: string;
  blurb: string;
  features: string[];
  cta: string;
  to?: string;
  href?: string;
  featured?: boolean;
};

const plans: Plan[] = [
  {
    name: "Free",
    tag: "Get started",
    price: "MWK 0",
    unit: "forever, no card",
    blurb: "Enough to see whether the platform fits how you study.",
    features: [
      "Sample lessons in every subject",
      "Limited AI tutor questions",
      "Starter quizzes",
      "Progress tracking",
    ],
    cta: "Create account",
    to: "/signup",
  },
  {
    name: "Term Success",
    tag: "Most chosen",
    price: "MWK 25,000",
    unit: "per term · ~3 months",
    blurb: "The plan most learners pick before an MSCE sitting.",
    features: [
      "Every subject, every lesson",
      "Unlimited AI tutor questions",
      "Full past-paper and quiz bank",
      "Virtual lab experiments",
      "Downloadable notes",
      "Priority support",
    ],
    cta: "Start Term Success",
    to: "/signup",
    featured: true,
  },
  {
    name: "Schools",
    tag: "5+ seats",
    price: "Custom",
    unit: "bulk student accounts",
    blurb: "For schools and learning centres enrolling a cohort.",
    features: [
      "Bulk student accounts",
      "Teacher progress dashboard",
      "Offline-friendly lesson packs",
      "Dedicated account manager",
    ],
    cta: "Talk to us",
    href: "mailto:hello@ophunzila.com",
  },
];

const assurances = [
  "Cancel any time — no lock-in",
  "Pay in full or in three parts",
  "Switch subjects for free in week one",
];

const Pricing = () => (
  <section id="pricing" className="relative scroll-mt-20 px-5 py-20 sm:px-8 sm:py-24">
    <div className="mx-auto w-full max-w-[1240px]">
      <SectionHeading
        index="08"
        eyebrow="Pricing"
        title={
          <>
            Honest pricing.
          </>
        }
        lede="Start free. Upgrade when you're ready to sit the exam. Every paid plan includes the AI tutor, quizzes and exam practice."
      />

      <div className="mt-14 grid gap-5 lg:grid-cols-3">
        {plans.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.06} className="h-full">
            <div
              className={cn(
                "oph-lift relative flex h-full flex-col rounded-[1.4rem] border p-6 sm:p-7",
                p.featured
                  ? "border-[var(--forest)] bg-[var(--forest)] text-[var(--paper)]"
                  : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3
                  className={cn(
                    "oph-display text-[1.6rem] leading-none",
                    p.featured ? "text-[var(--paper)]" : "text-[var(--ink)]",
                  )}
                >
                  {p.name}
                </h3>
                <span
                  className={cn(
                    "oph-mono rounded-full px-2.5 py-1",
                    p.featured
                      ? "bg-[var(--lime)] text-[var(--forest-deep)]"
                      : "bg-[var(--paper-deep)] text-[var(--muted)]",
                  )}
                >
                  [{p.tag}]
                </span>
              </div>

              <p
                className={cn(
                  "mt-3 text-[0.8125rem] leading-relaxed",
                  p.featured ? "text-[rgba(243,239,230,0.66)]" : "text-[var(--muted)]",
                )}
              >
                {p.blurb}
              </p>

              <div
                className={cn(
                  "mt-6 border-y py-5",
                  p.featured ? "border-[rgba(243,239,230,0.2)]" : "border-[var(--line)]",
                )}
              >
                <p
                  className={cn(
                    "oph-display text-[2.6rem] leading-none",
                    p.featured ? "text-[var(--paper)]" : "text-[var(--ink)]",
                  )}
                >
                  {p.price}
                </p>
                <p
                  className={cn(
                    "oph-mono mt-2",
                    p.featured ? "text-[rgba(243,239,230,0.5)]" : "text-[var(--muted)]",
                  )}
                >
                  {p.unit}
                </p>
              </div>

              <ul className="mt-5 flex-1 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        p.featured ? "text-[var(--lime)]" : "text-[var(--moss)]",
                      )}
                      strokeWidth={2.25}
                    />
                    <span
                      className={cn(
                        "text-[0.8125rem] leading-relaxed",
                        p.featured ? "text-[rgba(243,239,230,0.8)]" : "text-[var(--ink-soft)]",
                      )}
                    >
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                {p.href ? (
                  <a
                    href={p.href}
                    className={cn(
                      "oph-btn w-full",
                      p.featured ? "oph-btn--accent" : "oph-btn--ghost",
                    )}
                  >
                    {p.cta}
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                  </a>
                ) : (
                  <Link
                    to={p.to!}
                    className={cn(
                      "oph-btn w-full",
                      p.featured ? "oph-btn--accent" : "oph-btn--dark",
                    )}
                  >
                    {p.cta}
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                  </Link>
                )}
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        {assurances.map((a) => (
          <span key={a} className="oph-mono flex items-center gap-2 text-[var(--muted)]">
            <Check className="h-3.5 w-3.5 text-[var(--moss)]" strokeWidth={2.25} />
            {a}
          </span>
        ))}
      </div>
    </div>
  </section>
);

export default Pricing;
