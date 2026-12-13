import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Audience from "@/components/landing/Audience";
import Paths from "@/components/landing/Paths";
import Courses from "@/components/landing/Courses";
import HowItWorks from "@/components/landing/HowItWorks";
import AIFeature from "@/components/landing/AIFeature";
import VirtualLabs from "@/components/landing/VirtualLabs";
import Results from "@/components/landing/Results";
import Pricing from "@/components/landing/Pricing";
import FAQ from "@/components/landing/FAQ";
import FinalCTA from "@/components/landing/FinalCTA";
import Footer from "@/components/landing/Footer";
import ClickSpark from "@/components/reactbits/ClickSpark";

const Index = () => (
  <ClickSpark sparkColor="#e8612c">
    <div className="oph-landing min-h-screen">
      {/* film grain overlay */}
      <div className="oph-grain" aria-hidden="true" />

      <Navbar />
      <main>
        <Hero />
        <Audience />
        <Paths />
        <Courses />
        <HowItWorks />
        <AIFeature />
        <VirtualLabs />
        <Results />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  </ClickSpark>
);

export default Index;
