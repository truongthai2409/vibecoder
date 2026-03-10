import { HeroSection } from "@/components/home/HeroSection";
import { MedicineSearch } from "@/components/home/MedicineSearch";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { PopularProducts } from "@/components/home/PopularProducts";
import { PromotionSlider } from "@/components/home/PromotionSlider";
import { HealthTips } from "@/components/home/HealthTips";
import { TrustSection } from "@/components/home/TrustSection";
import { FooterCTA } from "@/components/home/FooterCTA";

export default function Home() {
  return (
    <main className="bg-gray-50">
      <HeroSection />
      <MedicineSearch />
      <CategoryGrid />
      <PopularProducts />
      <PromotionSlider />
      <HealthTips />
      <TrustSection />
      <FooterCTA />
    </main>
  );
}
