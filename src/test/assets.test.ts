import { describe, expect, it } from "vitest";
import { defaultImages, normalizeBundledImageUrl } from "@/components/ichha/assets";

describe("normalizeBundledImageUrl", () => {
  it("maps locally hosted hashed assets to the current bundle URL", () => {
    const url = new URL("/assets/curtain-CR414ehQ.webp", window.location.origin).href;

    expect(normalizeBundledImageUrl(url)).toBe(defaultImages.curtain);
  });

  it("leaves external image URLs unchanged", () => {
    const url = "https://cdn.example.com/assets/curtain-CR414ehQ.webp";

    expect(normalizeBundledImageUrl(url)).toBe(url);
  });
});
