import ContactFooter from "@/components/ContactFooter";
import Hero3D from "@/components/Hero3D";
import Navbar from "@/components/Navbar";
import PortfolioTabs from "@/components/PortfolioTabs";
import ProcessTimeline from "@/components/ProcessTimeline";
import ProductionSection from "@/components/ProductionSection";
import Testimonials from "@/components/Testimonials";
import Ticker from "@/components/Ticker";
import TrustedBrands from "@/components/TrustedBrands";

/**
 * Homepage journey: who we are → who trusts us → what we have made → how we work
 * → how we make it → why clients stay → how to start. The client logos sit
 * straight under the hero so credibility lands before the first scroll ends.
 */
export default function Home() {
  return (
    <>
      <Navbar />
      <main className="relative overflow-x-clip">
        <Hero3D />
        <TrustedBrands />
        <PortfolioTabs />
        <ProcessTimeline />

        <Ticker
          tone="saffron"
          items={[
            "Brand films",
            "Content creation",
            "Performance marketing",
            "Short-form editing",
            "Colour grading",
            "Lead generation",
            "Motion design",
          ]}
        />

        <ProductionSection />
        <Testimonials />
        <ContactFooter />
      </main>
    </>
  );
}
