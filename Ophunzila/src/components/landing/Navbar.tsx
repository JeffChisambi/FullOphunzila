import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useOnboarding } from "@/contexts/OnboardingContext";
import PillNav, { type PillNavItem } from "@/components/reactbits/PillNav";
import HamburgerMenuIcon from "@/assets/customIcons/generalicons/HamburgerMenuIcon";
import CloseSidebarIcon from "@/assets/customIcons/generalicons/CloseSidebarIcon";

const navLinks: PillNavItem[] = [
  { label: "Home",         href: "#" },
  { label: "Subjects",     href: "#how-it-works" },
  { label: "Pricing",      href: "#pricing" },
  { label: "Testimonials", href: "#testimonials" },
];

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const { needsOnboarding } = useOnboarding();

  const authSlot = (
    <div className="pill-cta-group">
      {isAuthenticated ? (
        needsOnboarding ? (
          <>
            <button className="pill-cta" onClick={logout}>Sign Out</button>
            <Link className="pill-cta" to="/onboarding">Continue Setup</Link>
          </>
        ) : (
          <Link className="pill-cta" to="/dashboard">Dashboard</Link>
        )
      ) : (
        <>
          <Link className="pill-cta" to="/signup">Sign Up</Link>
          <Link className="pill-cta" to="/login">Sign In</Link>
        </>
      )}
    </div>
  );

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b transition-colors duration-200"
      style={{ background: "rgba(250, 248, 245, 0.90)", borderColor: "rgba(19, 78, 58, 0.08)" }}
    >
      <div className="container flex items-center h-16">
        <PillNav
          logo="/ophunzila-logo.png"
          logoAlt="Ophunzila Logo"
          items={navLinks}
          activeHref="#"
          baseColor="#16a064"
          pillColor="#ffffff"
          pillTextColor="#16a064"
          hoveredPillTextColor="#ffffff"
          ease="power3.easeOut"
          logoSpinOnHover={false}
          rightSlot={authSlot}
          mobileToggleIcon={(open) =>
            open ? <CloseSidebarIcon size={28} active /> : <HamburgerMenuIcon size={28} />
          }
        />
      </div>
    </nav>
  );
};

export default Navbar;
