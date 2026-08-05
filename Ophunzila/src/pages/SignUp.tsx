import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus, ArrowRight, CheckCircle, Star } from "lucide-react";
import * as api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const steps = ["Account", "Profile", "Done"];

const perks = [
  "Free access to starter lessons",
  "AI Tutor — English & Chichewa",
  "Progress tracking & quizzes",
  "Join 1,200+ students learning now",
];

export default function SignUp() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [step,   setStep]   = useState(0);
  const [showPw, setShowPw] = useState(false);
  const [showCpw, setShowCpw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    email: "", password: "", confirmPassword: "",
    fullName: "", phone: "", agreed: false,
  });

  function set(key: string, val: string | boolean) {
    setForm(f => ({ ...f, [key]: val }));
  }

  function handleStep1(e: FormEvent) {
    e.preventDefault();
    setStep(1);
  }

  async function handleStep2(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (form.password !== form.confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await api.register({
        name:     form.fullName,
        email:    form.email,
        password: form.password,
      });
      await refreshUser();
      setStep(2);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex font-body">

      {/* -- Left branding panel -- */}
      <div
        className="hidden lg:flex w-[46%] flex-col relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0d6644 0%, #16a064 60%, #1db87a 100%)" }}
      >

        {/* Blobs */}
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary/30 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-0 w-80 h-80 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-10 w-40 h-40 bg-accent/20 rounded-full blur-2xl" />

        {/* Logo */}
        <div className="relative z-10 p-10">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-9 w-auto brightness-0 invert" />
          </Link>
        </div>

        {/* Main copy */}
        <div className="relative z-10 flex-1 flex flex-col justify-center px-10 gap-8">
          <div>
            <span className="inline-block bg-primary/20 text-primary text-xs font-semibold px-3 py-1 rounded-full mb-3">
              100% Free to Start
            </span>
            <h2 className="font-heading font-extrabold text-white text-3xl xl:text-4xl leading-tight mb-3">
              Your MSCE journey<br />starts right here.
            </h2>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              Create your free account in under 2 minutes and start learning today — no classroom needed.
            </p>
          </div>

          <ul className="space-y-3">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-3">
                <CheckCircle size={15} className="text-primary shrink-0" />
                <span className="text-white/75 text-sm">{p}</span>
              </li>
            ))}
          </ul>

          {/* Star rating */}
          <div className="flex items-center gap-2.5 bg-white/5 rounded-2xl px-4 py-3 max-w-xs">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={13} className="text-accent fill-accent" />
              ))}
            </div>
            <span className="text-white/70 text-xs">Loved by 1,200+ students in Malawi</span>
          </div>
        </div>

        {/* Decorative step pills */}
        <div className="relative z-10 p-10 flex gap-2">
          {steps.map((s, i) => (
            <div key={s} className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-all ${
              i <= step
                ? "bg-primary text-white"
                : "bg-white/10 text-white/40"
            }`}>
              {i < step ? <CheckCircle size={11} /> : <span>{i + 1}</span>}
              {s}
            </div>
          ))}
        </div>
      </div>

      {/* -- Right form panel -- */}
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
        <svg aria-hidden="true" className="absolute top-[20%] right-10 w-[56px] h-[56px] opacity-50 pointer-events-none" viewBox="0 0 56 56" fill="none">
          <circle cx="10" cy="28" r="6.5" fill="#7ecba0" />
          <circle cx="32" cy="12" r="5" fill="#7ecba0" />
          <circle cx="48" cy="42" r="4" fill="#7ecba0" />
        </svg>

        {/* Mobile logo */}
        <div className="lg:hidden p-6 pb-0 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-8 w-auto" />
          </Link>
          {/* Mobile step indicator */}
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all ${
                i <= step ? "w-6 bg-primary" : "w-3 bg-muted"
              }`} />
            ))}
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">

            {/* Back to home */}
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowRight size={13} className="rotate-180" /> Back to Home
            </Link>

            {/* -- Step 0: Account -- */}
            {step === 0 && (
              <>
                <div className="mb-8">
                  <h1 className="font-heading font-extrabold text-foreground text-2xl sm:text-3xl mb-2">Create account</h1>
                  <p className="text-muted-foreground text-sm">
                    Already have one?{" "}
                    <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
                  </p>
                </div>

                <form onSubmit={handleStep1} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Email address</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-card border border-border rounded-xl px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Password</label>
                    <div className="relative">
                      <input
                        type={showPw ? "text" : "password"}
                        required
                        autoComplete="new-password"
                        minLength={6}
                        value={form.password}
                        onChange={(e) => set("password", e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full bg-card border border-border rounded-xl px-4 py-3.5 pr-11 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                      />
                      <button type="button" onClick={() => setShowPw(v => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                        {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Confirm password</label>
                    <div className="relative">
                      <input
                        type={showCpw ? "text" : "password"}
                        required
                        autoComplete="new-password"
                        value={form.confirmPassword}
                        onChange={(e) => set("confirmPassword", e.target.value)}
                        placeholder="Repeat your password"
                        className="w-full bg-card border border-border rounded-xl px-4 py-3.5 pr-11 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                      />
                      <button type="button" onClick={() => setShowCpw(v => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                        {showCpw ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button type="submit"
                    className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 mt-2">
                    Continue <ArrowRight size={15} />
                  </button>
                </form>

                <div className="flex items-center gap-3 my-6">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-muted-foreground">or</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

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
              </>
            )}

            {/* -- Step 1: Profile -- */}
            {step === 1 && (
              <>
                <div className="mb-8">
                  <button onClick={() => setStep(0)} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4 transition-colors">
                    ← Back
                  </button>
                  <h1 className="font-heading font-extrabold text-foreground text-2xl sm:text-3xl mb-2">Your profile</h1>
                  <p className="text-muted-foreground text-sm">Help us personalise your learning experience.</p>
                </div>

                <form onSubmit={handleStep2} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Full name</label>
                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => set("fullName", e.target.value)}
                      placeholder="e.g. Chimwemwe Banda"
                      className="w-full bg-card border border-border rounded-xl px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                      Phone number <span className="text-muted-foreground font-normal">(for mobile payments)</span>
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      placeholder="e.g. 0999 123 456"
                      className="w-full bg-card border border-border rounded-xl px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                    />
                  </div>

                  {formError && (
                    <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 rounded-xl px-4 py-3 text-xs text-red-700 dark:text-red-400">
                      {formError}
                    </div>
                  )}

                  <label className="flex items-start gap-3 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      required
                      checked={form.agreed}
                      onChange={(e) => set("agreed", e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-border accent-primary shrink-0"
                    />
                    <span className="text-xs text-muted-foreground leading-relaxed">
                      I agree to the{" "}
                      <a href="#" className="text-primary font-medium hover:underline">Terms of Service</a>
                      {" "}and{" "}
                      <a href="#" className="text-primary font-medium hover:underline">Privacy Policy</a>
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:pointer-events-none mt-2"
                  >
                    {loading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Creating account…
                      </>
                    ) : (
                      <>
                        <UserPlus size={15} /> Create Account
                      </>
                    )}
                  </button>
                </form>
              </>
            )}

            {/* -- Step 2: Success -- */}
            {step === 2 && (
              <div className="flex flex-col items-center text-center gap-5 py-6">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                  <CheckCircle size={40} className="text-primary" />
                </div>
                <div>
                  <h1 className="font-heading font-extrabold text-foreground text-2xl mb-2">
                    You're in, {form.fullName.split(" ")[0] || "friend"}! 🎉
                  </h1>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Your account has been created. Let's start your MSCE journey.
                  </p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-4 w-full text-left space-y-2">
                  {perks.slice(0, 3).map((p) => (
                    <div key={p} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                      <CheckCircle size={13} className="text-primary shrink-0" />
                      {p}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/onboarding")}
                  className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  Set up your profile <ArrowRight size={15} />
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
