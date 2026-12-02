import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { ImageGallerySlide } from "@/content/ichha";
import { useAdmin } from "./AdminContext";
import { Emblem } from "./Emblem";
import { Corners } from "./Ornament";

export function AdminUI() {
  return (
    <>
      <PinModal />
      <FieldEditorModal />
      <SaveFeedbackToast />
    </>
  );
}

function PinModal() {
  const { pinModalOpen, pinError, closePinModal, unlockAdmin } = useAdmin();
  const [pin, setPin] = useState("");

  useEffect(() => {
    if (pinModalOpen) {
      setPin("");
    }
  }, [pinModalOpen]);

  useEffect(() => {
    if (!pinModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePinModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pinModalOpen, closePinModal]);

  if (!pinModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    unlockAdmin(pin);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin PIN verification"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-night/85 px-4 backdrop-blur-sm"
      onClick={closePinModal}
    >
      <div
        className="wood relative w-full max-w-sm border border-brass/60 p-6 text-center shadow-[0_30px_90px_oklch(0_0_0/.95)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <Corners />
        <Emblem className="mx-auto size-14" />
        <p className="eyebrow mt-4">Restricted access</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-[0.12em] brass-text">
          ADMIN MODE
        </h2>
        <p className="mt-2 text-sm text-ivory/75">
          Enter the administrator PIN to unlock live text &amp; image URL editing.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter PIN"
            aria-label="Admin PIN"
            className="w-full border border-brass/50 bg-night/90 px-4 py-3 text-center font-display text-base tracking-[0.35em] text-ivory placeholder:tracking-[0.15em] placeholder:text-ivory/40 focus:border-brass-light focus:outline-none"
          />

          {pinError && (
            <p role="alert" className="text-sm font-medium text-velvet-light">
              {pinError}
            </p>
          )}

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button type="button" onClick={closePinModal} className="ghost-button flex-1 min-h-11 py-2.5 text-xs">
              CANCEL
            </button>
            <button type="submit" className="brass-button flex-1 min-h-11 py-2.5 text-xs">
              UNLOCK
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FieldEditorModal() {
  const {
    editorRequest,
    closeEditor,
    applyFieldUpdate,
    applyImageUpdate,
    isSaving,
  } = useAdmin();
  const [textVal, setTextVal] = useState("");
  const [urlVal, setUrlVal] = useState("");
  const [gallerySlides, setGallerySlides] = useState<ImageGallerySlide[]>([]);
  const [slideIntervalSeconds, setSlideIntervalSeconds] = useState(5);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (!editorRequest) return;
    if (editorRequest.kind === "text") {
      setTextVal(editorRequest.value);
    } else {
      setUrlVal(editorRequest.currentUrl);
      setGallerySlides(editorRequest.gallerySlides.map((slide) => ({ ...slide })));
      setSlideIntervalSeconds(editorRequest.slideIntervalSeconds);
      setPreviewError(false);
    }
  }, [editorRequest]);

  useEffect(() => {
    if (!editorRequest) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) closeEditor();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editorRequest, isSaving, closeEditor]);

  const moveSlide = (index: number, direction: -1 | 1) => {
    setGallerySlides((slides) => {
      const targetIndex = index + direction;
      const slide = slides[index];
      if (!slide || targetIndex < 0 || targetIndex >= slides.length) return slides;

      const reordered = [...slides];
      reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, slide);
      return reordered;
    });
  };

  if (!editorRequest) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let saved: boolean;
    if (editorRequest.kind === "text") {
      saved = await applyFieldUpdate(editorRequest.path, textVal);
    } else {
      saved = await applyImageUpdate(
        editorRequest.urlPath,
        urlVal.trim(),
        gallerySlides
          .map((slide) => ({ url: slide.url.trim() }))
          .filter((slide) => slide.url.length > 0),
        slideIntervalSeconds,
      );
    }
    if (saved) closeEditor();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${editorRequest.label}`}
      className="fixed inset-0 z-[120] flex items-end justify-center bg-night/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={isSaving ? undefined : closeEditor}
    >
      <div
        className="wood relative max-h-[90svh] w-full overflow-y-auto border-t border-brass/60 p-5 shadow-[0_-20px_80px_oklch(0_0_0/.95)] sm:max-w-lg sm:border sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-brass/25 pb-3">
          <div>
            <p className="eyebrow text-[0.65rem]">Edit Content</p>
            <h3 className="mt-1 font-display text-lg font-semibold tracking-[0.08em] text-ivory">
              {editorRequest.label}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeEditor}
            disabled={isSaving}
            aria-label="Close editor"
            className="min-h-9 min-w-9 border border-brass/30 px-2.5 py-1 font-display text-xs text-brass-light hover:border-brass hover:text-ivory"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          {editorRequest.kind === "text" ? (
            <div>
              <label className="block font-display text-[0.68rem] tracking-[0.2em] text-brass-light uppercase">
                Text Value
              </label>
              {editorRequest.multiline ? (
                <textarea
                  autoFocus
                  rows={6}
                  value={textVal}
                  onChange={(e) => setTextVal(e.target.value)}
                  className="mt-2 w-full border border-brass/50 bg-night/90 p-3 text-base leading-relaxed text-ivory focus:border-brass-light focus:outline-none"
                />
              ) : (
                <input
                  type="text"
                  autoFocus
                  value={textVal}
                  onChange={(e) => setTextVal(e.target.value)}
                  className="mt-2 w-full border border-brass/50 bg-night/90 px-3 py-2.5 text-base text-ivory focus:border-brass-light focus:outline-none"
                />
              )}
            </div>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="block font-display text-[0.68rem] tracking-[0.2em] text-brass-light uppercase">
                    Image URL (as text)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setUrlVal(editorRequest.defaultUrl);
                      setPreviewError(false);
                    }}
                    className="font-display text-[0.62rem] tracking-[0.16em] text-brass hover:text-brass-light uppercase"
                  >
                    Reset Default
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <ImageThumbnail
                    src={urlVal.trim()}
                    label={editorRequest.label}
                    number={1}
                    onError={() => setPreviewError(true)}
                  />
                  <input
                    type="text"
                    autoFocus
                    value={urlVal}
                    onChange={(e) => {
                      setUrlVal(e.target.value);
                      setPreviewError(false);
                    }}
                    placeholder="https://example.com/image.jpg"
                    className="min-w-0 flex-1 border border-brass/50 bg-night/90 px-3 py-2.5 text-base text-ivory placeholder:text-ivory/35 focus:border-brass-light focus:outline-none"
                  />
                </div>
              </div>

              {previewError && urlVal.trim() && (
                <p className="text-xs text-ivory/60">
                  Preview unavailable — verify the image URL is publicly accessible.
                </p>
              )}

              <div className="space-y-3 border-t border-brass/25 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-[0.68rem] tracking-[0.16em] text-brass-light uppercase">
                      Additional Slides
                    </p>
                    <p className="mt-1 text-xs text-ivory/55">
                      Add image URLs to turn this image into a slideshow.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGallerySlides((slides) => [...slides, { url: "" }])}
                    className="shrink-0 border border-brass/50 px-3 py-2 font-display text-[0.62rem] tracking-[0.12em] text-brass-light hover:border-brass-light"
                  >
                    + ADD IMAGE
                  </button>
                </div>

                {gallerySlides.map((slide, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 border border-brass/20 bg-night/35 p-2"
                  >
                    <ImageThumbnail
                      src={slide.url.trim()}
                      label={`Slide ${index + 2}`}
                      number={index + 2}
                    />
                    <input
                      type="url"
                      value={slide.url}
                      onChange={(event) =>
                        setGallerySlides((slides) =>
                          slides.map((item, slideIndex) =>
                            slideIndex === index
                              ? { ...item, url: event.target.value }
                              : item,
                          ),
                        )
                      }
                      placeholder="https://example.com/image.jpg"
                      aria-label={`Slide ${index + 2} image URL`}
                      className="min-w-0 flex-1 border border-brass/40 bg-night/90 px-2.5 py-2 text-sm text-ivory placeholder:text-ivory/35 focus:border-brass-light focus:outline-none sm:px-3"
                    />
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move slide ${index + 2} up`}
                        onClick={() => moveSlide(index, -1)}
                        disabled={index === 0}
                        className="inline-flex size-8 items-center justify-center rounded-full border border-brass/35 text-base text-brass-light hover:border-brass disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Move slide ${index + 2} down`}
                        onClick={() => moveSlide(index, 1)}
                        disabled={index === gallerySlides.length - 1}
                        className="inline-flex size-8 items-center justify-center rounded-full border border-brass/35 text-base text-brass-light hover:border-brass disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove slide ${index + 2}`}
                        onClick={() =>
                          setGallerySlides((slides) =>
                            slides.filter((_, slideIndex) => slideIndex !== index),
                          )
                        }
                        className="inline-flex size-8 items-center justify-center rounded-full border border-velvet-light/50 text-lg text-velvet-light hover:border-velvet-light hover:text-ivory"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label
                  htmlFor="slide-interval-seconds"
                  className="block font-display text-[0.68rem] tracking-[0.2em] text-brass-light uppercase"
                >
                  Autoplay Interval (Seconds)
                </label>
                <input
                  id="slide-interval-seconds"
                  type="number"
                  min={1}
                  max={120}
                  step={1}
                  required
                  value={slideIntervalSeconds}
                  onChange={(event) => setSlideIntervalSeconds(event.target.valueAsNumber)}
                  className="mt-2 w-full border border-brass/50 bg-night/90 px-3 py-2.5 text-base text-ivory focus:border-brass-light focus:outline-none"
                />
                <p className="mt-1 text-xs text-ivory/55">
                  Applies to all slideshows. The timer runs only while an image is visible on screen (1–120 seconds).
                </p>
              </div>
            </>
          )}

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeEditor}
              disabled={isSaving}
              className="ghost-button min-h-11 py-2.5 text-xs disabled:opacity-50"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="brass-button min-h-11 py-2.5 text-xs disabled:opacity-50"
            >
              {isSaving ? "SAVING..." : "APPLY CHANGE"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ImageThumbnail({
  src,
  label,
  number,
  onError,
}: {
  src: string;
  label: string;
  number: number;
  onError?: () => void;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div
      aria-hidden="true"
      className="relative size-14 shrink-0 overflow-hidden rounded-sm border border-brass/30 bg-night/80"
    >
      {src && !failed ? (
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          onError={() => {
            setFailed(true);
            onError?.();
          }}
        />
      ) : (
        <span className="flex size-full items-center justify-center font-display text-sm text-brass/60">
          {number}
        </span>
      )}
      <span className="absolute right-0 bottom-0 bg-night/85 px-1 font-display text-[0.55rem] text-ivory">
        {label}
      </span>
    </div>
  );
}

function SaveFeedbackToast() {
  const { saveFeedback, clearFeedback } = useAdmin();
  if (!saveFeedback) return null;

  return (
    <div
      role={saveFeedback.type === "error" ? "alert" : "status"}
      className={cn(
        "fixed inset-x-3 top-3 z-[130] mx-auto flex max-w-md items-center justify-between gap-3 border px-3 py-2 text-sm shadow-lg sm:left-auto sm:right-4 sm:mx-0",
        saveFeedback.type === "error"
          ? "border-velvet-light/60 bg-velvet-deep text-ivory"
          : "border-game/50 bg-night text-game",
      )}
    >
      <span>{saveFeedback.text}</span>
      <button
        type="button"
        onClick={clearFeedback}
        aria-label="Dismiss message"
        className="shrink-0 px-1.5 text-ivory/70 hover:text-ivory"
      >
        ✕
      </button>
    </div>
  );
}
