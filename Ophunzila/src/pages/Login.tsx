import { useState, type FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, LogIn, ArrowRight, BookOpen, Bot, Trophy, CheckCircle } from "lucide-react";
import heroImg from "@/assets/hero-student.png";
import * as api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const highlights = [
  { icon: BookOpen, text: "Access all MSCE subjects" },
  { icon: Bot,      text: "AI Tutor in English & Chichewa" },
  { icon: Trophy,   text: "Track progress & earn achievements" },
];

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm]   = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const location  = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || "/dashboard";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    setLoading(true);
    try {
      const { user: loggedInUser } = await api.login({ email: form.email, password: form.password });
      await refreshUser();
      // Admins always go to the admin dashboard
      if (loggedInUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        // Students respect the 'from' location but never fall into an admin route
        const destination = from && from !== "/" && !from.startsWith("/admin") ? from : "/dashboard";
        navigate(destination, { replace: true });
      }
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Login failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex font-body">

      {/* -- Left panel (desktop only) -- */}
      <div
        className="hidden lg:flex w-[52%] relative flex-col justify-between overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0d6644 0%, #16a064 60%, #1db87a 100%)" }}
      >

        {/* Decorative blobs */}
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-black/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-16 w-48 h-48 bg-white/5 rounded-full blur-2xl" />

        {/* Logo */}
        <div className="relative z-10 p-10">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-9 w-auto brightness-0 invert" />
          </Link>
        </div>

        {/* Centre content */}
        <div className="relative z-10 px-10 flex-1 flex flex-col justify-center gap-8">
          <div>
            <h2 className="font-heading font-extrabold text-white text-3xl xl:text-4xl leading-tight mb-3">
              Welcome back!<br />Keep learning.
            </h2>
            <p className="text-white/70 text-base leading-relaxed max-w-xs">
              Pick up right where you left off. Your progress, courses, and AI tutor are waiting.
            </p>
          </div>

          <ul className="space-y-3">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center shrink-0">
                  <Icon size={15} className="text-white" />
                </div>
                <span className="text-white/80 text-sm font-medium">{text}</span>
              </li>
            ))}
          </ul>

          {/* Testimonial */}
          <div className="bg-white/10 backdrop-blur rounded-2xl p-5 max-w-xs">
            <p className="text-white/90 text-sm italic leading-relaxed mb-3">
              "I failed MSCE twice. MSCE Learn helped me understand maths in a way no teacher ever did. I passed!"
            </p>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm">🎓</div>
              <div>
                <p className="text-white font-semibold text-xs">Taonga Phiri</p>
                <p className="text-white/60 text-xs">Passed MSCE 2025</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom student image */}
        <div className="relative z-10 flex justify-end pr-0 pb-0 mt-4">
          <img
            src={heroImg}
            alt="Student"
            className="w-52 xl:w-64 object-contain opacity-90 drop-shadow-2xl"
          />
        </div>
      </div>

      {/* -- Right panel (form) -- */}
      <div
        className="flex-1 flex flex-col min-h-screen relative overflow-hidden"
        style={{ background: "#d4f0e2" }}
      >
        {/* Blobs matching homepage */}
        <svg aria-hidden="true" className="absolute -top-16 -right-16 w-[220px] h-[200px] opacity-40 pointer-events-none" viewBox="0 0 220 200" fill="none">
          <ellipse cx="110" cy="100" rx="110" ry="100" fill="#a8dfc0" />
        </svg>
        <svg aria-hidden="true" className="absolute -bottom-20 -left-20 w-[260px] h-[240px] opacity-35 pointer-events-none" viewBox="0 0 260 240" fill="none">
          <ellipse cx="130" cy="120" rx="130" ry="120" fill="#a8dfc0" />
        </svg>
        <svg aria-hidden="true" className="absolute top-[45%] right-8 w-[52px] h-[52px] opacity-50 pointer-events-none" viewBox="0 0 52 52" fill="none">
          <circle cx="9" cy="26" r="6" fill="#7ecba0" />
          <circle cx="28" cy="10" r="4.5" fill="#7ecba0" />
          <circle cx="42" cy="38" r="3.5" fill="#7ecba0" />
        </svg>

        {/* Mobile logo */}
        <div className="lg:hidden p-6 pb-0">
          <Link to="/" className="flex items-center gap-2">
            <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-8 w-auto" />
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">

            {/* Back to home */}
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowRight size={13} className="rotate-180" /> Back to Home
            </Link>

            {/* Heading */}
            <div className="mb-8">
              <h1 className="font-heading font-extrabold text-foreground text-2xl sm:text-3xl mb-2">Sign in</h1>
              <p className="text-muted-foreground text-sm">
                Don't have an account?{" "}
                <Link to="/signup" className="text-primary font-semibold hover:underline">Create one free</Link>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Email address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full bg-card border border-border rounded-xl px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">Password</label>
                  <Link to="#" className="text-xs text-primary font-medium hover:underline">Forgot password?</Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="Enter your password"
                    className="w-full bg-card border border-border rounded-xl px-4 py-3.5 pr-11 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Error message */}
              {formError && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 rounded-xl px-4 py-3 text-xs text-red-700 dark:text-red-400">
                  {formError}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:pointer-events-none mt-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    <LogIn size={15} /> Sign In
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or continue with</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Social buttons */}
            <button
              type="button"
              className="w-full flex items-center justify-center gap-3 bg-card border border-border rounded-xl py-3.5 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            {/* Sign up nudge */}
            <div className="mt-8 bg-primary/5 border border-primary/15 rounded-2xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-2">New to MSCE Learn?</p>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
              >
                Create a free account <ArrowRight size={14} />
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
