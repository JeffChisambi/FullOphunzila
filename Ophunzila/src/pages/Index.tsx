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

const Index = () => (
  <div className="min-h-screen pt-16" style={{ background: "#d4f0e2" }}>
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
);

export default Index;
