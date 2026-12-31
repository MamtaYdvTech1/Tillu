import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FeaturesShowcaseClient } from "@/components/features/FeaturesShowcaseClient";
import { OrbitalShowcaseWidget } from "@/components/features/OrbitalShowcaseWidget";

describe("OrbitalShowcaseWidget", () => {
  it("renders orbiting feature controls and updates the active spotlight label on focus/hover", () => {
    render(<OrbitalShowcaseWidget />);
    expect(screen.getByText("Interactive 3D Event Suite")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Live HD Broadcasts" }));
    expect(screen.getByText("Live HD Broadcasts")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dynamic Event Agenda" }));
    expect(screen.getByText("Dynamic Event Agenda")).toBeInTheDocument();
  });
});

describe("Tillu Features Page Interactive Showcase", () => {
  it("switches across all 7 feature tabs and renders each section mockup cleanly", () => {
    render(<FeaturesShowcaseClient />);

    expect(screen.getByRole("tab", { name: "3D Environment" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("heading", { name: "3D Environment" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next feature" }));
    expect(screen.getByRole("tab", { name: "Chat, Poll and Q&A" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("heading", { name: "Chat, Poll & Q&A" })).toBeInTheDocument();
    expect(screen.getByText("Question 1 ?")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Dynamic Agenda" }));
    expect(screen.getByRole("heading", { name: "Dynamic Agenda" })).toBeInTheDocument();
    expect(screen.getByText("Select Agency Type")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Networking Zone" }));
    expect(screen.getByRole("heading", { name: "Networking Zone" })).toBeInTheDocument();
    expect(screen.getByText(/hello, welcome to group/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Private Meetings Rooms" }));
    expect(screen.getByRole("heading", { name: "Private Meeting Rooms" })).toBeInTheDocument();
    expect(
      screen.getByAltText("Private Meeting Rooms interface preview")
    ).toHaveAttribute("src", "/images/feature-private-meeting-rooms.png");

    fireEvent.click(screen.getByRole("tab", { name: "Voice & Video Call" }));
    expect(screen.getByRole("heading", { name: "Voice & Video Call" })).toBeInTheDocument();
    expect(
      screen.getByAltText("Voice and Video Call interface preview")
    ).toHaveAttribute("src", "/images/feature-voice-video-call.png");

    fireEvent.click(screen.getByRole("tab", { name: "Easy Navigation" }));
    expect(screen.getByRole("heading", { name: "Easy Navigation" })).toBeInTheDocument();
    expect(screen.getByText("Registration form")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous feature" }));
    expect(screen.getByRole("heading", { name: "Voice & Video Call" })).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "Create a Virtual Event in just a few clicks!",
      })
    ).toBeInTheDocument();
    expect(
      screen.getByTitle("TILLU - VIRTUAL EXHIBITION & TRADE SHOW PLATFORM")
    ).toHaveAttribute(
      "src",
      "https://www.youtube.com/embed/-qXNG-DwYjI?controls=1&rel=0&playsinline=1&modestbranding=1"
    );
  });
});
