import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as firebase from "@/lib/firebase";
import { AdminProvider, useAdmin } from "@/components/ichha/AdminContext";
import { AdminUI } from "@/components/ichha/AdminUI";
import { Characters, DirectorNotes, Episodes, Mood } from "@/components/ichha/Acts";
import { Hero } from "@/components/ichha/Hero";
import { IntroCurtain } from "@/components/ichha/IntroCurtain";
import { defaultImages } from "@/components/ichha/assets";
import { createDefaultSiteData } from "@/content/ichha";
import { EditableText } from "@/components/ichha/Editable";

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

function MultilineTextProbe() {
  const { data, firebaseStatus, registerBrandClick } = useAdmin();
  return (
    <>
      <output data-testid="firebase-status">{firebaseStatus}</output>
      <h1 onClick={registerBrandClick}>ICHHA</h1>
      <EditableText
        as="p"
        multiline
        path="series.paragraphs.0"
        value={data.series.paragraphs[0]!}
        label="Series Paragraph"
      />
    </>
  );
}

function AdminUnlockProbe() {
  const { registerBrandClick } = useAdmin();
  return <h1 onClick={registerBrandClick}>ADMIN UNLOCK</h1>;
}

function DirectorContactsProbe() {
  const { data, firebaseStatus } = useAdmin();
  return (
    <>
      <output data-testid="director-contacts">
        {JSON.stringify(data.directorNotes.contacts.slice(3).map(({ value }) => value))}
      </output>
      <output data-testid="director-contacts-status">{firebaseStatus}</output>
    </>
  );
}

function DirectAdminUnlockProbe() {
  const { unlockAdmin } = useAdmin();
  return (
    <button type="button" onClick={() => unlockAdmin("1234")}>
      Unlock contact edit test
    </button>
  );
}

describe("Admin mode flow", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    localStorage.clear();
    Object.defineProperty(HTMLElement.prototype, "scrollTo", {
      configurable: true,
      value: () => {},
    });
    vi.spyOn(firebase, "loadOrSeedFirebaseContent").mockImplementation(async (defaults) => ({
      status: "loaded",
      data: defaults,
      docId: "site_data",
    }));
    vi.spyOn(firebase, "saveFirebaseContent").mockResolvedValue({ ok: true });
  });

  it.each([
    ["YES", "Would you like to relive an instance of your life?", "Like a game?"],
    ["NO", "Would you like to live a life differently?", "With no restrictions of any kind?"],
  ])("shows the %s follow-up question", (answer, question, sub) => {
    render(
      <AdminProvider>
        <IntroCurtain onOpen={vi.fn()} />
      </AdminProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: answer }));

    expect(screen.getByRole("heading", { name: question })).toBeInTheDocument();
    expect(screen.getByText(sub)).toBeInTheDocument();
    expect(screen.queryByText("QUESTION 2 OF 3")).not.toBeInTheDocument();
  });

  it.each([
    ["YES", "Would you like to relive an instance of your life?"],
    ["NO", "Would you like to live a life differently?"],
  ])("ends with no going back when %s is chosen for question two", (firstAnswer, question) => {
    render(
      <AdminProvider>
        <IntroCurtain onOpen={vi.fn()} />
      </AdminProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: firstAnswer }));
    expect(screen.getByRole("heading", { name: question })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "NO" }));

    expect(screen.getByText("NO GOING BACK.")).toBeInTheDocument();
    expect(screen.getByText("You have already entered the game.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ENTER THE GAME ↗" })).toBeInTheDocument();
  });

  it("links director contact details to their corresponding apps and copies them", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    render(
      <AdminProvider>
        <DirectorNotes />
      </AdminProvider>,
    );

    expect(
      screen.getByRole("link", { name: "Open Mobile: 9542969806" }),
    ).toHaveAttribute("href", "tel:9542969806");
    expect(
      screen.getByRole("link", { name: "Open Instagram: @nul_set" }),
    ).toHaveAttribute("href", "https://www.instagram.com/nul_set/");
    expect(
      screen.getByRole("link", { name: "Open Email: nulset.7@gmail.com" }),
    ).toHaveAttribute("href", "mailto:nulset.7@gmail.com");
    expect(
      screen.queryByRole("button", { name: "Copy SWA ID" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Copy Script Reference Number" }),
    ).not.toBeInTheDocument();
    const identityDetails = screen.getByTestId("identity-details");
    expect(identityDetails).toContainElement(
      screen.getByRole("heading", { level: 3, name: "SWA ID" }),
    );
    expect(identityDetails).toContainElement(
      screen.getByRole("heading", {
        level: 3,
        name: "Script Reference Number",
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy Mobile" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("9542969806"));
    expect(screen.getByRole("status")).toHaveTextContent("Mobile copied.");
  });

  it("allows admins to add an editable contact detail", async () => {
    vi.spyOn(firebase, "isFirebaseConfigured").mockReturnValue(false);
    render(
      <AdminProvider>
        <DirectAdminUnlockProbe />
        <DirectorNotes />
      </AdminProvider>,
    );

    expect(
      screen.queryByRole("button", { name: "Add contact detail" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Unlock contact edit test" }));
    fireEvent.click(await screen.findByRole("button", { name: "Add contact detail" }));

    expect(await screen.findByTitle("Edit New detail")).toBeInTheDocument();
    expect(screen.getByTitle("Edit New detail label")).toBeInTheDocument();
  });

  it("fills the provided IDs when saved contact values are blank", async () => {
    const savedData = createDefaultSiteData(defaultImages);
    savedData.directorNotes.contacts[3]!.value = "";
    savedData.directorNotes.contacts[4]!.value = "";
    vi.spyOn(firebase, "isFirebaseConfigured").mockReturnValue(true);
    vi.spyOn(firebase, "loadOrSeedFirebaseContent").mockResolvedValue({
      status: "loaded",
      data: savedData,
      docId: "site_data",
    });

    render(
      <AdminProvider>
        <DirectorContactsProbe />
      </AdminProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("director-contacts-status")).toHaveTextContent(
        "loaded",
      ),
    );
    expect(screen.getByTestId("director-contacts")).toHaveTextContent(
      '["72411","115039453795"]',
    );
  });

  it.each([
    ["YES", "THEN LET US BEGIN."],
    ["NO", "NO GOING BACK."],
  ])("shows the %s outcome after question three", (answer, outcome) => {
    render(
      <AdminProvider>
        <IntroCurtain onOpen={vi.fn()} />
      </AdminProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "YES" }));
    fireEvent.click(screen.getByRole("button", { name: "YES" }));
    expect(screen.getByRole("heading", { name: "Would you like to proceed," })).toBeInTheDocument();
    expect(
      screen.getByText("even if it costs you a fraction of your remaining lifespan?"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: answer }));

    expect(screen.getByText(outcome)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ENTER THE GAME ↗" })).toBeInTheDocument();
    if (answer === "YES") {
      expect(screen.getByText("You have chosen to proceed.")).toBeInTheDocument();
    } else {
      expect(screen.getByText("You have already entered the game.")).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: /CHANGE ANSWER/ })).toBeInTheDocument();
  });

  it("restarts the questions when changing an answer", () => {
    render(
      <AdminProvider>
        <IntroCurtain onOpen={vi.fn()} />
      </AdminProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "YES" }));
    fireEvent.click(screen.getByRole("button", { name: "YES" }));
    fireEvent.click(screen.getByRole("button", { name: "NO" }));
    fireEvent.click(screen.getByRole("button", { name: /CHANGE ANSWER/ }));

    expect(
      screen.getByRole("heading", {
        name: "Are you satisfied with the life you are living?",
      }),
    ).toBeInTheDocument();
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

  it("does not render the retired mood-board note from saved Firebase content", async () => {
    const retiredNote =
      "The images in this draft are illustrative mood studies for each world. Final reference images and visual assets can replace them later.";
    vi.mocked(firebase.loadOrSeedFirebaseContent).mockImplementation(async (defaults) => ({
      status: "loaded",
      data: {
        ...defaults,
        mood: { ...defaults.mood, note: retiredNote },
      },
      docId: "site_data",
    }));

    render(
      <AdminProvider>
        <Mood />
        <ImageUrlProbe />
      </AdminProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("firebase-status")).toHaveTextContent("loaded"),
    );
    expect(screen.queryByText(retiredNote)).not.toBeInTheDocument();
  });

  it("saves each text and image change to Firebase only after Apply Change", async () => {
    render(
      <AdminProvider>
        <Hero entered={true} />
        <DirectorNotes />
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
    expect(screen.queryByRole("dialog", { name: "Edit Hero Kicker" })).not.toBeInTheDocument();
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
    expect(
      screen.getByRole("button", {
        name: /View Director portrait image full size/i,
      }),
    ).toBeInTheDocument();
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
    expect(
      screen.queryByRole("button", { name: "An experience beyond imagination" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Persisted Kicker")).toBeInTheDocument();

    const refreshedTitle = screen.getByRole("heading", { name: "ICHHA" });
    for (let i = 0; i < 4; i++) fireEvent.click(refreshedTitle);
    expect(screen.queryByRole("dialog", { name: "Admin PIN verification" })).not.toBeInTheDocument();
    fireEvent.click(refreshedTitle);
    expect(screen.getByRole("dialog", { name: "Admin PIN verification" })).toBeInTheDocument();
  });

  it("preserves pasted line breaks and whitespace in multiline text edits", async () => {
    const pastedText = "First paragraph.\r\n\r\n  Indented  line.  \r\nLast paragraph.";
    const expectedText = pastedText.replace(/\r\n/g, "\n");

    render(
      <AdminProvider>
        <MultilineTextProbe />
        <AdminUI />
      </AdminProvider>,
    );
    await waitFor(() =>
      expect(screen.getByTestId("firebase-status")).toHaveTextContent("loaded"),
    );

    const ichhaTitle = screen.getByRole("heading", { name: "ICHHA" });
    for (let i = 0; i < 5; i++) fireEvent.click(ichhaTitle);
    fireEvent.change(screen.getByLabelText("Admin PIN"), { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: "UNLOCK" }));

    fireEvent.click(screen.getByText(/ICHHA follows an anthology of four stories/));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: pastedText } });
    fireEvent.click(screen.getByRole("button", { name: "APPLY CHANGE" }));

    const renderedParagraph = await screen.findByTitle("Edit Series Paragraph");
    expect(renderedParagraph).toHaveClass("whitespace-break-spaces");
    expect(renderedParagraph.textContent).toBe(expectedText);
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

  it("releases the editor and reports an error when a Firebase save times out", async () => {
    vi.mocked(firebase.saveFirebaseContent).mockImplementation(
      () => new Promise<{ ok: boolean; error?: string }>(() => {}),
    );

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
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Pending Kicker" } });

    vi.useFakeTimers();
    try {
      fireEvent.click(screen.getByRole("button", { name: "APPLY CHANGE" }));
      expect(screen.getByRole("button", { name: "SAVING..." })).toBeDisabled();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(20_000);
      });

      expect(screen.getByRole("alert")).toHaveTextContent(/timed out after 20 seconds/i);
      expect(screen.getByRole("dialog", { name: "Edit Hero Kicker" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "APPLY CHANGE" })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("reveals character details without a tap hint", () => {
    render(
      <AdminProvider>
        <Characters />
      </AdminProvider>,
    );

    expect(screen.queryByText("Tap a name to explore their story below")).not.toBeInTheDocument();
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
    expect(screen.getByText("Swipe to see all episodes")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /part 1/i })).toHaveAttribute(
      "aria-describedby",
      "episode-swipe-hint",
    );
  });

  it("reveals Parts 2 and 3 only after their gates are entered", async () => {
    const part2Footnote =
      "Reserved for the Charitha–Papaiah story. No plot events have been invented for this draft.";
    vi.mocked(firebase.loadOrSeedFirebaseContent).mockImplementation(async (defaults) => ({
      status: "loaded",
      data: {
        ...defaults,
        episodic: {
          ...defaults.episodic,
          part2: { ...defaults.episodic.part2, small: part2Footnote },
        },
      },
      docId: "site_data",
    }));

    render(
      <AdminProvider>
        <Episodes />
        <ImageUrlProbe />
      </AdminProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("firebase-status")).toHaveTextContent("loaded"),
    );
    expect(screen.getByText("End of Part 1")).toBeInTheDocument();
    expect(screen.queryByText("Part 2", { exact: true })).not.toBeInTheDocument();
    expect(screen.queryByText("Part 3", { exact: true })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /ENTER PART 2/i }));
    expect(await screen.findByText("Part 2", { exact: true })).toBeInTheDocument();
    const part2Title = screen.getByRole("heading", { name: "CHARITHA × PAPAIAH" });
    expect(Array.from(part2Title.querySelectorAll("span")).map((line) => line.textContent)).toEqual([
      "CHARITHA",
      "×",
      "PAPAIAH",
    ]);
    expect(part2Title.parentElement).toHaveClass("text-center");
    expect(screen.getByRole("heading", { name: "CHARITHA", level: 3 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous Part 2 page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next Part 2 page" })).toBeEnabled();
    expect(screen.queryByText(part2Footnote)).not.toBeInTheDocument();
    expect(screen.queryByText("1 / 2")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next Part 2 page" }));
    expect(screen.getByRole("heading", { name: "PAPAIAH", level: 3 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous Part 2 page" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Next Part 2 page" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Previous Part 2 page" }));
    expect(screen.getByRole("heading", { name: "CHARITHA", level: 3 })).toBeInTheDocument();
    expect(screen.queryByText("Part 3", { exact: true })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /ENTER PART 3/i }));
    expect(await screen.findByText("Part 3", { exact: true })).toBeInTheDocument();
    const part3Title = screen.getByRole("heading", { name: "THE PARENTS" });
    expect(part3Title.parentElement).toHaveClass("text-center");
    const part3Root = part3Title.closest(".curtain-rise");
    const part3Footer = part3Root?.querySelector("footer");
    expect(part3Footer).toBeInTheDocument();
    expect(part3Footer?.querySelectorAll("button")).toHaveLength(0);
    expect(part3Footer?.querySelector("svg")).toBeInTheDocument();
  });

  it("saves Charitha and Papaiah Part 2 story text independently", async () => {
    const papaiahStory = "Papaiah's story synopsis will be added from your story material.";
    const charithaStory = "Charitha's story has its own saved synopsis.";

    render(
      <AdminProvider>
        <Episodes />
        <ImageUrlProbe />
        <AdminUnlockProbe />
        <AdminUI />
      </AdminProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("firebase-status")).toHaveTextContent("loaded"),
    );
    fireEvent.click(screen.getByRole("button", { name: /ENTER PART 2/i }));

    const unlockHeading = screen.getByRole("heading", { name: "ADMIN UNLOCK" });
    for (let i = 0; i < 5; i++) fireEvent.click(unlockHeading);
    fireEvent.change(screen.getByLabelText("Admin PIN"), { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: "UNLOCK" }));

    fireEvent.click(screen.getByTitle("Edit Part Lead"));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: charithaStory } });
    fireEvent.click(screen.getByRole("button", { name: "APPLY CHANGE" }));

    expect(await screen.findByText(charithaStory)).toBeInTheDocument();
    expect(firebase.saveFirebaseContent).toHaveBeenLastCalledWith(
      expect.objectContaining({
        episodic: expect.objectContaining({
          part2: expect.objectContaining({
            pages: [
              expect.objectContaining({ lead: charithaStory }),
              expect.objectContaining({ lead: papaiahStory }),
            ],
          }),
        }),
      }),
      "site_data",
    );

    fireEvent.click(screen.getByRole("button", { name: "Next Part 2 page" }));
    expect(screen.getByText(papaiahStory)).toBeInTheDocument();
    expect(screen.queryByText(charithaStory)).not.toBeInTheDocument();
  });
});
