import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import ExamCenters from "@/components/landing/ExamCenters";
import WhoItsFor from "@/components/landing/WhoItsFor";
import HowItWorks from "@/components/landing/HowItWorks";
import AIFeature from "@/components/landing/AIFeature";
import Progress from "@/components/landing/Progress";
import MockExams from "@/components/landing/MockExams";
import Community from "@/components/landing/Community";
import Pricing from "@/components/landing/Pricing";
import Testimonials from "@/components/landing/Testimonials";
import FinalCTA from "@/components/landing/FinalCTA";
import Footer from "@/components/landing/Footer";
import ClickSpark from "@/components/reactbits/ClickSpark";

const Index = () => (
  <ClickSpark sparkColor="#16a064">
    <div className="min-h-screen pt-16 bg-[#faf8f5]">
      <Navbar />
      <Hero />
      <ExamCenters />
      <WhoItsFor />
      <HowItWorks />
      <AIFeature />
      <Progress />
      <MockExams />
      <Community />
      <Pricing />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </div>
  </ClickSpark>
);

export default Index;
