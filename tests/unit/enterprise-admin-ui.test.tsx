import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { TilluLogo } from "@/components/layout/TilluLogo";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("next-auth/react", () => ({
  signOut: vi.fn(),
}));

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ notifications: [], unreadCount: 0 }),
    })
  );
});

function renderShell(role: string, roleLabel: string) {
  return render(
    <ThemeProvider>
      <DashboardShell
        user={{
          name: "Test User",
          email: "test@tillu.co.uk",
          role,
          roleLabel,
        }}
      >
        <div>Shell Content</div>
      </DashboardShell>
    </ThemeProvider>
  );
}

describe("Enterprise DashboardShell 5-Role Navigation & Branding", () => {
  it("shows full governance & security modules only to SUPER_ADMIN", () => {
    renderShell("SUPER_ADMIN", "Super Admin");
    expect(screen.getByRole("link", { name: "Administrators" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Roles & Permissions" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Audit Logs" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Security Center" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "System Health" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Payments & Billing" })).toBeInTheDocument();
  });

  it("hides privileged Super Admin links from ADMIN", () => {
    renderShell("ADMIN", "Admin");
    expect(screen.getByRole("link", { name: "Users" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Payments & Billing" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Administrators" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Roles & Permissions" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Audit Logs" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Security Center" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "System Health" })).not.toBeInTheDocument();
  });

  it("scopes EVENT_ORGANIZER navigation strictly to event operations", () => {
    renderShell("EVENT_ORGANIZER", "Event Organizer");
    expect(screen.getByRole("link", { name: "Events" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sessions" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Speakers" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Users" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Payments & Billing" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Organizations" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Settings" })).not.toBeInTheDocument();
  });

  it("renders dedicated workspaces for EXHIBITOR and ATTENDEE", () => {
    const { unmount } = renderShell("EXHIBITOR", "Exhibitor");
    expect(screen.getByRole("link", { name: "Exhibitor Hub" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Administrators" })).not.toBeInTheDocument();
    unmount();

    renderShell("ATTENDEE", "Attendee");
    expect(screen.getByRole("link", { name: "My Events & Tickets" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Exhibitor Hub" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Users" })).not.toBeInTheDocument();
  });

  it("toggles sidebar collapse state and renders compact TilluLogo without wordmark", () => {
    renderShell("SUPER_ADMIN", "Super Admin");
    const collapseBtn = screen.getByRole("button", { name: "Collapse sidebar" });
    fireEvent.click(collapseBtn);
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();

    const { container } = render(<TilluLogo compact />);
    expect(container.querySelector("svg")).toBeInTheDocument();
    expect(container.textContent).toBe("");
  });
});
