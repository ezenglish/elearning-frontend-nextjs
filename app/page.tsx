import CTA from "@/components/CTA";
import Courses from "@/components/Courses";
import FAQ from "@/components/FAQ";
import Features from "@/components/Features";
import Hero from "@/components/Hero";
import LearningExperience from "@/components/LearningExperience";
import Pricing from "@/components/Pricing";
import SocialProof from "@/components/SocialProof";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
    <div id="trang-chu" className="bg-slate-50 text-slate-900">
      <Hero />
      <SocialProof />
      <Features />
      <Pricing />
      <Courses />
      <LearningExperience />
      <Testimonials />
      <FAQ />
      <CTA />
    </div>
  );
}