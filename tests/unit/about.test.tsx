import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AboutVisualShowcase } from "@/components/about/AboutVisualShowcase";
import { ProfessionalsLayeredStack } from "@/components/about/ProfessionalsLayeredStack";
import { TestimonialSection } from "@/components/homepage/TestimonialSection";

afterEach(() => {
  cleanup();
});

describe("AboutVisualShowcase", () => {
  it("switches across all 3 visual environment tabs cleanly", () => {
    render(<AboutVisualShowcase />);

    expect(
      screen.getByRole("heading", { name: "Visually Stunning, Memorably Epic" })
    ).toBeTruthy();

    const lobbyImg = screen.getByRole("img");
    expect(lobbyImg.getAttribute("src")).toBe("/images/about-lobby.jpg");

    fireEvent.click(screen.getByRole("tab", { name: /Virtual Auditoriums/i }));
    expect(screen.getByRole("img").getAttribute("src")).toBe("/images/about-auditorium.png");

    fireEvent.click(screen.getByRole("tab", { name: /Interactive Exhibitor Booths/i }));
    expect(screen.getByRole("img").getAttribute("src")).toBe("/images/about-booths.png");
  });
});

describe("ProfessionalsLayeredStack", () => {
  it("renders layered exhibition and auditorium images and toggles active front layer", () => {
    render(<ProfessionalsLayeredStack />);

    const exhibitBtn = screen.getByRole("button", {
      name: /Bring 3D Exhibition Hall preview to front/i,
    });
    const auditoriumBtn = screen.getByRole("button", {
      name: /Bring Virtual Auditorium preview to front/i,
    });

    expect(exhibitBtn.getAttribute("aria-pressed")).toBe("true");
    expect(auditoriumBtn.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(auditoriumBtn);

    expect(exhibitBtn.getAttribute("aria-pressed")).toBe("false");
    expect(auditoriumBtn.getAttribute("aria-pressed")).toBe("true");
  });
});

describe("TestimonialSection", () => {
  it("renders all 3 testimonials on About Us when showAll is true", () => {
    render(<TestimonialSection showAll />);

    expect(screen.getByText("Lisa Taylor-Stone")).toBeTruthy();
    expect(screen.getByText("Ian Bruce")).toBeTruthy();
    expect(screen.getByText("Jennifer Abraham")).toBeTruthy();
  });
});
