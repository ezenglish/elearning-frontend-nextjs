import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CourseList from "@/components/CourseList";
import Immersive from "@/components/Immersive";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div>
      <Navbar />
      <Hero />
      <CourseList />
      <Immersive />
      <Footer />
    </div>
  );
}