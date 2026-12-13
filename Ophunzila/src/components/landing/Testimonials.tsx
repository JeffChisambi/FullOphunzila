import { Star } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import SplitText from "@/components/reactbits/SplitText";

const testimonials = [
  {
    quote: "I left school in Form 2 and thought I would never finish. Now I'm studying again and actually understanding math for the first time.",
    name: "Patrick",
    location: "Lilongwe",
  },
  {
    quote: "The AI explains things in Chichewa and that helped me a lot. I'm preparing to rewrite my MSCE.",
    name: "Agnes",
    location: "Blantyre",
  },
  {
    quote: "I work during the day, so this platform helps me study at night. It's simple and easy to use.",
    name: "John",
    location: "Mzuzu",
  },
];

const Testimonials = () => (
  <section className="relative py-20 overflow-hidden" id="testimonials" style={{ background: "#d4f0e2" }}>
    {/* Blob — bottom-left */}
    <svg aria-hidden="true" className="absolute -bottom-16 -left-16 w-[220px] h-[200px] opacity-42 pointer-events-none" viewBox="0 0 220 200" fill="none">
      <ellipse cx="110" cy="100" rx="110" ry="100" fill="#a8dfc0" />
    </svg>
    {/* Dot cluster — top-right */}
    <svg aria-hidden="true" className="absolute top-10 right-14 w-[52px] h-[52px] opacity-50 pointer-events-none" viewBox="0 0 52 52" fill="none">
      <circle cx="10" cy="26" r="6" fill="#7ecba0" />
      <circle cx="30" cy="10" r="4.5" fill="#7ecba0" />
      <circle cx="44" cy="38" r="3.5" fill="#7ecba0" />
    </svg>
    {/* Tiny dot — center-top */}
    <svg aria-hidden="true" className="absolute top-8 left-[48%] w-[9px] h-[9px] opacity-50 pointer-events-none" viewBox="0 0 9 9" fill="none">
      <circle cx="4.5" cy="4.5" r="4.5" fill="#7ecba0" />
    </svg>

    <div className="container space-y-12">
      <div className="text-center space-y-3">
        <h2 className="text-3xl md:text-4xl font-bold">
          <SplitText text="What Our Happy Students Say About Us" />
        </h2>
        <p className="text-muted-foreground">Real stories from real learners across Malawi.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {testimonials.map((t, i) => (
          <AnimatedContent key={t.name} distance={45} delay={i * 0.12}>
            <SpotlightCard
              className="glass glass-hover rounded-2xl p-8 h-full"
              innerClassName="space-y-4 text-left"
            >
              <div className="flex gap-1">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-accent text-accent" />
                ))}
              </div>
              <p className="text-muted-foreground leading-relaxed italic">"{t.quote}"</p>
              <div>
                <p className="font-semibold text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.location}</p>
              </div>
            </SpotlightCard>
          </AnimatedContent>
        ))}
      </div>
    </div>
  </section>
);

export default Testimonials;
