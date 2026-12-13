import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { cn } from "@/lib/utils";

const links = [
  { label: "Paths", href: "#paths" },
  { label: "Courses", href: "#courses" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const { needsOnboarding } = useOnboarding();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    if (href.startsWith("#")) {
      const el = document.querySelector(href);
      el?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(href);
    }
  };

  const primary = isAuthenticated
    ? { label: needsOnboarding ? "Finish setup" : "Dashboard", to: needsOnboarding ? "/onboarding" : "/dashboard" }
    : { label: "Sign up free", to: "/signup" };

  return (
    <>
      {/* Top micro-bar */}
      <div className="oph-mono relative z-50 flex items-center justify-center gap-2 border-b border-[var(--line)] bg-[var(--forest-deep)] px-4 py-[0.55rem] text-center text-[rgba(243,239,230,0.72)]">
        <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--leaf)]" />
        <span className="hidden sm:inline">New term opened</span>
        <span className="hidden sm:inline opacity-40">/</span>
        <span>Free to start · MSCE-aligned · English + Chichewa</span>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-all duration-300",
          scrolled
            ? "border-[var(--line)] bg-[rgba(243,239,230,0.88)] backdrop-blur-xl"
            : "border-transparent bg-[var(--paper)]",
        )}
      >
        <div className="mx-auto flex h-[4.25rem] w-full max-w-[1240px] items-center gap-6 px-5 sm:px-8">
          {/* Wordmark */}
          <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Ophunzila home">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--forest)]">
              <img src="/ophunzila-logo.png" alt="" className="h-6 w-6 object-contain" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="oph-display text-[1.35rem] tracking-[0.02em] text-[var(--ink)]">
                Ophunzila
              </span>
              <span className="oph-mono !text-[0.5625rem] tracking-[0.28em] text-[var(--muted)]">
                Learn · Build · Pass
              </span>
            </span>
          </Link>

          {/* Desktop links */}
          <nav className="ml-4 hidden items-center gap-7 lg:flex" aria-label="Primary">
            {links.map((l) => (
              <button
                key={l.href}
                type="button"
                onClick={() => go(l.href)}
                className="oph-nav-link"
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {isAuthenticated ? (
              <>
                <span className="oph-mono hidden text-[var(--muted)] xl:inline">
                  Hi, {user?.name?.split(" ")[0] ?? "learner"}
                </span>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="oph-mono hidden px-2 text-[var(--muted)] transition-colors hover:text-[var(--ink)] md:inline"
                >
                  Log out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="oph-mono hidden px-2 py-2 text-[var(--ink)] opacity-70 transition-opacity hover:opacity-100 sm:inline"
              >
                Log in
              </Link>
            )}

            <Link
              to={primary.to}
              className="oph-btn oph-btn--dark h-10 min-h-0 gap-2 px-4 !text-[0.625rem] sm:px-5"
            >
              {primary.label}
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line-strong)] text-[var(--ink)] lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-[var(--forest-deep)] px-6 pb-10 pt-24 text-[var(--paper)] lg:hidden"
          >
            <nav className="flex flex-col divide-y divide-[rgba(243,239,230,0.14)] border-y border-[rgba(243,239,230,0.14)]">
              {links.map((l, i) => (
                <button
                  key={l.href}
                  type="button"
                  onClick={() => go(l.href)}
                  className="flex items-center justify-between py-5 text-left"
                >
                  <span className="oph-display text-3xl">{l.label}</span>
                  <span className="oph-mono text-[rgba(243,239,230,0.4)]">
                    0{i + 1}
                  </span>
                </button>
              ))}
            </nav>

            <div className="mt-8 flex flex-col gap-3">
              <Link
                to={primary.to}
                onClick={() => setOpen(false)}
                className="oph-btn oph-btn--accent w-full"
              >
                {primary.label}
              </Link>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="oph-btn oph-btn--ghost-light w-full"
                >
                  Log out
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="oph-btn oph-btn--ghost-light w-full"
                >
                  Log in
                </Link>
              )}
            </div>

            <p className="oph-mono mt-10 text-[rgba(243,239,230,0.45)]">
              Lilongwe · Blantyre · Mzuzu
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
