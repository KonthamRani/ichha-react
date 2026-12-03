import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ImageCarousel } from "@/components/ichha/ImageCarousel";

class MockIntersectionObserver implements IntersectionObserver {
  static latest: MockIntersectionObserver;
  readonly root = null;
  readonly rootMargin = "0px";
  readonly thresholds: number[] = [];
  private target: Element | null = null;
  private readonly callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.latest = this;
  }

  observe(target: Element) {
    this.target = target;
  }

  unobserve() {}

  disconnect() {}

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  setVisible(isVisible: boolean) {
    if (!this.target) throw new Error("No carousel was observed.");
    this.callback(
      [
        {
          target: this.target,
          isIntersecting: isVisible,
        } as IntersectionObserverEntry,
      ],
      this,
    );
  }
}

describe("ImageCarousel", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("only advances while the carousel is visible", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    render(
      <ImageCarousel
        label="Gallery"
        currentUrl="https://example.com/first.jpg"
        currentAlt="First image"
        gallerySlides={[{ url: "https://example.com/second.jpg" }]}
        intervalSeconds={5}
      />,
    );

    const image = screen.getByRole("img", { name: "First image" });
    expect(screen.queryByText("TAP TO VIEW")).not.toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(image).toHaveAttribute("src", "https://example.com/first.jpg");

    await act(async () => {
      MockIntersectionObserver.latest!.setVisible(true);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(
      screen.getByRole("img", { name: "Gallery, image 2" }),
    ).toHaveAttribute("src", "https://example.com/second.jpg");

    await act(async () => {
      MockIntersectionObserver.latest!.setVisible(false);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10000);
    });
    expect(
      screen.getByRole("img", { name: "Gallery, image 2" }),
    ).toHaveAttribute("src", "https://example.com/second.jpg");
  });

  it("does not show a view prompt or carousel controls for a single image", () => {
    render(
      <ImageCarousel
        label="Single image"
        currentUrl="https://example.com/only.jpg"
        gallerySlides={[]}
        intervalSeconds={5}
      />,
    );

    expect(screen.queryByText("TAP TO VIEW")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("group", { name: "Single image slides" }),
    ).not.toBeInTheDocument();
  });

  it("preserves full images and sizes the frame for the tallest slide", () => {
    const { container } = render(
      <ImageCarousel
        label="Character still"
        currentUrl="https://example.com/portrait.jpg"
        currentAlt="Character portrait"
        gallerySlides={[{ url: "https://example.com/landscape.jpg" }]}
        intervalSeconds={5}
        maintainMaxSlideHeight
        className="w-full"
        imageClassName="w-full object-contain"
      />,
    );

    const slides = container.querySelectorAll("img");
    expect(slides).toHaveLength(2);
    expect(slides[0]).toHaveClass("object-contain");
    expect(slides[1]).toHaveClass("object-contain", "invisible");
    expect(slides[1]).toHaveAttribute("src", "https://example.com/landscape.jpg");
  });

  it("opens the uncropped image in the viewer from the image", () => {
    const rootOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;

    render(
      <ImageCarousel
        label="Gallery"
        currentUrl="https://example.com/first.jpg"
        currentAlt="First image"
        gallerySlides={[]}
        intervalSeconds={5}
      />,
    );

    fireEvent.click(screen.getByRole("img", { name: "First image" }));
    let dialog = screen.getByRole("dialog", { name: "Gallery image viewer" });
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.body.style.overflow).toBe("hidden");
    expect(
      within(dialog).getByRole("img", { name: "First image" }),
    ).toHaveAttribute("src", "https://example.com/first.jpg");

    fireEvent.click(screen.getByRole("button", { name: "Close image viewer" }));
    expect(document.documentElement.style.overflow).toBe(rootOverflow);
    expect(document.body.style.overflow).toBe(bodyOverflow);
    fireEvent.click(screen.getByRole("img", { name: "First image" }));
    dialog = screen.getByRole("dialog", { name: "Gallery image viewer" });
    expect(
      within(dialog).getByRole("img", { name: "First image" }),
    ).toBeInTheDocument();
  });

  it("keeps background images out of the full-screen viewer when disabled", () => {
    render(
      <ImageCarousel
        label="Stage background"
        currentUrl="https://example.com/stage.jpg"
        gallerySlides={[]}
        intervalSeconds={5}
        allowFullScreenView={false}
      />,
    );

    fireEvent.click(screen.getByAltText(""));
    expect(
      screen.queryByRole("button", { name: /view stage background/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("dialog", { name: "Stage background image viewer" }),
    ).not.toBeInTheDocument();
  });

  it("supports horizontal swipes between images in the full-screen viewer", () => {
    render(
      <ImageCarousel
        label="Gallery"
        currentUrl="https://example.com/first.jpg"
        currentAlt="First image"
        gallerySlides={[{ url: "https://example.com/second.jpg" }]}
        intervalSeconds={5}
      />,
    );

    fireEvent.click(screen.getByRole("img", { name: "First image" }));
    const dialog = screen.getByRole("dialog", { name: "Gallery image viewer" });
    const firstImage = within(dialog).getByRole("img", { name: "First image" });
    fireEvent.touchStart(firstImage, {
      touches: [{ identifier: 1, clientX: 240, clientY: 100 }],
    });
    fireEvent.touchEnd(firstImage, {
      touches: [],
      changedTouches: [{ identifier: 1, clientX: 100, clientY: 105 }],
    });

    const secondImage = within(dialog).getByRole("img", { name: "Gallery, image 2" });
    expect(secondImage).toHaveAttribute("src", "https://example.com/second.jpg");
    fireEvent.touchStart(secondImage, {
      touches: [{ identifier: 1, clientX: 100, clientY: 100 }],
    });
    fireEvent.touchEnd(secondImage, {
      touches: [],
      changedTouches: [{ identifier: 1, clientX: 240, clientY: 105 }],
    });

    expect(within(dialog).getByRole("img", { name: "First image" })).toHaveAttribute(
      "src",
      "https://example.com/first.jpg",
    );
  });

  it("supports zoom and slide navigation inside the viewer", () => {
    render(
      <ImageCarousel
        label="Gallery"
        currentUrl="https://example.com/first.jpg"
        currentAlt="First image"
        gallerySlides={[{ url: "https://example.com/second.jpg" }]}
        intervalSeconds={5}
      />,
    );

    fireEvent.click(screen.getByRole("img", { name: "First image" }));
    const dialog = screen.getByRole("dialog", { name: "Gallery image viewer" });
    expect(within(dialog).getByRole("status")).toHaveTextContent("100%");

    fireEvent.click(within(dialog).getByRole("button", { name: "Zoom in" }));
    expect(within(dialog).getByRole("status")).toHaveTextContent("125%");
    let viewerImage = within(dialog).getByRole("img", { name: "First image" });
    expect(viewerImage).toHaveStyle({
      transform: "translate(0px, 0px) scale(1.25)",
    });
    expect(viewerImage).toHaveClass("cursor-grab");

    fireEvent.wheel(within(dialog).getByRole("img", { name: "First image" }), {
      deltaY: -100,
      ctrlKey: true,
    });
    expect(within(dialog).getByRole("status")).toHaveTextContent("150%");
    fireEvent.wheel(within(dialog).getByRole("img", { name: "First image" }), {
      deltaY: 100,
    });
    expect(within(dialog).getByRole("status")).toHaveTextContent("125%");

    viewerImage = within(dialog).getByRole("img", {
      name: "First image",
    });
    fireEvent.touchStart(viewerImage, {
      touches: [
        { identifier: 1, clientX: 100, clientY: 100 },
        { identifier: 2, clientX: 200, clientY: 100 },
      ],
    });
    fireEvent.touchMove(viewerImage, {
      touches: [
        { identifier: 1, clientX: 90, clientY: 100 },
        { identifier: 2, clientX: 210, clientY: 100 },
      ],
    });
    expect(within(dialog).getByRole("status")).toHaveTextContent("150%");
    fireEvent.touchEnd(viewerImage, { touches: [] });

    const imageViewport = viewerImage.parentElement!;
    Object.defineProperties(viewerImage, {
      clientWidth: { configurable: true, value: 200 },
      clientHeight: { configurable: true, value: 300 },
    });
    Object.defineProperties(imageViewport, {
      clientWidth: { configurable: true, value: 100 },
      clientHeight: { configurable: true, value: 100 },
    });
    fireEvent.mouseDown(viewerImage, {
      button: 0,
      clientX: 100,
      clientY: 100,
    });
    fireEvent.mouseMove(window, {
      clientX: 140,
      clientY: 130,
    });
    expect(viewerImage).toHaveStyle({
      transform: "translate(40px, 30px) scale(1.5)",
    });
    fireEvent.mouseUp(window);

    fireEvent.touchStart(viewerImage, {
      touches: [{ identifier: 1, clientX: 100, clientY: 100 }],
    });
    fireEvent.touchMove(viewerImage, {
      touches: [{ identifier: 1, clientX: 130, clientY: 120 }],
    });
    expect(viewerImage).toHaveStyle({
      transform: "translate(70px, 50px) scale(1.5)",
    });
    fireEvent.touchEnd(viewerImage, { touches: [] });

    fireEvent.click(within(dialog).getByRole("button", { name: "Next image" }));
    expect(
      within(dialog).getByRole("img", { name: "Gallery, image 2" }),
    ).toHaveAttribute("src", "https://example.com/second.jpg");
    expect(within(dialog).getByRole("status")).toHaveTextContent("100%");
    viewerImage = within(dialog).getByRole("img", { name: "Gallery, image 2" });
    expect(viewerImage).toHaveClass("cursor-zoom-in");
    expect(within(dialog).getByText("Gallery · 2 / 2")).toBeInTheDocument();

    fireEvent.click(
      within(dialog).getByRole("button", { name: "Previous image" }),
    );
    expect(
      within(dialog).getByRole("img", { name: "First image" }),
    ).toHaveAttribute("src", "https://example.com/first.jpg");
  });

  it("toggles zoom on image double-click", () => {
    render(
      <ImageCarousel
        label="Gallery"
        currentUrl="https://example.com/first.jpg"
        currentAlt="First image"
        gallerySlides={[]}
        intervalSeconds={5}
      />,
    );

    fireEvent.click(screen.getByRole("img", { name: "First image" }));
    const dialog = screen.getByRole("dialog", { name: "Gallery image viewer" });
    const image = within(dialog).getByRole("img", { name: "First image" });

    fireEvent.doubleClick(image);
    expect(within(dialog).getByRole("status")).toHaveTextContent("200%");
    expect(image).toHaveStyle({
      transform: "translate(0px, 0px) scale(2)",
    });

    fireEvent.doubleClick(image);
    expect(within(dialog).getByRole("status")).toHaveTextContent("100%");
    expect(image).toHaveClass("cursor-zoom-in");
  });
});
