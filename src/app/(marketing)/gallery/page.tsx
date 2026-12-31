import type { Metadata } from "next";
import { VenuePreviewSection, type VenuePreviewTab } from "@/components/homepage/VenuePreviewSection";
import { TestimonialSection } from "@/components/homepage/TestimonialSection";
import { FinalCtaSection } from "@/components/homepage/FinalCtaSection";
import { NewsletterSection } from "@/components/homepage/NewsletterSection";
import { GalleryMosaicClient } from "@/components/gallery/GalleryMosaicClient";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Explore Tillu's 3D virtual lobbies, exhibition halls, auditoriums, sponsor rooms, and interactive exhibitor booths.",
};

const GALLERY_PREVIEW_TABS: readonly VenuePreviewTab[] = [
  {
    id: "lobby",
    label: "Lobby",
    title: "3D Exhibition & Lobby Floor",
    image: "/images/gallery/exhibit-hall-overview.png",
  },
  {
    id: "exhibit-hall",
    label: "Exhibit Hall",
    title: "Interactive Exhibitor Booths",
    image: "/images/gallery/booth-findusonweb.png",
  },
  {
    id: "auditorium",
    label: "Auditorium",
    title: "Live Keynote Auditorium",
    image: "/images/gallery/auditorium-tillu.png",
  },
  {
    id: "mobile-app",
    label: "Mobile App",
    title: "Hybrid Event Lobby & Booth Experience",
    image: "/images/gallery/lobby-reboot.jpg",
  },
  {
    id: "networking",
    label: "Networking",
    title: "Networking & Grand Ballroom Lounge",
    image: "/images/gallery/lobby-grand-ballroom.png",
  },
];

const GALLERY_TOP_ROW = [
  {
    src: "/images/gallery/auditorium-tillu.png",
    alt: "Tillu virtual keynote auditorium with seated attendees and live presentation screens",
  },
  {
    src: "/images/gallery/lobby-welcome.png",
    alt: "Tillu grand 3D atrium lobby with Exhibition Hall, Business Centre, and Networking Lounge entrances",
  },
  {
    src: "/images/gallery/booth-findusonweb.png",
    alt: "Custom interactive virtual exhibitor booth featuring branded screens and banners",
  },
] as const;

const GALLERY_BOTTOM_ROW = [
  {
    src: "/images/gallery/sponsor-room-digital-day.jpg",
    alt: "Branded virtual sponsor room with interactive screen and digital event signage",
  },
  {
    src: "/images/gallery/auditorium-digital-day.jpg",
    alt: "Keynote speaker streaming live inside a custom-branded virtual auditorium",
  },
] as const;

export default function GalleryPage() {
  return (
    <div className="tillu-cosmic-section overflow-x-clip">
      {/* Top Interactive Elevate Audience Engagement Showcase */}
      <VenuePreviewSection tabs={GALLERY_PREVIEW_TABS} variant="gallery" />

      {/* Interactive 8-Photo Bento Mosaic + Lightbox */}
      <GalleryMosaicClient
        topRow={GALLERY_TOP_ROW}
        featureLeft={{
          src: "/images/gallery/lobby-reboot.jpg",
          alt: "Interactive virtual event lobby featuring Social Wall, Photobooth, and Product Gallery",
        }}
        featureRightTop={{
          src: "/images/gallery/lobby-grand-ballroom.png",
          alt: "Overhead view of grand virtual atrium connecting ballroom, exhibition hall, and networking lounge",
        }}
        featureRightBottom={{
          src: "/images/gallery/lobby-future.jpg",
          alt: "Futuristic dark-themed virtual event lobby leading to auditorium and exhibition halls",
        }}
        bottomRow={GALLERY_BOTTOM_ROW}
      />

      {/* Bottom 3-Card Testimonial, CTA & Newsletter */}
      <TestimonialSection showAll />
      <FinalCtaSection />
      <NewsletterSection />
    </div>
  );
}
