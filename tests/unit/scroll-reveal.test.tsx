import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AnimatedHeading,
  AnimatedText,
  ScrollReveal,
  StaggerRevealGroup,
  StaggerRevealItem,
} from "@/components/ui/ScrollReveal";
import { HeroSection } from "@/components/homepage/HeroSection";
import {
  AmbientBackgroundGlow,
  AnimatedAmbientBackground,
  AnimatedBackground,
  AnimatedGlow,
  AnimatedGlowPulse,
  AnimatedGradient,
  CursorSpotlight,
  FloatingParticles,
  GentleFloat,
  GentlePulse,
  GradientOrb,
  ImageReveal,
  InteractiveLift,
  InteractivePress,
  InteractiveTilt,
  MagneticButton,
  ParallaxElement,
  ParallaxWrapper,
  ParticleBackground,
  SectionAmbientGlow,
  TiltCard,
} from "@/components/motion/MotionPrimitives";

afterEach(() => {
  cleanup();
});

describe("Homepage animation primitives", () => {
  it("renders ScrollReveal, TiltCard, ImageReveal, and staggered reveal children cleanly", () => {
    render(
      <CursorSpotlight className="relative">
        <AnimatedBackground variant="white-hero" />
        <AnimatedGradient tone="lavender" />
        <ParticleBackground />
        <AnimatedAmbientBackground variant="white-hero" />
        <SectionAmbientGlow tone="lavender" />
        <GradientOrb />
        <FloatingParticles />
        <AmbientBackgroundGlow variant="lavender" />
        <ScrollReveal direction="up">
          <h2>Reveal Heading</h2>
          <StaggerRevealGroup>
            <StaggerRevealItem>
              <InteractiveTilt>
                <TiltCard>
                  <InteractiveLift>
                    <ImageReveal>
                      <AnimatedText>Animated Card Content</AnimatedText>
                    </ImageReveal>
                  </InteractiveLift>
                </TiltCard>
              </InteractiveTilt>
            </StaggerRevealItem>
          </StaggerRevealGroup>
        </ScrollReveal>
      </CursorSpotlight>
    );

    expect(screen.getByRole("heading", { name: "Reveal Heading" })).toBeTruthy();
    expect(screen.getByText("Animated Card Content")).toBeTruthy();
  });

  it("renders MagneticButton, AnimatedGlow, ParallaxWrapper, GentlePulse, and GentleFloat wrappers cleanly", () => {
    render(
      <ParallaxElement>
        <ParallaxWrapper>
        <GentleFloat>
          <GentlePulse>
            <AnimatedGlow>
              <AnimatedGlowPulse>
                <MagneticButton>
                  <InteractivePress>
                    <button type="button">Request Demo</button>
                  </InteractivePress>
                </MagneticButton>
              </AnimatedGlowPulse>
            </AnimatedGlow>
          </GentlePulse>
        </GentleFloat>
      </ParallaxWrapper>
      </ParallaxElement>
    );

    expect(screen.getByRole("button", { name: "Request Demo" })).toBeTruthy();
  });

  it("renders AnimatedHeading with exact accessible heading level and text", () => {
    render(
      <div>
        <AnimatedHeading as="h1">Event Technology To Elevate</AnimatedHeading>
        <AnimatedHeading as="h2">Blogs</AnimatedHeading>
      </div>
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Event Technology To Elevate" })
    ).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Blogs" })).toBeTruthy();
  });

  it("renders HeroSection matching screenshot layout with external Request Demo redirect", () => {
    render(<HeroSection />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /The Hybrid, In-Person & Virtual Event Platform.*All Event Organizers Love/i,
      })
    ).toBeTruthy();
    expect(screen.getByText("Top-rated customer support")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Request Demo" }).getAttribute("href")).toBe(
      "https://digitalageexpo.com/free-ticket"
    );
    expect(screen.queryByRole("link", { name: "Browse Live Events" })).toBeNull();
  });
});
