import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import SplitText from "@/components/reactbits/SplitText";
import BlurText from "@/components/reactbits/BlurText";
import StarBorder from "@/components/reactbits/StarBorder";

const FinalCTA = () => (
  <section
    className="py-20 text-white relative overflow-hidden"
    style={{ background: "linear-gradient(135deg, #0d6644 0%, #16a064 60%, #1db87a 100%)" }}
  >
    {/* Decorative blobs */}
    <svg aria-hidden="true" className="absolute -top-20 -left-20 w-[260px] h-[240px] opacity-20 pointer-events-none" viewBox="0 0 260 240" fill="none">
      <ellipse cx="130" cy="120" rx="130" ry="120" fill="#61f0a8" />
    </svg>
    <svg aria-hidden="true" className="absolute -bottom-16 -right-16 w-[220px] h-[200px] opacity-15 pointer-events-none" viewBox="0 0 220 200" fill="none">
      <ellipse cx="110" cy="100" rx="110" ry="100" fill="#61f0a8" />
    </svg>

    <div className="container max-w-2xl text-center space-y-6 relative z-10">
      <h2 className="text-3xl md:text-4xl font-bold">
        <SplitText text="Your Second Chance Starts Today" />
      </h2>
      <p className="text-white/75 text-lg">
        <BlurText text="You don't need to go back to a classroom to move forward. Start learning now and take control of your future." delay={0.2} stagger={0.02} />
      </p>
      <AnimatedContent distance={26} delay={0.2}>
        <div className="flex flex-wrap justify-center gap-4">
          <StarBorder color="#bffada" speed="4s">
            <Button size="lg" className="bg-white text-primary font-semibold hover:bg-white/90 shadow-lg" asChild>
              <Link to="/signup">Create Free Account</Link>
            </Button>
          </StarBorder>
          <Button size="lg" className="bg-white/10 border border-white/50 text-white font-semibold hover:bg-white/20 backdrop-blur-sm" asChild>
            <Link to="/signup">Start Your First Lesson</Link>
          </Button>
        </div>
      </AnimatedContent>
    </div>
  </section>
);

export default FinalCTA;
