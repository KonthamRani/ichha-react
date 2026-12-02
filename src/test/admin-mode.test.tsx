import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as firebase from "@/lib/firebase";
import { AdminProvider, useAdmin } from "@/components/ichha/AdminContext";
import { AdminUI } from "@/components/ichha/AdminUI";
import { Characters, Director, Episodes } from "@/components/ichha/Acts";
import { Hero } from "@/components/ichha/Hero";
import { defaultImages } from "@/components/ichha/assets";

function ImageUrlProbe() {
  const { data, firebaseStatus } = useAdmin();
  return (
    <>
      <output data-testid="firebase-status">{firebaseStatus}</output>
      <output data-testid="stage-image-url">{data.images.stageWide}</output>
      <output data-testid="slide-image-url">
        {data.images.galleries["images.stageWide"]?.[0]?.url}
      </output>
    </>
  );
}

describe("Admin mode flow", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    localStorage.clear();
    vi.spyOn(firebase, "loadOrSeedFirebaseContent").mockImplementation(async (defaults) => ({
      status: "loaded",
      data: defaults,
      docId: "site_data",
    }));
    vi.spyOn(firebase, "saveFirebaseContent").mockResolvedValue({ ok: true });
  });

  it("uses bundled assets for legacy local image paths loaded from Firebase", async () => {
    vi.mocked(firebase.loadOrSeedFirebaseContent).mockImplementation(async (defaults) => ({
      status: "loaded",
      data: {
        ...defaults,
        images: {
          ...defaults.images,
          stageWide: "stage-wide.webp",
          galleries: {
            "images.stageWide": [{ url: "world-booth.webp" }],
          },
        },
      },
      docId: "site_data",
    }));

    render(
      <AdminProvider>
        <ImageUrlProbe />
      </AdminProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("firebase-status")).toHaveTextContent("loaded"),
    );
    expect(screen.getByTestId("stage-image-url")).toHaveTextContent(
      defaultImages.stageWide,
    );
    expect(screen.getByTestId("slide-image-url")).toHaveTextContent(
      defaultImages.worlds[1]!,
    );
  });

  it("saves each text and image change to Firebase only after Apply Change", async () => {
    render(
      <AdminProvider>
        <Hero entered={true} />
        <Director />
        <AdminUI />
      </AdminProvider>,
    );

    const ichhaTitle = screen.getByRole("heading", { name: "ICHHA" });

    // 4 clicks should not open PIN dialog
    for (let i = 0; i < 4; i++) {
      fireEvent.click(ichhaTitle);
    }
    expect(screen.queryByRole("dialog", { name: "Admin PIN verification" })).not.toBeInTheDocument();

    // 5th click opens PIN dialog
    fireEvent.click(ichhaTitle);
    expect(screen.getByRole("dialog", { name: "Admin PIN verification" })).toBeInTheDocument();

    // Wrong PIN shows error
    const pinInput = screen.getByLabelText("Admin PIN");
    fireEvent.change(pinInput, { target: { value: "0000" } });
    fireEvent.click(screen.getByRole("button", { name: "UNLOCK" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Incorrect PIN/i);

    // Correct PIN ("1234") activates Edit Mode
    fireEvent.change(pinInput, { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: "UNLOCK" }));

    expect(screen.queryByRole("dialog", { name: "Admin PIN verification" })).not.toBeInTheDocument();
    expect(screen.queryByRole("complementary", { name: "Admin edit mode controls" })).not.toBeInTheDocument();

    // Click Hero kicker text to edit it
    fireEvent.click(screen.getByText("An experience beyond imagination"));
    const editInput = screen.getByRole("textbox");
    fireEvent.change(editInput, { target: { value: "Updated Hero Kicker" } });
    expect(firebase.saveFirebaseContent).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "APPLY CHANGE" }));

    expect(screen.getByText("Updated Hero Kicker")).toBeInTheDocument();
    await screen.findByRole("status");
    expect(firebase.saveFirebaseContent).toHaveBeenCalledTimes(1);
    expect(firebase.saveFirebaseContent).toHaveBeenLastCalledWith(
      expect.objectContaining({ hero: expect.objectContaining({ kicker: "Updated Hero Kicker" }) }),
      "site_data",
    );

    // Edit Director Portrait Image URL as text
    const imageBtns = screen.getAllByRole("button", { name: /Manage image slides/i });
    fireEvent.click(imageBtns[imageBtns.length - 1]!);
    const urlInput = screen.getByPlaceholderText("https://example.com/image.jpg");
    fireEvent.change(urlInput, { target: { value: "https://example.com/director.jpg" } });
    expect(firebase.saveFirebaseContent).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "APPLY CHANGE" }));

    const portraitImg = screen.getByAltText("Director portrait") as HTMLImageElement;
    expect(portraitImg.src).toBe("https://example.com/director.jpg");
    await waitFor(() => expect(firebase.saveFirebaseContent).toHaveBeenCalledTimes(2));

    fireEvent.click(screen.getByRole("button", { name: /Manage image slides for Director Portrait Image/i }));
    expect(screen.queryByLabelText(/alt text|image description/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "+ ADD IMAGE" }));
    fireEvent.click(screen.getByRole("button", { name: "+ ADD IMAGE" }));
    fireEvent.change(screen.getByLabelText("Slide 2 image URL"), {
      target: { value: "https://example.com/director-detail.jpg" },
    });
    fireEvent.change(screen.getByLabelText("Slide 3 image URL"), {
      target: { value: "https://example.com/director-closeup.jpg" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Move slide 3 up" }));
    fireEvent.change(screen.getByLabelText("Autoplay Interval (Seconds)"), {
      target: { value: "12" },
    });
    expect(firebase.saveFirebaseContent).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "APPLY CHANGE" }));

    await waitFor(() => expect(firebase.saveFirebaseContent).toHaveBeenCalledTimes(3));
    expect(firebase.saveFirebaseContent).toHaveBeenLastCalledWith(
      expect.objectContaining({
        images: expect.objectContaining({
          galleries: {
            "images.directorPortrait": [
              { url: "https://example.com/director-closeup.jpg" },
              { url: "https://example.com/director-detail.jpg" },
            ],
          },
          slideIntervalSeconds: 12,
        }),
      }),
      "site_data",
    );
    expect(screen.getByRole("button", { name: /View Director portrait full size/i })).toBeInTheDocument();
  });

  it("returns to normal mode on refresh while keeping saved content", () => {
    const { unmount } = render(
      <AdminProvider>
        <Hero entered={true} />
        <AdminUI />
      </AdminProvider>,
    );

    const ichhaTitle = screen.getByRole("heading", { name: "ICHHA" });
    for (let i = 0; i < 5; i++) {
      fireEvent.click(ichhaTitle);
    }
    fireEvent.change(screen.getByLabelText("Admin PIN"), { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: "UNLOCK" }));
    expect(screen.queryByRole("complementary", { name: "Admin edit mode controls" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("An experience beyond imagination"));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Persisted Kicker" } });
    fireEvent.click(screen.getByRole("button", { name: "APPLY CHANGE" }));

    unmount();

    // Simulate page refresh by mounting a fresh AdminProvider
    render(
      <AdminProvider>
        <Hero entered={true} />
        <AdminUI />
      </AdminProvider>,
    );

    expect(screen.queryByRole("complementary", { name: "Admin edit mode controls" })).not.toBeInTheDocument();
    expect(screen.getByText("Persisted Kicker")).toBeInTheDocument();
  });

  it("keeps the editor open when Firebase rejects an applied change", async () => {
    vi.mocked(firebase.saveFirebaseContent).mockResolvedValue({
      ok: false,
      error: "Permission denied",
    });

    render(
      <AdminProvider>
        <Hero entered={true} />
        <AdminUI />
      </AdminProvider>,
    );

    const ichhaTitle = screen.getByRole("heading", { name: "ICHHA" });
    for (let i = 0; i < 5; i++) fireEvent.click(ichhaTitle);
    fireEvent.change(screen.getByLabelText("Admin PIN"), { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: "UNLOCK" }));

    fireEvent.click(screen.getByText("An experience beyond imagination"));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Unsaved Kicker" } });
    fireEvent.click(screen.getByRole("button", { name: "APPLY CHANGE" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Permission denied");
    expect(screen.getByRole("dialog", { name: "Edit Hero Kicker" })).toBeInTheDocument();
  });

  it("makes it clear that character tree names reveal more details", () => {
    render(
      <AdminProvider>
        <Characters />
      </AdminProvider>,
    );

    expect(screen.getByText("Tap a name to explore their story below")).toBeInTheDocument();
    const charithaNode = screen.getByRole("button", { name: "Show details for CHARITHA" });
    fireEvent.click(charithaNode);

    expect(charithaNode).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByText(
        "A teenager with many talents and aspirations, caught between the future she imagines and the future expected of her.",
      ),
    ).toBeInTheDocument();
  });

  it("shows a clear swipe hint for the horizontal episode list", async () => {
    render(
      <AdminProvider>
        <Episodes />
      </AdminProvider>,
    );

    await waitFor(() => expect(firebase.loadOrSeedFirebaseContent).toHaveBeenCalled());
    expect(screen.getByText("Swipe to see all 7 episodes")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /part 1/i })).toHaveAttribute(
      "aria-describedby",
      "episode-swipe-hint",
    );
  });

  it("reveals Parts 2 and 3 only after their gates are entered", async () => {
    render(
      <AdminProvider>
        <Episodes />
      </AdminProvider>,
    );

    await waitFor(() => expect(firebase.loadOrSeedFirebaseContent).toHaveBeenCalled());
    expect(screen.getByText("End of Part 1")).toBeInTheDocument();
    expect(screen.queryByText("Part 2", { exact: true })).not.toBeInTheDocument();
    expect(screen.queryByText("Part 3", { exact: true })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /ENTER PART 2/i }));
    expect(await screen.findByText("Part 2", { exact: true })).toBeInTheDocument();
    expect(screen.queryByText("Part 3", { exact: true })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /ENTER PART 3/i }));
    expect(await screen.findByText("Part 3", { exact: true })).toBeInTheDocument();
  });
});
