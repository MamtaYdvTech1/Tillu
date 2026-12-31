import type { Metadata } from "next";
import { HeroSection } from "@/components/homepage/HeroSection";
import { SolutionCategoriesSection } from "@/components/homepage/SolutionCategoriesSection";
import { FeaturesCarouselSection } from "@/components/homepage/FeaturesCarouselSection";
import { VenuePreviewSection } from "@/components/homepage/VenuePreviewSection";
import { IndustrySolutionsSection } from "@/components/homepage/IndustrySolutionsSection";
import { TestimonialSection } from "@/components/homepage/TestimonialSection";
import { FinalCtaSection } from "@/components/homepage/FinalCtaSection";
import { NewsletterSection } from "@/components/homepage/NewsletterSection";

export const metadata: Metadata = {
  title: "Tillu | Hybrid, In-Person & Virtual Event Management Platform",
  description:
    "Host unforgettable hybrid, in-person, and virtual events with Tillu's 3D virtual venues, webinars, matchmaking, mobile event app, and real-time analytics.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <SolutionCategoriesSection />
      <FeaturesCarouselSection />
      <VenuePreviewSection />
      <IndustrySolutionsSection />
      <TestimonialSection />
      <FinalCtaSection />
      <NewsletterSection />
    </>
  );
}
