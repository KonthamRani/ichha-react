import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultSiteData } from "@/content/ichha";
import { AdminProvider, useAdmin } from "@/components/ichha/AdminContext";
import { Mood } from "@/components/ichha/Acts";
import * as firebase from "@/lib/firebase";
import { defaultImages } from "@/components/ichha/assets";

function SectionLabelsProbe() {
  const { data, firebaseStatus } = useAdmin();
  return (
    <>
      <output data-testid="cache-marker">{data.menuKicker}</output>
      <output data-testid="firebase-status">{firebaseStatus}</output>
      <output data-testid="section-labels">
        {JSON.stringify({
          titles: [
            data.episodic.title,
            data.characters.title,
            data.mood.title,
            data.director.title,
            data.directorNotes.title,
          ],
          nav: data.nav.map(({ id, label, no }) => ({ id, label, no })),
        })}
      </output>
    </>
  );
}

function makeLegacyContent() {
  const data = createDefaultSiteData(defaultImages);
  data.menuKicker = "Loaded from cache";
  data.episodic.title = ["EPISODIC", "SYNOPSIS"];
  data.characters.title = ["CHARACTERS"];
  data.mood.title = ["MOOD", "BOARD"];
  data.director.title = ["THE", "DIRECTOR"];
  data.director.eyebrow = "07 / The person behind ICHHA";
  data.director.blocks[0]!.title = "ABOUT THE DIRECTOR";
  data.directorNotes.title = ["DIRECTOR", "NOTES"];
  data.directorNotes.eyebrow = "06 / From the director";
  data.directorNotes.intro =
    "A personal statement followed by the ideas, questions and creative decisions behind ICHHA.";
  data.directorNotes.note.title = "A NOTE FROM THE DIRECTOR";
  data.directorNotes.note.text =
    "This opening statement will be written in your own voice. The space is reserved for your reason for creating ICHHA and what you want the audience to take from it.";
  data.nav = data.nav.filter((item) => item.id !== "the-end").map((item) => {
    if (item.id === "episodic") return { ...item, label: "EPISODIC SYNOPSIS" };
    if (item.id === "characters") return { ...item, label: "CHARACTERS" };
    if (item.id === "mood") return { ...item, label: "MOOD BOARD" };
    if (item.id === "about-me") {
      return {
        ...item,
        id: "director-notes",
        label: "DIRECTOR NOTES",
        no: "06",
      };
    }
    if (item.id === "my-ichha") {
      return { ...item, id: "director", label: "DIRECTOR", no: "07" };
    }
    return item;
  });
  return data;
}

function renderWithCachedContent(data: ReturnType<typeof makeLegacyContent>) {
  localStorage.setItem("ichha_site_content_v1", JSON.stringify(data));
  render(
    <AdminProvider>
      <SectionLabelsProbe />
    </AdminProvider>,
  );
}

describe("section label updates", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    vi.spyOn(firebase, "isFirebaseConfigured").mockReturnValue(false);
  });

  it("migrates the previous default headings in cached content", async () => {
    renderWithCachedContent(makeLegacyContent());

    await waitFor(() =>
      expect(screen.getByTestId("cache-marker")).toHaveTextContent(
        "Loaded from cache",
      ),
    );
    expect(screen.getByTestId("firebase-status")).toHaveTextContent(
      "unconfigured",
    );
    const labels = JSON.parse(
      screen.getByTestId("section-labels").textContent ?? "{}",
    );
    expect(labels.titles).toEqual([
      ["STORIES"],
      ["THE", "PEOPLE"],
      ["THE", "WORLD"],
      ["ABOUT", "ME"],
      ["ABOUT ME", "AND MY ICHHĀ"],
    ]);
    expect(labels.nav.slice(-2)).toEqual([
      { id: "my-ichha", label: "ABOUT ME AND MY ICHHĀ", no: "06" },
      { id: "ending", label: "ENDING", no: "07" },
    ]);
  });

  it("preserves custom headings and navigation labels", async () => {
    const data = makeLegacyContent();
    data.episodic.title = ["MY STORY"];
    data.nav[2] = { ...data.nav[2]!, label: "MY EPISODES" };
    renderWithCachedContent(data);

    await waitFor(() =>
      expect(screen.getByTestId("cache-marker")).toHaveTextContent(
        "Loaded from cache",
      ),
    );
    const labels = JSON.parse(
      screen.getByTestId("section-labels").textContent ?? "{}",
    );
    expect(labels.titles[0]).toEqual(["MY STORY"]);
    expect(labels.nav[2]).toMatchObject({
      id: "episodic",
      label: "MY EPISODES",
    });
  });

  it("keeps the saved The Feel heading on one line", async () => {
    const data = makeLegacyContent();
    data.mood.title = ["THE", "WORLD"];
    renderWithCachedContent(data);

    await waitFor(() =>
      expect(screen.getByTestId("cache-marker")).toHaveTextContent(
        "Loaded from cache",
      ),
    );
    const labels = JSON.parse(
      screen.getByTestId("section-labels").textContent ?? "{}",
    );
    expect(labels.titles[2]).toEqual(["THE", "WORLD"]);
  });

  it("prevents The World from wrapping in the section heading", () => {
    render(
      <AdminProvider>
        <Mood />
      </AdminProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "THE WORLD" }),
    ).toHaveClass("whitespace-nowrap");
    expect(
      screen.getByRole("heading", { name: "ICHHA BOOTH" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("02 / The game")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "COLOUR & LIGHTING" }),
    ).not.toBeInTheDocument();
  });

});
