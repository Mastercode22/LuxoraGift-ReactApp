import Hero from "../components/home/Hero";
import Features from "../components/home/Features";
import FeaturedProducts from "../components/home/FeaturedProducts";
import CategoryShowcase from "../components/home/CategoryShowcase";
import BestSellers from "../components/home/BestSellers";
import Banner from "../components/home/Banner";
import SpecialOffers from "../components/home/SpecialOffers";
import FullWidthBanner from "../components/home/FullWidthBanner";
import Testimonials from "../components/home/Testimonials";
import SuperDealsHub from "../components/home/SuperDealsHub";
import Newsletter from "../components/home/Newsletter";
import Luxury3DDivider from "../components/ui/Luxury3DDivider";

import {
  Sparkles,
  Crown,
  Gem,
  Zap,
  Gift,
  ShieldCheck,
  Star,
  Award,
  Mail,
  Smartphone
} from "lucide-react";

import { HomeProvider } from "../context/HomeContext";

export default function Home() {
  return (
    <HomeProvider>
      <div className="space-y-0 text-ink dark:text-white transition-colors duration-500">
      {/* 1. Hero — full-bleed product orbit */}
      <Hero />
      <Luxury3DDivider icon={Sparkles} label="LUXORA VAULT" />

      {/* 2. Featured Products with category filters */}
      <FeaturedProducts />
      <Luxury3DDivider icon={Crown} label="COLLECTIONS" />

      {/* 3. Shop By Category */}
      <CategoryShowcase />
      <Luxury3DDivider icon={Gem} label="TRENDING SELECTION" />

      {/* 4. Trending / Best Sellers */}
      <BestSellers />
      <Luxury3DDivider icon={Zap} label="LIMITED DEALS" />

      {/* 5. Deals Countdown Banner */}
      <Banner />
      <Luxury3DDivider icon={Gift} label="NEW ARRIVALS" />

      {/* 6. New Arrivals */}
      <SpecialOffers />
      <Luxury3DDivider icon={ShieldCheck} label="VERIFIED VIP" />

      {/* 7. Full-width parallax CTA */}
      <FullWidthBanner />
      <Luxury3DDivider icon={Star} label="CLIENT REVIEWS" />

      {/* 8. Testimonials */}
      <Testimonials />
      <Luxury3DDivider icon={Smartphone} label="FLAGSHIP SHOWCASE" />

      {/* 9. Apple/Temu-Inspired High-Converting Super Deals Hub */}
      <SuperDealsHub />
      <Luxury3DDivider icon={Mail} label="VIP CLUB ACCESS" />

      {/* 10. Newsletter */}
      <Newsletter />
      <Luxury3DDivider icon={Award} label="WHY LUXORA" />

      {/* 11. Why Luxora — right before footer */}
      <Features />
    </div>
    </HomeProvider>
  );
}
