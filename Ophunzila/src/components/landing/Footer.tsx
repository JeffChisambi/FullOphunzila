import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const columns = [
  {
    title: "Learn",
    links: [
      { label: "All subjects", to: "#paths" },
      { label: "Courses", to: "#courses" },
      { label: "Virtual labs", to: "#courses" },
      { label: "Pricing", to: "#pricing" },
    ],
  },
  {
    title: "Exam",
    links: [
      { label: "Exam centres", to: "#courses" },
      { label: "Registration", to: "/signup" },
      { label: "Past papers", to: "/signup" },
      { label: "FAQ", to: "#faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", to: "#" },
      { label: "For schools", to: "mailto:hello@ophunzila.com" },
      { label: "Contact", to: "mailto:hello@ophunzila.com" },
      { label: "Help centre", to: "#faq" },
    ],
  },
];

const Footer = () => (
  <footer className="relative overflow-hidden border-t border-[var(--line)] px-5 pb-8 pt-14 sm:px-8">
    <div className="mx-auto w-full max-w-[1240px]">
      <div className="grid gap-10 border-b border-[var(--line)] pb-12 lg:grid-cols-12">
        {/* Brand */}
        <div className="lg:col-span-5">
          <Link to="/" className="flex items-center gap-3" aria-label="Ophunzila home">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--forest)]">
              <img src="/ophunzila-logo.png" alt="" className="h-6 w-6 object-contain" />
            </span>
            <span className="oph-display text-[1.5rem] text-[var(--ink)]">Ophunzila</span>
          </Link>
          <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-[var(--muted)]">
            An MSCE learning platform built in Malawi, for Malawians. Lessons,
            AI tutoring and real exam sittings — without the classroom fees.
          </p>

          <div className="mt-6 border-t border-[var(--line)] pt-5">
            <p className="oph-mono text-[var(--muted)]">Study tips, once a week</p>
            <p className="mt-1 text-[0.75rem] text-[var(--muted)]">Launches with the next term.</p>
            <form
              className="mt-3 flex max-w-sm items-center gap-2"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                required
                placeholder="you@example.com"
                aria-label="Email address"
                className="h-11 w-full rounded-full border border-[var(--line-strong)] bg-transparent px-4 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--forest)] text-[var(--paper)] transition-colors hover:bg-[var(--forest-deep)]"
              >
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </form>
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="oph-mono text-[var(--muted)]">{col.title}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) =>
                  l.to.startsWith("mailto:") || l.to.startsWith("http") ? (
                    <li key={l.label}>
                      <a
                        href={l.to}
                        className="text-sm text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]"
                      >
                        {l.label}
                      </a>
                    </li>
                  ) : l.to.startsWith("#") ? (
                    <li key={l.label}>
                      <button
                        type="button"
                        onClick={() =>
                          document.querySelector(l.to)?.scrollIntoView({ behavior: "smooth" })
                        }
                        className="text-left text-sm text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]"
                      >
                        {l.label}
                      </button>
                    </li>
                  ) : (
                    <li key={l.label}>
                      <Link
                        to={l.to}
                        className="text-sm text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="oph-mono text-[var(--muted)]">
          © {new Date().getFullYear()} Ophunzila · Lilongwe, Malawi
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="#" className="oph-mono text-[var(--muted)] hover:text-[var(--ink)]">
            Terms
          </a>
          <a href="#" className="oph-mono text-[var(--muted)] hover:text-[var(--ink)]">
            Privacy
          </a>
          <a
            href="mailto:hello@ophunzila.com"
            className="oph-mono text-[var(--muted)] hover:text-[var(--ink)]"
          >
            hello@ophunzila.com
          </a>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div className="pointer-events-none select-none overflow-hidden pt-10">
        <p className="oph-display whitespace-nowrap text-center text-[clamp(3.5rem,15vw,12rem)] leading-none text-[var(--ink)] opacity-[0.07]">
          Ophunzila
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
