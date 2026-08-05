import { useState, useEffect, type ElementType } from "react";
import { useOutletContext } from "react-router-dom";
import PaymentNavIcon from "@/assets/customIcons/dashboardicons/PaymentNavIcon";
import SubjectsIcon from "@/assets/customIcons/dashboardicons/SubjectsIcon";
import AIAvatarNavIcon from "@/assets/customIcons/dashboardicons/AIAvatarNavIcon";
import QuizNavIcon from "@/assets/customIcons/dashboardicons/QuizNavIcon";
import CalendarNavIcon from "@/assets/customIcons/dashboardicons/CalendarNavIcon";

import {
  CreditCard, CheckCircle, XCircle, Clock, ChevronRight,
  RefreshCw, ArrowLeft, Smartphone, Star, Zap, Shield,
  BookOpen, Bot, FileQuestion, History, AlertCircle,
} from "lucide-react";
import { type DashboardLayoutContext } from "@/components/dashboard/DashboardLayoutWrapper";
import { initiatePayment, verifyUserPayment } from "@/lib/api";

/* -----------------------------------------
   Types
----------------------------------------- */
declare global {
  interface Window {
    PaychanguCheckout: (options: Record<string, unknown>) => void;
  }
}

type SubscriptionStatus = "active" | "expired" | "pending";
type Screen =
  | "overview"
  | "select-plan"
  | "processing"
  | "success"
  | "failed";

interface Plan {
  id:          string;
  name:        string;
  price:       string;
  duration:    string;
  recommended: boolean;
  features:    string[];
}

interface PaymentRecord {
  id:     number;
  date:   string;
  plan:   string;
  amount: string;
  status: "success" | "failed";
}

/* -----------------------------------------
   Static data
----------------------------------------- */
const plans: Plan[] = [
  {
    id:          "free",
    name:        "Free Access",
    price:       "MWK 0",
    duration:    "Forever Free",
    recommended: false,
    features: [
      "Basic study materials",
      "Limited AI tutor usage",
      "Sample quizzes",
    ],
  },
  {
    id:          "monthly",
    name:        "Monthly Pro",
    price:       "MWK 10,000",
    duration:    "1 Month Access",
    recommended: false,
    features: [
      "Full course access",
      "Unlimited AI tutor",
      "Mock exam prep",
      "Progress tracking",
    ],
  },
  {
    id:          "term",
    name:        "Term Success",
    price:       "MWK 25,000",
    duration:    "3 Months Access",
    recommended: true,
    features: [
      "Everything in Pro",
      "Priority AI support",
      "Downloadable notes",
      "Best for MSCE prep",
    ],
  },
];

const paymentHistory: PaymentRecord[] = [
  { id: 1, date: "15 Jan 2026", plan: "Term Success", amount: "MWK 25,000", status: "success" },
  { id: 2, date: "10 Oct 2025", plan: "Monthly Pro",  amount: "MWK 10,000", status: "success" },
  { id: 3, date: "02 Sep 2025", plan: "Monthly Pro",  amount: "MWK 10,000", status: "failed"  },
];

/* -----------------------------------------
   Small reusable sub-components
 ----------------------------------------- */

function StatusBadge({ status }: { status: SubscriptionStatus }) {
  const map = {
    active:  { label: "Active",  icon: CheckCircle,  bg: "bg-green-100 dark:bg-green-900/30",  text: "text-green-700 dark:text-green-400"  },
    expired: { label: "Expired", icon: XCircle,      bg: "bg-red-100 dark:bg-red-900/30",      text: "text-red-700 dark:text-red-400"      },
    pending: { label: "Pending", icon: Clock,         bg: "bg-amber-100 dark:bg-amber-900/30",  text: "text-amber-700 dark:text-amber-400"  },
  };
  const { label, icon: Icon, bg, text } = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${bg} ${text}`}>
      <Icon size={12} /> {label}
    </span>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  onBack,
}: {
  icon: ElementType;
  title: string;
  onBack?: () => void;
}) {
  return (
    <div className="flex items-center gap-2 mb-5">
      {onBack && (
        <button
          onClick={onBack}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
        >
          <ArrowLeft size={16} />
        </button>
      )}
      <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center shadow-sm">
        <Icon size={18} active />
      </div>
      <h2 className="font-heading font-semibold text-foreground text-sm">{title}</h2>
    </div>
  );
}

/* -----------------------------------------
   Screen: Overview
 ----------------------------------------- */
function OverviewScreen({
  onUpgrade,
  onRenew,
  onViewPlans,
}: {
  onUpgrade:  () => void;
  onRenew:    () => void;
  onViewPlans: () => void;
}) {
  const status: SubscriptionStatus = "active";
  const isExpired = status === "expired";

  return (
    <div className="space-y-5">
      {/* Subscription Status Card */}
      <div className="bg-card rounded-xl border border-border p-5">
        <SectionHeader icon={PaymentNavIcon} title="Subscription Status" />

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Current Plan</p>
                <p className="font-heading font-bold text-foreground text-base">Term Success (3 Months)</p>
              </div>
              <StatusBadge status={status} />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock size={13} className="text-primary" />
              <span>Expires on: <span className="font-semibold text-foreground">30 June 2026</span></span>
            </div>
          </div>

          <button
            onClick={isExpired ? onRenew : onUpgrade}
            className="shrink-0 bg-primary text-white text-sm font-semibold px-5 py-3 rounded-xl hover:bg-primary/90 transition-colors w-full sm:w-auto"
          >
            {isExpired ? "Renew Now" : "Upgrade / Extend Plan"}
          </button>
        </div>
      </div>

      {/* Quick action to view plans */}
      <button
        onClick={onViewPlans}
        className="w-full bg-card rounded-xl border border-border p-4 flex items-center justify-between hover:bg-muted/30 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center">
            <Zap size={16} className="text-primary" />
          </div>
          <div>
            <p className="font-heading font-semibold text-foreground text-sm">View Pricing Plans</p>
            <p className="text-xs text-muted-foreground">From Free to School — find the perfect fit</p>
          </div>
        </div>
        <ChevronRight size={16} className="text-muted-foreground" />
      </button>

      {/* Payment History */}
      <HistorySection />
    </div>
  );
}

/* -----------------------------------------
   Screen: Select Plan
 ----------------------------------------- */
function SelectPlanScreen({
  onBack,
  onSelect,
}: {
  onBack:    () => void;
  onSelect:  (plan: Plan) => void;
}) {
  return (
    <div className="space-y-4">
      <SectionHeader icon={Zap} title="Choose a Plan" onBack={onBack} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative bg-card rounded-xl border p-5 flex flex-col gap-4 ${
              plan.recommended
                ? "border-primary ring-2 ring-primary/20"
                : "border-border"
            }`}
          >
            {plan.recommended && (
              <span className="absolute -top-2.5 left-4 bg-primary text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Star size={9} fill="currentColor" /> Best Value
              </span>
            )}

            <div>
              <p className="font-heading font-bold text-foreground text-base mb-0.5">{plan.name}</p>
              <div className="flex items-baseline gap-1">
                <p className="text-2xl font-heading font-extrabold text-primary">{plan.price}</p>
                {plan.price !== "Custom" && (
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase">MWK</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{plan.duration}</p>
            </div>

            <ul className="space-y-2 flex-1">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle size={13} className="text-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => onSelect(plan)}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors ${
                plan.recommended
                  ? "bg-primary text-white hover:bg-primary/90"
                  : "bg-muted text-foreground hover:bg-muted/70"
              }`}
            >
              {plan.id === "school" ? "Contact Support" : "Choose Plan"}
            </button>
          </div>
        ))}
      </div>


      {/* Trust line */}
      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-1">
        <Shield size={13} className="text-primary" /> Secure payment · Cancel anytime
      </div>
    </div>
  );
}

/* -----------------------------------------
   Screen: Processing
 ----------------------------------------- */
function ProcessingScreen() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-5">
      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
        <RefreshCw size={28} className="text-primary animate-spin" />
      </div>
      <div className="text-center">
        <p className="font-heading font-bold text-foreground text-lg mb-1">Processing your payment…</p>
        <p className="text-sm text-muted-foreground">Please wait. Do not close this screen.</p>
      </div>
    </div>
  );
}

/* -----------------------------------------
   Screen: Success
----------------------------------------- */
function SuccessScreen({
  plan,
  onDashboard,
  onLearn,
}: {
  plan:        Plan;
  onDashboard: () => void;
  onLearn:     () => void;
}) {
  return (
    <div className="flex flex-col items-center py-12 gap-5 text-center">
      <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
        <CheckCircle size={40} className="text-green-600 dark:text-green-400" />
      </div>
      <div>
        <p className="font-heading font-extrabold text-foreground text-2xl mb-1">Payment Successful!</p>
        <p className="text-sm text-muted-foreground">Your <span className="font-semibold text-foreground">{plan.name}</span> is now active.</p>
      </div>

      <div className="bg-card border border-border rounded-xl px-6 py-4 w-full max-w-xs space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Plan</span>
          <span className="font-semibold text-foreground">{plan.name}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Expiry Date</span>
          <span className="font-semibold text-foreground">30 June 2026</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
        <button
          onClick={onLearn}
          className="flex-1 bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors"
        >
          Start Learning
        </button>
        <button
          onClick={onDashboard}
          className="flex-1 bg-muted text-foreground font-semibold py-3.5 rounded-xl text-sm hover:bg-muted/70 transition-colors"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}

/* -----------------------------------------
   Screen: Failed
----------------------------------------- */
function FailedScreen({
  onRetry,
  onChangeMethod,
}: {
  onRetry:        () => void;
  onChangeMethod: () => void;
}) {
  return (
    <div className="flex flex-col items-center py-12 gap-5 text-center">
      <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
        <XCircle size={40} className="text-red-500 dark:text-red-400" />
      </div>
      <div>
        <p className="font-heading font-extrabold text-foreground text-2xl mb-1">Payment Failed</p>
        <p className="text-sm text-muted-foreground">The transaction was not completed. Please try again.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
        <button
          onClick={onRetry}
          className="flex-1 bg-primary text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
        <button
          onClick={onChangeMethod}
          className="flex-1 bg-muted text-foreground font-semibold py-3.5 rounded-xl text-sm hover:bg-muted/70 transition-colors"
        >
          Choose Another Method
        </button>
      </div>
    </div>
  );
}

/* -----------------------------------------
   Payment History section
----------------------------------------- */
function HistorySection() {
  if (paymentHistory.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border p-8 flex flex-col items-center gap-3 text-center">
        <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
          <History size={20} className="text-muted-foreground" />
        </div>
        <div>
          <p className="font-heading font-semibold text-foreground text-sm">No payments made yet</p>
          <p className="text-xs text-muted-foreground mt-0.5">Your payment history will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3.5 border-b border-border">
        <CalendarNavIcon size={14} active />
        <h3 className="font-heading font-semibold text-foreground text-sm">Payment History</h3>
      </div>
      <div className="divide-y divide-border">
        {paymentHistory.map((rec) => (
          <div key={rec.id} className="flex items-center gap-3 px-4 py-3.5">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              rec.status === "success"
                ? "bg-green-100 dark:bg-green-900/30"
                : "bg-red-100 dark:bg-red-900/30"
            }`}>
              {rec.status === "success"
                ? <CheckCircle size={14} className="text-green-600 dark:text-green-400" />
                : <XCircle   size={14} className="text-red-500 dark:text-red-400"   />
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground">{rec.plan}</p>
              <p className="text-xs text-muted-foreground">{rec.date}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-foreground">{rec.amount}</p>
              <span className={`text-[10px] font-semibold ${
                rec.status === "success"
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-500 dark:text-red-400"
              }`}>
                {rec.status === "success" ? "Success" : "Failed"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -----------------------------------------
   Main Page
----------------------------------------- */
export default function Payments() {
  const [screen,       setScreen]       = useState<Screen>("overview");
  const { setTitle, setSubtitle } = useOutletContext<DashboardLayoutContext>();
  const [selectedPlan, setSelectedPlan] = useState<Plan>(plans[1]);

  function handleSelectPlan(plan: Plan) {
    if (plan.id === "free") {
      // Free plan logic - could auto-activate
      setSelectedPlan(plan);
      setScreen("success");
      return;
    }
    // Trigger Paychangu for paid plans
    setSelectedPlan(plan);
    initiatePaychangu(plan);
  }

  async function initiatePaychangu(plan: Plan) {
    if (!window.PaychanguCheckout) {
      alert("Payment gateway is still loading. Please try again in a moment.");
      return;
    }

    try {
      setScreen("processing");
      
      // 1. Tell backend we are initiating payment to get an ID
      const paymentData = await initiatePayment(plan.id);
      
      // Paychangu requires tx_ref to be unique
      const txRef = `MSCE-${paymentData.id}-${Date.now()}`;
      
      const priceMap: Record<string, number> = {
        monthly: 10000,
        term: 25000,
      };
      const amount = priceMap[plan.id] || 0;

      window.PaychanguCheckout({
        public_key: "pub-test-a3j9ZKXuLLya1mOSdu92LeKp7BFQUQob",
        tx_ref: txRef,
        amount: amount,
        currency: "MWK",
        callback_url: "",
        return_url: "",
        customer: {
          email: "student@ophunzila.com", // Should be actual user email from context
          first_name: "Student",
          last_name: "User",
        },
        customization: {
          title: "Ophunzila MSCE",
          description: `Payment for ${plan.name}`,
        },
        callback: async function (response: unknown) {
          console.log("Paychangu response:", response);
          try {
            setScreen("processing");
            await verifyUserPayment(txRef);
            setScreen("success");
          } catch (err) {
            console.error("Verification failed", err);
            setScreen("failed");
          }
        },
        onclose: function() {
          console.log("Payment modal closed");
          setScreen("overview");
        }
      });
    } catch (err) {
      console.error("Initiate payment error", err);
      setScreen("failed");
    }
  }

  const subtitleMap: Record<Screen, string> = {
    "overview":       "Manage your subscription and billing",
    "select-plan":    "Choose the plan that works best for you",
    "processing":     "Please wait…",
    "success":        "Your plan is active!",
    "failed":         "Something went wrong",
  };

  useEffect(() => {
    setTitle("Payments");
    setSubtitle(subtitleMap[screen]);
  }, [screen, setTitle, setSubtitle]);

  return (
    <div className="w-full">
        <div className="p-4 lg:p-6 max-w-2xl mx-auto w-full">

          {/* Feature icons strip — only on overview */}
          {screen === "overview" && (
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { icon: SubjectsIcon,     label: "All Courses",   color: "bg-blue-50 dark:bg-blue-950/40",   iconColor: "text-blue-500"  },
                { icon: AIAvatarNavIcon, label: "AI Tutor",      color: "bg-purple-50 dark:bg-purple-950/40", iconColor: "text-purple-500" },
                { icon: QuizNavIcon,     label: "Mock Exams",    color: "bg-green-50 dark:bg-green-950/40", iconColor: "text-green-600" },
              ].map((f) => (
                <div key={f.label} className={`${f.color} rounded-xl p-3 flex flex-col items-center gap-2 text-center`}>
                  <f.icon size={18} active />
                  <span className="text-[10px] font-bold text-foreground leading-tight uppercase tracking-wider">{f.label}</span>
                </div>
              ))}
            </div>
          )}

          {screen === "overview" && (
            <OverviewScreen
              onUpgrade={() => setScreen("select-plan")}
              onRenew={()   => setScreen("select-plan")}
              onViewPlans={() => setScreen("select-plan")}
            />
          )}

          {screen === "select-plan" && (
            <SelectPlanScreen
              onBack={()        => setScreen("overview")}
              onSelect={handleSelectPlan}
            />
          )}

          {screen === "processing" && <ProcessingScreen />}

          {screen === "success" && (
            <SuccessScreen
              plan={selectedPlan}
              onDashboard={() => setScreen("overview")}
              onLearn={() => window.location.href = "/courses"}
            />
          )}

          {screen === "failed" && (
            <FailedScreen
              onRetry={() => setScreen("select-plan")}
              onChangeMethod={() => setScreen("select-plan")}
            />
          )}

      </div>
    </div>
  );
}
