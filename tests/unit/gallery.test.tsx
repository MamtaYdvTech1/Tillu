import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import GalleryPage from "@/app/(marketing)/gallery/page";

afterEach(() => {
  cleanup();
});

describe("GalleryPage", () => {
  it("renders Elevate Audience Engagement tabs, all 8 mosaic images, 3 testimonials, CTA, and newsletter", () => {
    render(<GalleryPage />);

    expect(
      screen.getByRole("heading", { name: "Elevate Audience Engagement" })
    ).toBeTruthy();

    expect(screen.getByRole("tab", { name: "Lobby" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Exhibit Hall" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Auditorium" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Mobile App" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Networking" })).toBeTruthy();

    // Switch tab inside top showcase
    fireEvent.click(screen.getByRole("tab", { name: "Auditorium" }));
    const imgsAfterSwitch = screen.getAllByRole("img");
    expect(
      imgsAfterSwitch.some(
        (img) => img.getAttribute("src") === "/images/gallery/auditorium-tillu.png"
      )
    ).toBe(true);

    // Check mosaic images
    const srcs = imgsAfterSwitch.map((img) => img.getAttribute("src"));
    expect(srcs).toContain("/images/gallery/lobby-welcome.png");
    expect(srcs).toContain("/images/gallery/booth-findusonweb.png");
    expect(srcs).toContain("/images/gallery/lobby-reboot.jpg");
    expect(srcs).toContain("/images/gallery/lobby-grand-ballroom.png");
    expect(srcs).toContain("/images/gallery/lobby-future.jpg");
    expect(srcs).toContain("/images/gallery/sponsor-room-digital-day.jpg");
    expect(srcs).toContain("/images/gallery/auditorium-digital-day.jpg");

    // 3 Testimonials + CTA + Newsletter
    expect(screen.getByText("Lisa Taylor-Stone")).toBeTruthy();
    expect(screen.getByText("Ian Bruce")).toBeTruthy();
    expect(screen.getByText("Jennifer Abraham")).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Host Game-Changing Events" })
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Subscribe To The Tillu Newsletter" })
    ).toBeTruthy();
  });
});
