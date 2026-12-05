import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import type { ImageGallerySlide } from "@/content/ichha";

type ImageCarouselProps = {
  label: string;
  currentUrl: string;
  currentAlt?: string;
  defaultUrl?: string;
  gallerySlides: ImageGallerySlide[];
  intervalSeconds: number;
  className?: string;
  imageClassName?: string;
  controlsClassName?: string;
  allowFullScreenView?: boolean;
  maintainMaxSlideHeight?: boolean;
  renderSlide?: (slide: ImageGallerySlide) => ReactNode;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
};

function clampPanToViewport(
  image: HTMLImageElement | null,
  viewport: HTMLDivElement | null,
  x: number,
  y: number,
  zoom: number,
) {
  if (!image || !viewport || !image.clientWidth || !viewport.clientWidth) {
    return { x, y };
  }

  const scale = zoom / 100;
  const maxX = Math.max(
    0,
    (image.clientWidth * scale - viewport.clientWidth) / 2,
  );
  const maxY = Math.max(
    0,
    (image.clientHeight * scale - viewport.clientHeight) / 2,
  );
  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  };
}

export function ImageCarousel({
  label,
  currentUrl,
  currentAlt = "",
  defaultUrl = "",
  gallerySlides,
  intervalSeconds,
  className,
  imageClassName,
  controlsClassName,
  allowFullScreenView = true,
  maintainMaxSlideHeight = false,
  renderSlide,
  loading = "lazy",
  fetchPriority,
}: ImageCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageViewportRef = useRef<HTMLDivElement>(null);
  const viewerImageRef = useRef<HTMLImageElement>(null);
  const touchStartX = useRef<number | null>(null);
  const viewerTouchStart = useRef<{ x: number; y: number } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);
  const mousePanStart = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);
  const touchPanStart = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);
  const slides = [
    currentUrl || defaultUrl,
    ...gallerySlides.map((slide) => slide.url),
  ].filter((url) => url.trim().length > 0);
  const slideCount = slides.length;
  const currentIndex = slideCount > 0 ? activeIndex % slideCount : 0;
  const currentSlide = slides[currentIndex];
  const clampPan = (x: number, y: number, zoom: number) => {
    return clampPanToViewport(
      viewerImageRef.current,
      imageViewportRef.current,
      x,
      y,
      zoom,
    );
  };
  const updateZoom = (zoom: number) => {
    const boundedZoom = Math.min(300, Math.max(50, zoom));
    setZoomPercent(boundedZoom);
    setPanOffset((offset) => clampPan(offset.x, offset.y, boundedZoom));
  };
  const resetViewerZoom = () => {
    setZoomPercent(100);
    setPanOffset({ x: 0, y: 0 });
    setIsPanning(false);
    mousePanStart.current = null;
    touchPanStart.current = null;
    viewerTouchStart.current = null;
  };
  const openViewer = () => {
    resetViewerZoom();
    setViewerOpen(true);
  };
  const handleRenderSlideKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openViewer();
    }
  };

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () =>
      setIsDocumentVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (slideCount < 2 || !isInView || !isDocumentVisible || viewerOpen) return;
    const seconds =
      Number.isFinite(intervalSeconds) &&
      intervalSeconds >= 1 &&
      intervalSeconds <= 120
        ? intervalSeconds
        : 5;
    const timer = window.setTimeout(
      () => setActiveIndex((index) => (index + 1) % slideCount),
      seconds * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [
    activeIndex,
    intervalSeconds,
    isDocumentVisible,
    isInView,
    slideCount,
    viewerOpen,
  ]);

  useEffect(() => {
    if (!viewerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setViewerOpen(false);
      if (event.key === "ArrowRight" && slideCount > 1) {
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % slideCount);
        setZoomPercent(100);
        setPanOffset({ x: 0, y: 0 });
        setIsPanning(false);
      }
      if (event.key === "ArrowLeft" && slideCount > 1) {
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + slideCount) % slideCount);
        setZoomPercent(100);
        setPanOffset({ x: 0, y: 0 });
        setIsPanning(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slideCount, viewerOpen]);

  useEffect(() => {
    if (!viewerOpen) return;

    const root = document.documentElement;
    const body = document.body;
    const rootOverflow = root.style.overflow;
    const bodyOverflow = body.style.overflow;
    const bodyPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - root.clientWidth;

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      root.style.overflow = rootOverflow;
      body.style.overflow = bodyOverflow;
      body.style.paddingRight = bodyPaddingRight;
    };
  }, [viewerOpen]);

  useEffect(() => {
    if (!isPanning) return;

    const onMouseMove = (event: MouseEvent) => {
      const start = mousePanStart.current;
      if (!start) return;
      setPanOffset(
        clampPanToViewport(
          viewerImageRef.current,
          imageViewportRef.current,
          start.panX + event.clientX - start.x,
          start.panY + event.clientY - start.y,
          zoomPercent,
        ),
      );
    };
    const onMouseUp = () => {
      mousePanStart.current = null;
      setIsPanning(false);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [isPanning, zoomPercent]);

  const showSlide = (index: number) => {
    if (slideCount < 1) return;
    setActiveIndex((index + slideCount) % slideCount);
    resetViewerZoom();
  };

  const startMousePan = (event: React.MouseEvent<HTMLImageElement>) => {
    if (zoomPercent <= 100 || event.button !== 0) return;
    event.preventDefault();
    mousePanStart.current = {
      x: event.clientX,
      y: event.clientY,
      panX: panOffset.x,
      panY: panOffset.y,
    };
    setIsPanning(true);
  };

  const startTouchPan = (event: React.TouchEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (event.touches.length === 2) {
      const first = event.touches[0]!;
      const second = event.touches[1]!;
      const distance = Math.hypot(
        second.clientX - first.clientX,
        second.clientY - first.clientY,
      );
      touchPanStart.current = null;
      viewerTouchStart.current = null;
      if (distance > 0) pinchStart.current = { distance, zoom: zoomPercent };
      return;
    }
    if (event.touches.length === 1) {
      const touch = event.touches[0]!;
      if (zoomPercent > 100) {
        viewerTouchStart.current = null;
        touchPanStart.current = {
          x: touch.clientX,
          y: touch.clientY,
          panX: panOffset.x,
          panY: panOffset.y,
        };
      } else {
        touchPanStart.current = null;
        viewerTouchStart.current = { x: touch.clientX, y: touch.clientY };
      }
    }
  };

  const moveTouchPan = (event: React.TouchEvent<HTMLDivElement>) => {
    event.stopPropagation();
    const start = pinchStart.current;
    if (start && event.touches.length === 2) {
      const first = event.touches[0]!;
      const second = event.touches[1]!;
      const distance = Math.hypot(
        second.clientX - first.clientX,
        second.clientY - first.clientY,
      );
      const scaledZoom = (start.zoom * distance) / start.distance;
      const steppedZoom = Math.round(scaledZoom / 25) * 25;
      event.preventDefault();
      updateZoom(steppedZoom);
      return;
    }

    const pan = touchPanStart.current;
    const touch = event.touches[0];
    if (!pan || event.touches.length !== 1 || !touch || zoomPercent <= 100) {
      return;
    }
    event.preventDefault();
    setPanOffset(
      clampPan(
        pan.panX + touch.clientX - pan.x,
        pan.panY + touch.clientY - pan.y,
        zoomPercent,
      ),
    );
  };

  const endTouchPan = (event: React.TouchEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (event.touches.length < 2) pinchStart.current = null;
    if (event.touches.length === 1 && zoomPercent > 100) {
      const touch = event.touches[0]!;
      touchPanStart.current = {
        x: touch.clientX,
        y: touch.clientY,
        panX: panOffset.x,
        panY: panOffset.y,
      };
    } else {
      touchPanStart.current = null;
    }

    const swipeStart = viewerTouchStart.current;
    const changedTouch = event.changedTouches[0];
    viewerTouchStart.current = null;
    if (zoomPercent <= 100 && swipeStart && changedTouch && event.touches.length === 0) {
      const deltaX = changedTouch.clientX - swipeStart.x;
      const deltaY = changedTouch.clientY - swipeStart.y;
      if (Math.abs(deltaX) >= 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
        showSlide(currentIndex + (deltaX < 0 ? 1 : -1));
      }
    }
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const changedTouch = event.changedTouches[0];
    if (touchStartX.current === null || !changedTouch) {
      touchStartX.current = null;
      return;
    }
    const distance = changedTouch.clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) < 40) return;
    showSlide(activeIndex + (distance < 0 ? 1 : -1));
  };

  if (!currentSlide) return <div ref={containerRef} className={className} />;

  const maxHeightSlides = (
    <div className="grid w-full">
      {slides.map((url, index) => (
        <img
          key={`${url}-${index}`}
          src={url}
          alt={
            index === currentIndex
              ? index === 0
                ? currentAlt
                : `${label}, image ${index + 1}`
              : ""
          }
          aria-hidden={index !== currentIndex}
          loading={index === currentIndex ? loading : "lazy"}
          fetchPriority={index === currentIndex ? fetchPriority : "low"}
          className={cn(
            "col-start-1 row-start-1 h-auto w-full object-contain",
            imageClassName,
            index !== currentIndex && "invisible",
          )}
          draggable={false}
        />
      ))}
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={handleTouchEnd}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 48%, oklch(0 0 0 / 0.12) 72%, oklch(0 0 0 / 0.58) 100%)",
        }}
      />
      {maintainMaxSlideHeight ? (
        allowFullScreenView ? (
          <button
            type="button"
            onClick={openViewer}
            aria-label={`View ${label} image full size`}
            className="pointer-events-auto block w-full cursor-zoom-in border-0 bg-transparent p-0"
          >
            {maxHeightSlides}
          </button>
        ) : (
          maxHeightSlides
        )
      ) : renderSlide && allowFullScreenView ? (
        <div
          role="button"
          tabIndex={0}
          aria-label={`View ${label} image full size`}
          onClick={openViewer}
          onKeyDown={handleRenderSlideKeyDown}
          className="pointer-events-auto absolute inset-0 cursor-zoom-in"
        >
          {renderSlide({ url: currentSlide })}
        </div>
      ) : renderSlide ? (
        renderSlide({ url: currentSlide })
      ) : allowFullScreenView ? (
        <button
          type="button"
          onClick={openViewer}
          aria-label={`View ${label} image full size`}
          className="pointer-events-auto block size-full cursor-zoom-in border-0 bg-transparent p-0"
        >
          <img
            src={currentSlide}
            alt={
              currentIndex === 0
                ? currentAlt
                : `${label}, image ${currentIndex + 1}`
            }
            loading={loading}
            fetchPriority={fetchPriority}
            className={cn(imageClassName)}
            draggable={false}
          />
        </button>
      ) : (
        <img
          src={currentSlide}
          alt={
            currentIndex === 0
              ? currentAlt
              : `${label}, image ${currentIndex + 1}`
          }
          loading={loading}
          fetchPriority={fetchPriority}
          className={cn(imageClassName)}
          draggable={false}
        />
      )}

      {slideCount > 1 && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center",
            controlsClassName,
          )}
        >
          <div
            className="pointer-events-auto flex items-center justify-center gap-2"
            role="group"
            aria-label={`${label} slides`}
          >
            {slides.map((slide, index) => (
              <button
                key={`${slide}-${index}`}
                type="button"
                onClick={() => showSlide(index)}
                aria-label={`Show image ${index + 1} of ${slideCount}`}
                aria-current={index === currentIndex}
                className={cn(
                  "h-[2px] w-5 border border-brass/40 transition-all sm:w-6",
                  index === currentIndex
                    ? "border-brass-light bg-brass-light shadow-[0_0_8px_oklch(0.78_0.12_70/.65)]"
                    : "bg-night/70 hover:border-brass-light/80 hover:bg-brass/40",
                )}
              />
            ))}
          </div>
        </div>
      )}

      {allowFullScreenView &&
        viewerOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${label} image viewer`}
            className="pointer-events-auto fixed inset-0 z-[140] flex items-center justify-center overflow-hidden overscroll-contain bg-night/55 p-4 backdrop-blur-xl sm:p-8"
            onClick={() => setViewerOpen(false)}
          >
            <div
              className="relative flex size-full flex-col items-center justify-center"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="absolute top-0 left-0 z-10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateZoom(zoomPercent - 25)}
                  disabled={zoomPercent <= 50}
                  aria-label="Zoom out"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-brass/40 bg-night/75 text-lg text-ivory transition-colors hover:border-brass disabled:opacity-40"
                >
                  −
                </button>
                <span
                  role="status"
                  aria-live="polite"
                  className="min-w-12 text-center font-display text-xs tracking-[0.08em] text-ivory/80"
                >
                  {zoomPercent}%
                </span>
                <button
                  type="button"
                  onClick={() => updateZoom(zoomPercent + 25)}
                  disabled={zoomPercent >= 300}
                  aria-label="Zoom in"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-brass/40 bg-night/75 text-lg text-ivory transition-colors hover:border-brass disabled:opacity-40"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setZoomPercent(100)}
                  className="min-h-10 rounded-full border border-brass/40 bg-night/75 px-3 font-display text-[0.62rem] tracking-[0.14em] text-ivory/80 transition-colors hover:border-brass hover:text-ivory"
                >
                  RESET
                </button>
              </div>
              <button
                type="button"
                onClick={() => setViewerOpen(false)}
                aria-label="Close image viewer"
                className="absolute top-0 right-0 inline-flex size-10 items-center justify-center rounded-full border border-brass/40 bg-night/75 text-xl text-ivory transition-colors hover:border-brass"
              >
                ×
              </button>
              <div className="flex min-h-0 w-full flex-1 items-center justify-center gap-2 pt-12 pb-10 sm:gap-5">
                {slideCount > 1 && (
                  <button
                    type="button"
                    onClick={() => showSlide(currentIndex - 1)}
                    aria-label="Previous image"
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-brass/40 bg-night/75 text-lg text-ivory transition-colors hover:border-brass sm:size-12"
                  >
                    ‹
                  </button>
                )}
                <div
                  ref={imageViewportRef}
                  className="relative flex h-full min-h-0 min-w-0 flex-1 touch-none items-center justify-center overflow-hidden"
                  onTouchStart={startTouchPan}
                  onTouchMove={moveTouchPan}
                  onTouchEnd={endTouchPan}
                  onTouchCancel={() => {
                    pinchStart.current = null;
                    touchPanStart.current = null;
                    viewerTouchStart.current = null;
                  }}
                >
                  <img
                    ref={viewerImageRef}
                    src={currentSlide}
                    alt={
                      currentIndex === 0
                        ? currentAlt || label
                        : `${label}, image ${currentIndex + 1}`
                    }
                    className={cn(
                      "h-auto w-auto max-h-[76svh] max-w-[70vw] touch-none object-contain select-none",
                      isPanning
                        ? "cursor-grabbing"
                        : zoomPercent > 100
                          ? "cursor-grab"
                          : "cursor-zoom-in",
                      !isPanning && "transition-transform duration-200",
                    )}
                    style={{
                      transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomPercent / 100})`,
                    }}
                    draggable={false}
                    onDoubleClick={(event) => {
                      event.preventDefault();
                      if (zoomPercent > 100) {
                        resetViewerZoom();
                      } else {
                        updateZoom(200);
                      }
                    }}
                    onDragStart={(event) => event.preventDefault()}
                    onWheel={(event) => {
                      event.preventDefault();
                      const direction = event.deltaY < 0 ? 1 : -1;
                      updateZoom(zoomPercent + direction * 25);
                    }}
                    onMouseDown={startMousePan}
                  />
                </div>
                {slideCount > 1 && (
                  <button
                    type="button"
                    onClick={() => showSlide(currentIndex + 1)}
                    aria-label="Next image"
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-brass/40 bg-night/75 text-lg text-ivory transition-colors hover:border-brass sm:size-12"
                  >
                    ›
                  </button>
                )}
              </div>
              <p
                aria-live="polite"
                className="absolute bottom-0 font-display text-[0.65rem] font-semibold tracking-[0.16em] text-ivory/75 sm:text-xs"
              >
                {label} · {currentIndex + 1} / {slideCount}
              </p>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
