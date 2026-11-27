import Snowfall from "@/components/Snowfall";
import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import PricePerStar from "@/components/PricePerStar";
import Calculator from "@/components/Calculator";
import HowToOrder from "@/components/HowToOrder";
import RecentClients from "@/components/RecentClients";
import Piloters from "@/components/Piloters";
import About from "@/components/About";
import Footer from "@/components/Footer";
import SupportChat from "@/components/SupportChat";

export default function HomePage() {
  return (
    <>
      <div className="aurora-bg" aria-hidden="true" />
      <Snowfall />
      <SiteHeader />

      <main className="relative z-[2]">
        <Hero />
        <PricePerStar />
        <Calculator />
        <HowToOrder />
        <RecentClients />
        <Piloters />
        <About />
      </main>

      <div className="relative z-[2]">
        <Footer />
      </div>

      <SupportChat />
    </>
  );
}
