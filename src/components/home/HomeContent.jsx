"use client";
import CTA from "@/components/home/CTA";
import Faq from "@/components/home/Faq";
import Hero from "@/components/home/Hero";
import HomeAcceptedSection from "@/components/home/HomeAcceptedSection";
import HomePromoSection from "@/components/home/HomePromoSection";
import HomeRateReserveSection from "@/components/home/HomeRateReserveSection";
import HomeTicker from "@/components/home/HomeTicker";
import HowItWorks from "@/components/home/HowItWorks";
import LatestBlog from "@/components/home/LatestBlog";
import LiveRates from "@/components/home/LiveRates";
import Partners from "@/components/home/Partners";
import Testimonials from "@/components/home/Testimonials";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import { usePublicHomeQuery } from "@/components/home/usePublicHomeQuery";

export default function HomeContent() {
  const { data, isLoading, isError } = usePublicHomeQuery();

  if (isLoading) {
    return <div className="min-h-screen bg-white" />;
  }

  if (isError || !data) {
    return (
      <main>
        <Hero />
      </main>
    );
  }

  return (
    <main>
      <HomeTicker text={data.content?.tickerText} />
      <Hero />
      <HomePromoSection content={data.content} />
      
   
  
      <HowItWorks />
      <WhyChooseUs />
  <HomeAcceptedSection payoutMethods={data.payoutMethods} exchangeCategories={data.exchangeCategories} />
      <HomeRateReserveSection reserveBoard={data.reserveBoard} gatewayBoard={data.gatewayBoard} />
      <Testimonials />
      <Faq />
      <CTA />
    </main>
  );
}
