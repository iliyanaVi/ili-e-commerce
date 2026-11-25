import FeaturedCategories from "@/features/home/FeaturedCategories/FeaturedCategories";
import HeroSection from "@/features/home/HeroSection/HeroSection";
import NewProducts from "@/features/home/NewProducts/NewProducts";
import PromoBanner from "@/features/home/PromoBanner/PromoBanner";

export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <FeaturedCategories />
      <NewProducts />
      <PromoBanner />
    </div>
  );
}
