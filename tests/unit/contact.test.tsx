
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ContactPage from "@/app/(marketing)/contact/page";

afterEach(() => {
  cleanup();
});

describe("ContactPage", () => {
  it("renders hero showcase, Virtual/Hybrid cards, Contact Us form, office addresses, map, and testimonials", () => {
    render(<ContactPage />);

    expect(
      screen.getByRole("heading", { name: "Event Technology To Elevate Any Experience" })
    ).toBeTruthy();

    expect(screen.getByRole("heading", { name: /Virtual\s*Events/i })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Hybrid\s*Events/i })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Contact Us" })).toBeTruthy();

    expect(screen.getByPlaceholderText("Name")).toBeTruthy();
    expect(screen.getByPlaceholderText("Email")).toBeTruthy();
    expect(screen.getByPlaceholderText("Phone")).toBeTruthy();
    expect(screen.getByPlaceholderText("Subject")).toBeTruthy();
    expect(screen.getByPlaceholderText("Message")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Submit" })).toHaveLength(2);

    expect(screen.getByText("+44 (0) 23 8097 0305")).toBeTruthy();
    expect(screen.getByText("hello@tillu.co.uk")).toBeTruthy();
    expect(screen.getByTitle("Tillu UK Offices Location Map")).toBeTruthy();

    expect(screen.getByText("Lisa Taylor-Stone")).toBeTruthy();
    expect(screen.getByText("Ian Bruce")).toBeTruthy();
    expect(screen.getByText("Jennifer Abraham")).toBeTruthy();
  });
});
