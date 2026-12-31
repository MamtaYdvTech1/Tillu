import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PricingClient } from "@/components/pricing/PricingClient";
import { DEFAULT_PRICING_PLANS } from "@/config/site";

afterEach(() => {
  cleanup();
});

describe("PricingClient", () => {
  it("renders Hosted by Tillu plans by default with prices, features, and contact links", () => {
    render(<PricingClient plans={DEFAULT_PRICING_PLANS} />);

    expect(screen.getByRole("tab", { name: "Hosted by Tillu" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Self Managed" })).toBeTruthy();

    expect(screen.getByRole("heading", { name: "Standard" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Essential" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Enterprise" })).toBeTruthy();

    expect(screen.getByText("£99")).toBeTruthy();
    expect(screen.getByText("£199")).toBeTruthy();
    expect(screen.getByText("£299")).toBeTruthy();

    expect(screen.getAllByText("Per stand per month")).toHaveLength(3);
    expect(screen.getByText("Max 500 visitors")).toBeTruthy();
    expect(screen.getAllByText("Meeting Scheduler")).toHaveLength(2);
    expect(screen.getByText("1-1 Video Call with Exhibitor")).toBeTruthy();

    const contactLinks = screen.getAllByRole("link", { name: "Contact Us" });
    expect(contactLinks).toHaveLength(3);
    for (const link of contactLinks) {
      expect(link.getAttribute("href")).toBe("/contact");
    }
  });

  it("switches to Self Managed plans when Self Managed is clicked", () => {
    render(<PricingClient plans={DEFAULT_PRICING_PLANS} />);

    fireEvent.click(screen.getByRole("tab", { name: "Self Managed" }));

    expect(screen.getByText("£10,000")).toBeTruthy();
    expect(screen.getByText("£20,000")).toBeTruthy();
    expect(screen.getByText("£30,000")).toBeTruthy();
  });
});
