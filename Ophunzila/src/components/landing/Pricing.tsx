import { Check } from "lucide-react";
import "@/components/reactbits/PillNav.css";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import SplitText from "@/components/reactbits/SplitText";
import BlurText from "@/components/reactbits/BlurText";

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
        <h2 className="text-3xl md:text-4xl font-bold">
          <SplitText text="Affordable Learning for Everyone" />
        </h2>
        <p className="text-muted-foreground">
          <BlurText text="Choose a plan that works for you." delay={0.2} stagger={0.04} />
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto px-4">
        {plans.map((p, i) => (
          <AnimatedContent key={p.name} distance={45} delay={i * 0.1} className="h-full">
            <SpotlightCard
              className={`glass glass-hover rounded-2xl p-8 h-full ${p.popular ? "ring-2 ring-primary" : ""}`}
              innerClassName="flex flex-col h-full"
              spotlightColor={p.popular ? "rgba(22,160,100,0.25)" : "rgba(22,160,100,0.15)"}
            >
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full whitespace-nowrap z-20">Best Value</span>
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
              <div className="pill-cta-group w-full mt-8">
                <a
                  className="pill-cta flex-1"
                  href={p.name === "For Schools" ? "mailto:support@ophunzila.com" : "/login"}
                >
                  {p.cta}
                </a>
              </div>
            </SpotlightCard>
          </AnimatedContent>
        ))}
      </div>
    </div>
  </section>
);

export default Pricing;
