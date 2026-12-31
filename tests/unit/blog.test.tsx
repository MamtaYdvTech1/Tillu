import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BlogPage from "@/app/(marketing)/blog/page";
import BlogPostPage from "@/app/(marketing)/blog/[slug]/page";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    blogPost: {
      findMany: vi.fn().mockRejectedValue(new Error("unit-test offline fixture")),
      findFirst: vi.fn().mockRejectedValue(new Error("unit-test offline fixture")),
    },
  },
}));

afterEach(() => {
  cleanup();
});

describe("Blog pages", () => {
  it("renders Blogs banner and the 3 framed blog post cards linking to detail pages", async () => {
    const view = await BlogPage();
    render(view);

    expect(screen.getByRole("heading", { name: "Blogs" })).toBeTruthy();

    const titles = [
      "10 Tips for Hosting Successful Online Events That Drive Engagement",
      "Why Businesses in London Are Embracing Virtual Exhibitions",
      "The Future of Trade Shows: Hybrid Events and Their Benefits",
    ];

    for (const title of titles) {
      expect(screen.getByRole("heading", { name: title })).toBeTruthy();
    }

    const links = screen.getAllByRole("link", {
      name: "10 Tips for Hosting Successful Online Events That Drive Engagement",
    });
    expect(links[0].getAttribute("href")).toBe(
      "/blog/10-tips-for-hosting-successful-online-events-that-drive-engagement"
    );
  });

  it("renders blog detail page with Recent Blogs sidebar and structured content", async () => {
    const view = await BlogPostPage({
      params: Promise.resolve({
        slug: "why-businesses-in-london-are-embracing-virtual-exhibitions",
      }),
    });
    render(view);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Why Businesses in London Are Embracing Virtual Exhibitions",
      })
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Recent Blogs" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "The Rise of Virtual Exhibitions in London" })
    ).toBeTruthy();
  });
});
