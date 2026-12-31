import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { FeaturesCarouselSection } from "@/components/homepage/FeaturesCarouselSection";
import { VenuePreviewSection } from "@/components/homepage/VenuePreviewSection";
import { NewsletterSection } from "@/components/homepage/NewsletterSection";
import { IndustrySolutionsSection } from "@/components/homepage/IndustrySolutionsSection";
import { TestimonialSection } from "@/components/homepage/TestimonialSection";

describe("Tillu Homepage Interactive Sections", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the 4 feature slides without removed items and auto-slides horizontally", () => {
    vi.useFakeTimers();
    render(<FeaturesCarouselSection />);

    const track = screen.getByTestId("feature-slider-track");
    expect(track.style.transform).toMatch(/translateX\(-133\.3/);
    expect(screen.getByRole("heading", { name: "Virtual Environment" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Networking & Matchmaking" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Event Sponsorships" })).toBeInTheDocument();
    expect(screen.queryByText("Event Management")).not.toBeInTheDocument();
    expect(screen.queryByText("Mobile Event App")).not.toBeInTheDocument();

    const nextBtn = screen.getByRole("button", { name: "Next feature slide" });
    fireEvent.click(nextBtn);
    expect(track.style.transform).toMatch(/translateX\(-166\.6/);
    expect(screen.getByRole("heading", { name: "Webinar" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Go to slide 4: Webinar" }));
    expect(track.style.transform).toMatch(/translateX\(-233\.3/);
    expect(screen.getByRole("button", { name: "Go to slide 4: Webinar" })).toHaveAttribute(
      "aria-current",
      "true"
    );

    // Auto-slides continuously every 2500ms
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(track.style.transform).toMatch(/translateX\(-266\.6/);
    expect(
      screen.getByRole("button", { name: "Go to slide 1: Virtual Environment" })
    ).toHaveAttribute("aria-current", "true");

    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(
      screen.getByRole("button", { name: "Go to slide 2: Networking & Matchmaking" })
    ).toHaveAttribute("aria-current", "true");
  });

  it("switches all 5 virtual venue preview tabs cleanly with proper images", () => {
    render(<VenuePreviewSection />);

    const lobbyTab = screen.getByRole("tab", { name: "Lobby" });
    const exhibitTab = screen.getByRole("tab", { name: "Exhibit Hall" });
    const auditoriumTab = screen.getByRole("tab", { name: "Auditorium" });
    const singleStandTab = screen.getByRole("tab", { name: "Single Stand" });
    const networkingTab = screen.getByRole("tab", { name: "Networking" });

    expect(lobbyTab).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByText("Interactive Welcome Lobby")).not.toBeInTheDocument();
    expect(
      screen.getByAltText("Interactive Welcome Lobby preview inside Tillu virtual venue")
    ).toHaveAttribute("src", "/images/venue-lobby-preview.png");

    fireEvent.click(exhibitTab);
    expect(exhibitTab).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByAltText("Expansive Exhibit Hall preview inside Tillu virtual venue")
    ).toHaveAttribute("src", "/images/venue-exhibit-preview.png");

    fireEvent.click(singleStandTab);
    expect(singleStandTab).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByAltText("Interactive Single Stand preview inside Tillu virtual venue")
    ).toHaveAttribute("src", "/images/venue-stand-preview.png");

    fireEvent.click(auditoriumTab);
    expect(auditoriumTab).toHaveAttribute("aria-selected", "true");
    expect(lobbyTab).toHaveAttribute("aria-selected", "false");
    expect(
      screen.getByAltText("Broadcast Auditorium preview inside Tillu virtual venue")
    ).toHaveAttribute("src", "/images/venue-auditorium-preview.png");

    fireEvent.click(networkingTab);
    expect(networkingTab).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByAltText("Networking & Matchmaking Lounge preview inside Tillu virtual venue")
    ).toHaveAttribute("src", "/images/venue-networking-preview.png");
  });

  it("switches industry categories and displays matching solution cards for each tab", () => {
    render(<IndustrySolutionsSection />);
    expect(screen.getByText("Virtual Trade Show Platform")).toBeInTheDocument();
    expect(screen.getByText("Virtual Auto Show Platform")).toBeInTheDocument();

    const eduBtn = screen.getByRole("tab", { name: /Education/i });
    fireEvent.click(eduBtn);
    expect(eduBtn).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Virtual University Job Platform")).toBeInTheDocument();
    expect(screen.getByText("Virtual Open Day Platform")).toBeInTheDocument();
    expect(screen.queryByText("Virtual Trade Show Platform")).not.toBeInTheDocument();

    const hrBtn = screen.getByRole("tab", { name: /Recruitment & HR/i });
    fireEvent.click(hrBtn);
    expect(screen.getByText("Virtual Career Platform")).toBeInTheDocument();
    expect(screen.getByText("Virtual Diversity Hiring Fair Platform")).toBeInTheDocument();

    const internalBtn = screen.getByRole("tab", { name: /Internal Events/i });
    fireEvent.click(internalBtn);
    expect(screen.getByText("Virtual Onboarding Fair")).toBeInTheDocument();
    expect(screen.getByText("Virtual Benefits Fair Platform")).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /Explore All Solution/i })
    ).toHaveAttribute("href", "/solutions");
  });

  it("renders the single testimonial cleanly without extra carousel controls", () => {
    render(<TestimonialSection />);
    expect(screen.getByText("Lisa Taylor-Stone")).toBeInTheDocument();
    expect(
      screen.getByText("Development Cooperation and Resource Mobilization")
    ).toBeInTheDocument();
    expect(screen.getByAltText("Lisa Taylor-Stone")).toHaveAttribute(
      "src",
      "/images/testimonial-lisa.png"
    );
    expect(
      screen.queryByRole("button", { name: "Previous testimonial" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Next testimonial" })
    ).not.toBeInTheDocument();
  });

  it("submits newsletter subscription to backend endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        alreadySubscribed: false,
        emailSent: false,
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<NewsletterSection />);
    const input = screen.getByPlaceholderText("Enter your email id");
    fireEvent.change(input, { target: { value: "organizer@test.co.uk" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/newsletter",
        expect.objectContaining({ method: "POST" })
      );
      expect(
        screen.getByText(/Subscribed! Your email is saved in our mailing list./i)
      ).toBeInTheDocument();
    });

    vi.unstubAllGlobals();
  });
});
