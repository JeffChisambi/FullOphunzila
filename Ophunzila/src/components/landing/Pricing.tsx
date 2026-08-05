import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free Access",
    price: "MWK 0",
    period: " /forever",
    features: ["Basic study materials", "Limited AI tutor usage", "Sample quizzes"],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Monthly Pro",
    price: "MWK 10,000",
    period: "/month",
    features: ["Full course access", "Unlimited AI tutor", "Mock exam prep", "Progress tracking"],
    cta: "Start Monthly",
    popular: false,
  },
  {
    name: "Term Success",
    price: "MWK 25,000",
    period: "/3 months",
    features: ["Everything in Pro", "Priority AI support", "Downloadable notes", "Best for MSCE prep"],
    cta: "Start Term Plan",
    popular: true,
  },
  {
    name: "For Schools",
    price: "Custom",
    period: "",
    features: ["Bulk student accounts", "Teacher analytics", "Offline sync tools", "Dedicated account rep"],
    cta: "Contact Support",
    popular: false,
  },
];

const Pricing = () => (
  <section className="relative py-20 overflow-hidden" id="pricing" style={{ background: "#d4f0e2" }}>
    {/* Blob — top-left */}
    <svg aria-hidden="true" className="absolute -top-16 -left-20 w-[250px] h-[230px] opacity-40 pointer-events-none" viewBox="0 0 250 230" fill="none">
      <ellipse cx="125" cy="115" rx="125" ry="115" fill="#a8dfc0" />
    </svg>
    {/* Blob — bottom-right */}
    <svg aria-hidden="true" className="absolute -bottom-14 -right-16 w-[200px] h-[185px] opacity-38 pointer-events-none" viewBox="0 0 200 185" fill="none">
      <ellipse cx="100" cy="92" rx="100" ry="92" fill="#b6e4c8" />
    </svg>
    {/* Tiny dot */}
    <svg aria-hidden="true" className="absolute top-16 right-[32%] w-[11px] h-[11px] opacity-55 pointer-events-none" viewBox="0 0 11 11" fill="none">
      <circle cx="5.5" cy="5.5" r="5.5" fill="#7ecba0" />
    </svg>

    <div className="container space-y-12">
      <div className="text-center space-y-3">
        <h2 className="text-3xl md:text-4xl font-bold">Affordable Learning for Everyone</h2>
        <p className="text-muted-foreground">Choose a plan that works for you.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto px-4">
        {plans.map((p) => (
          <div key={p.name} className={`bg-card rounded-2xl border p-8 flex flex-col ${p.popular ? "ring-2 ring-primary shadow-lg relative" : "hover:shadow-md transition-shadow"}`}>
            {p.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full whitespace-nowrap">Best Value</span>
            )}
            <h3 className="font-bold text-lg">{p.name}</h3>
            <div className="mt-4 mb-6">
              <span className="text-3xl font-extrabold">{p.price}</span>
              <span className="text-muted-foreground text-sm">{p.period}</span>
            </div>
            <ul className="space-y-3 flex-1">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <span className="text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>
            <Button className="mt-8 w-full" variant={p.popular ? "default" : "outline"} asChild>
              <a href={p.name === "For Schools" ? "mailto:support@ophunzila.com" : "/login"}>{p.cta}</a>
            </Button>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Pricing;
