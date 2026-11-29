import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import ScanSection from "@/components/ScanSection";
import Collections from "@/components/Collections";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <Hero />
      <HowItWorks />
      <ScanSection />
      <Collections />
      <Footer />
    </main>
  );
}
