import CTA from "@/components/CTA";
import Courses from "@/components/Courses";
import FAQ from "@/components/FAQ";
import Features from "@/components/Features";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import LearningExperience from "@/components/LearningExperience";
import Navbar from "@/components/Navbar";
import Pricing from "@/components/Pricing";
import SocialProof from "@/components/SocialProof";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
    <div className="bg-slate-50 text-slate-900">
      <Navbar />
      <Hero />
      <SocialProof />
      <Courses />
      <Features />
      <LearningExperience />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}