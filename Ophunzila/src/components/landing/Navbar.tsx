import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Menu, X, BookOpen, Home, DollarSign, MessageSquare, UserPlus, LogIn, LayoutDashboard, LogOut, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useOnboarding } from "@/contexts/OnboardingContext";
import HamburgerMenuIcon from "@/assets/customIcons/generalicons/HamburgerMenuIcon";
import CloseSidebarIcon from "@/assets/customIcons/generalicons/CloseSidebarIcon";
import SignOutIcon from "@/assets/customIcons/dashboardicons/SignOutIcon";

import PricingIcon from "@/assets/customIcons/generalicons/PricingIcon";
import HomeIcon from "@/assets/customIcons/generalicons/HomeIcon";
import TestimonialsIcon from "@/assets/customIcons/generalicons/TestimonialsIcon";
import SubjectsIcon from "@/assets/customIcons/dashboardicons/SubjectsIcon";

const navLinks = [
  { label: "Home",         href: "#",             icon: HomeIcon },
  { label: "Subjects",     href: "#how-it-works",  icon: SubjectsIcon },
  { label: "Pricing",      href: "#pricing",       icon: PricingIcon },
  { label: "Testimonials", href: "#testimonials",  icon: TestimonialsIcon },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { isAuthenticated, logout } = useAuth();
  const { needsOnboarding } = useOnboarding();

  /* Close on outside click */
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  /* Close on Escape */
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b" style={{ background: "rgba(212,240,226,0.92)" }}>
        <div className="container flex items-center justify-between h-16">
          <a href="#" className="flex items-center gap-2">
            <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-8 w-auto" />
          </a>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <a key={l.label} href={l.href}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                {l.label}
              </a>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              needsOnboarding ? (
                <>
                  <Button variant="ghost" size="sm" onClick={logout}>Sign Out</Button>
                  <Button size="sm" asChild><Link to="/onboarding">Continue Setup <ArrowRight className="w-4 h-4 ml-1" /></Link></Button>
                </>
              ) : (
                <Button size="sm" asChild><Link to="/dashboard"><LayoutDashboard className="w-4 h-4 mr-1" /> Dashboard</Link></Button>
              )
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild><Link to="/signup">Sign Up</Link></Button>
                <Button size="sm" asChild><Link to="/login">Sign In</Link></Button>
              </>
            )}
          </div>

          {/* Hamburger — mobile only */}
          <button
            className="md:hidden p-1 rounded-lg hover:bg-black/5 transition-colors"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseSidebarIcon size={28} active /> : <HamburgerMenuIcon size={28} />}
          </button>
        </div>
      </nav>

      {/* -- Custom mobile drawer — does NOT lock body scroll -- */}

      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`md:hidden fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer panel */}
      <div
        ref={menuRef}
        className={`md:hidden fixed top-0 right-0 z-50 h-full w-72 bg-card shadow-2xl flex flex-col
          transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-6 py-5 border-b">
          <div className="flex items-center gap-2">
            <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-8 w-auto" />
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1 rounded-lg hover:bg-muted transition-colors"
            aria-label="Close menu"
          >
            <CloseSidebarIcon size={24} active />
          </button>
        </div>

        <div className="flex-1 px-4 py-6 space-y-1">
          {navLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              <l.icon size={22} active={false} />
              {l.label}
            </a>
          ))}
        </div>

        {/* CTA buttons */}
        <div className="p-4 border-t space-y-2">
          {isAuthenticated ? (
            needsOnboarding ? (
              <>
                <Button variant="outline" className="w-full justify-start gap-3" onClick={() => { logout(); setOpen(false); }}>
                  <SignOutIcon size={18} /> Sign Out
                </Button>
                <Button className="w-full justify-start gap-3" asChild>
                  <Link to="/onboarding" onClick={() => setOpen(false)}>
                    <ArrowRight className="w-4 h-4" /> Continue Setup
                  </Link>
                </Button>
              </>
            ) : (
              <Button className="w-full justify-start gap-3" asChild>
                <Link to="/dashboard" onClick={() => setOpen(false)}>
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
              </Button>
            )
          ) : (
            <>
              <Button variant="outline" className="w-full justify-start gap-3" asChild>
                <Link to="/signup" onClick={() => setOpen(false)}>
                  <UserPlus className="w-4 h-4" /> Sign Up
                </Link>
              </Button>
              <Button className="w-full justify-start gap-3" asChild>
                <Link to="/login" onClick={() => setOpen(false)}>
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Navbar;
