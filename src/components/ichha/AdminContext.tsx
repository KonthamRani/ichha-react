import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  createDefaultSiteData,
  type IchhaSiteData,
  type ImageGallerySlide,
} from "@/content/ichha";
import {
  ADMIN_PIN,
  FIREBASE_COLLECTION,
  FIREBASE_DOC_ID,
  isFirebaseConfigured,
  loadOrSeedFirebaseContent,
  mergeWithDefaults,
  saveFirebaseContent,
} from "@/lib/firebase";
import { defaultImages, normalizeBundledImageUrl } from "./assets";

const LOCAL_CACHE_KEY = "ichha_site_content_v1";
const FIREBASE_SAVE_TIMEOUT_MS = 20_000;

export type TextEditRequest = {
  kind: "text";
  label: string;
  path: string;
  value: string;
  multiline?: boolean;
};

export type ImageEditRequest = {
  kind: "image";
  label: string;
  urlPath: string;
  currentUrl: string;
  defaultUrl: string;
  gallerySlides: ImageGallerySlide[];
  slideIntervalSeconds: number;
};

export type EditorRequest = TextEditRequest | ImageEditRequest;

export type FirebaseStatus =
  "idle" | "checking" | "unconfigured" | "loaded" | "seeded" | "error";

type AdminContextValue = {
  data: IchhaSiteData;
  isAdmin: boolean;
  pinModalOpen: boolean;
  pinError: string | null;
  editorRequest: EditorRequest | null;
  firebaseStatus: FirebaseStatus;
  firebaseMessage: string | null;
  activeDocId: string;
  isSaving: boolean;
  saveFeedback: { type: "success" | "error"; text: string } | null;
  registerBrandClick: () => void;
  closePinModal: () => void;
  unlockAdmin: (pin: string) => boolean;
  openTextEditor: (req: Omit<TextEditRequest, "kind">) => void;
  openImageEditor: (req: Omit<ImageEditRequest, "kind">) => void;
  closeEditor: () => void;
  applyFieldUpdate: (path: string, value: unknown) => Promise<boolean>;
  applyImageUpdate: (
    urlPath: string,
    url: string,
    gallerySlides: ImageGallerySlide[],
    slideIntervalSeconds: number,
  ) => Promise<boolean>;
  clearFeedback: () => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);

function setByPath<T>(obj: T, path: string, value: unknown): T {
  const keys = path.split(".");
  const clone = structuredClone(obj) as Record<string, unknown>;
  let curr: Record<string, unknown> | unknown[] = clone;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]!;
    if (Array.isArray(curr)) {
      const idx = Number(key);
      if (curr[idx] == null || typeof curr[idx] !== "object") {
        curr[idx] = {};
      }
      curr = curr[idx] as Record<string, unknown> | unknown[];
    } else {
      if (curr[key] == null || typeof curr[key] !== "object") {
        curr[key] = {};
      }
      curr = curr[key] as Record<string, unknown> | unknown[];
    }
  }

  const lastKey = keys[keys.length - 1]!;
  if (Array.isArray(curr)) {
    curr[Number(lastKey)] = value;
  } else {
    curr[lastKey] = value;
  }
  return clone as unknown as T;
}

function normalizeLegacySectionNames(data: IchhaSiteData): IchhaSiteData {
  const renameTitle = (
    title: string[],
    oldTitle: string[],
    nextTitle: string[],
  ) =>
    title.length === oldTitle.length &&
    title.every((line, index) => line === oldTitle[index])
      ? nextTitle
      : title;
  const nav = data.nav.map((item) => {
    if (item.id === "episodic" && item.label === "EPISODIC SYNOPSIS") {
      return { ...item, label: "STORIES" };
    }
    if (item.id === "characters" && item.label === "CHARACTERS") {
      return { ...item, label: "THE PEOPLE" };
    }
    if (item.id === "mood" && item.label === "MOOD BOARD") {
      return { ...item, label: "THE WORLD" };
    }
    if (item.id === "director-notes") {
      return {
        ...item,
        id: "my-ichha",
        label:
          item.label === "DIRECTOR NOTES"
            ? "ABOUT ME AND MY ICHHĀ"
            : item.label,
        no: "07",
      };
    }
    if (item.id === "director") {
      return {
        ...item,
        id: "my-ichha",
        label:
          item.label === "DIRECTOR"
            ? "ABOUT ME AND MY ICHHĀ"
            : item.label,
        no: "06",
      };
    }
    return item;
  });
  let hasMyIchha = false;
  for (let i = nav.length - 1; i >= 0; i--) {
    if (nav[i]?.id === "my-ichha") {
      if (hasMyIchha) nav.splice(i, 1);
      else hasMyIchha = true;
    }
  }
  const aboutMeIndex = nav.findIndex((item) => item.id === "about-me");
  if (aboutMeIndex >= 0) nav.splice(aboutMeIndex, 1);
  const theEndIndex = nav.findIndex((item) => item.id === "the-end");
  if (theEndIndex >= 0) nav.splice(theEndIndex, 1);
  nav.forEach((item, index) => {
    nav[index] = { ...item, no: String(index).padStart(2, "0") };
  });

  return {
    ...data,
    ending: {
      ...data.ending,
      lead:
        data.ending.lead ===
        "A distinct ending page is part of the pitch. Its final message and treatment remain open until the ending is decided."
          ? "A line from someone whose work has taught me more than I can put into words. Mr. Oda has been a teacher and a guide to me, and is perhaps the person I admire most. Though I've never met him, his work has influenced the way I look at stories, people and life itself."
          : data.ending.lead,
    },
    series: {
      ...data.series,
      eyebrow:
        data.series.eyebrow === "01 / The premise"
          ? ""
          : data.series.eyebrow,
    },
    episodic: {
      ...data.episodic,
      eyebrow:
        data.episodic.eyebrow === "02 / Season one demo"
          ? ""
          : data.episodic.eyebrow,
      title: renameTitle(
        data.episodic.title,
        ["EPISODIC", "SYNOPSIS"],
        ["STORIES"],
      ),
    },
    characters: {
      ...data.characters,
      eyebrow:
        data.characters.eyebrow === "03 / The people"
          ? ""
          : data.characters.eyebrow,
      title: renameTitle(
        data.characters.title,
        ["CHARACTERS"],
        ["THE", "PEOPLE"],
      ),
    },
    mood: {
      ...data.mood,
      eyebrow:
        data.mood.eyebrow === "04 / Visual identity"
          ? ""
          : data.mood.eyebrow,
      title: renameTitle(
        renameTitle(
          renameTitle(data.mood.title, ["MOOD", "BOARD"], ["THE", "FEEL"]),
          ["THE", "FEEL"],
          ["THE FEEL"],
        ),
        ["THE FEEL"],
        ["THE", "WORLD"],
      ),
      worlds: data.mood.worlds
        .slice(0, 3)
        .map((world, index) =>
          index === 2
            ? {
                ...world,
                pill: "03 / Mini game",
                title: ["MINI", "GAME INTERFACE"],
                text:
                  "Timers, prompts, levels and system elements. Functional and precise, with a distinct presence that belongs to the world of ICHHA rather than a generic app interface.",
              }
            : world,
        ),
    },
    technical: {
      ...data.technical,
      eyebrow:
        data.technical.eyebrow === "05 / How ICHHA works"
          ? ""
          : data.technical.eyebrow,
    },
    directorNotes: {
      ...data.directorNotes,
      contacts: data.directorNotes.contacts.map((contact) =>
        contact.type === "swa-id" && !contact.value
          ? { ...contact, value: "72411" }
          : contact.type === "script-reference" && !contact.value
            ? { ...contact, value: "115039453795" }
            : contact,
      ),
      eyebrow:
        data.directorNotes.eyebrow === "06 / From the director" ||
        data.directorNotes.eyebrow === "07 / My Ichha"
          ? ""
          : data.directorNotes.eyebrow,
      title: renameTitle(
        renameTitle(
          data.directorNotes.title,
          ["DIRECTOR", "NOTES"],
          ["MY", "ICHHA"],
        ),
        ["MY", "ICHHA"],
        ["ABOUT ME", "AND MY ICHHĀ"],
      ),
      intro:
        data.directorNotes.intro ===
        "A personal statement followed by the ideas, questions and creative decisions behind ICHHA."
          ? "A personal note about the inspiration, ideas and creative choices behind ICHHA."
          : data.directorNotes.intro,
      note: {
        ...data.directorNotes.note,
        title:
          data.directorNotes.note.title === "A NOTE FROM THE DIRECTOR"
            ? "WHY ICHHA MATTERS"
            : data.directorNotes.note.title,
        text:
          data.directorNotes.note.text ===
          "This opening statement will be written in your own voice. The space is reserved for your reason for creating ICHHA and what you want the audience to take from it."
            ? "This space is reserved for your personal connection to ICHHA and what you hope the audience takes from it."
            : data.directorNotes.note.text,
      },
    },
    director: {
      ...data.director,
      eyebrow:
        data.director.eyebrow === "07 / The person behind ICHHA" ||
        data.director.eyebrow === "06 / About me"
          ? ""
          : data.director.eyebrow,
      title: renameTitle(
        data.director.title,
        ["THE", "DIRECTOR"],
        ["ABOUT", "ME"],
      ),
      blocks: data.director.blocks.map((block) =>
        block.title === "ABOUT THE DIRECTOR"
          ? { ...block, title: "ABOUT ME" }
          : block,
      ),
    },
    nav,
  };
}

function normalizeSiteData(data: IchhaSiteData): IchhaSiteData {
  const normalizedNames = normalizeLegacySectionNames(data);
  const images = normalizedNames.images;
  return {
    ...normalizedNames,
    images: {
      ...images,
      stageWide: normalizeBundledImageUrl(images.stageWide),
      stageTall: normalizeBundledImageUrl(images.stageTall),
      curtain: normalizeBundledImageUrl(images.curtain),
      stills: images.stills.map(normalizeBundledImageUrl),
      worlds: images.worlds.map(normalizeBundledImageUrl),
      galleries: Object.fromEntries(
        Object.entries(images.galleries).map(([key, slides]) => [
          key,
          slides.map((slide) => ({
            ...slide,
            url: normalizeBundledImageUrl(slide.url),
          })),
        ]),
      ),
    },
  };
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [defaults] = useState<IchhaSiteData>(() =>
    createDefaultSiteData(defaultImages),
  );
  const [data, setData] = useState<IchhaSiteData>(defaults);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [editorRequest, setEditorRequest] = useState<EditorRequest | null>(
    null,
  );
  const [firebaseStatus, setFirebaseStatus] = useState<FirebaseStatus>("idle");
  const [firebaseMessage, setFirebaseMessage] = useState<string | null>(null);
  const [activeDocId, setActiveDocId] = useState<string>(FIREBASE_DOC_ID);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const clickTimestampsRef = useRef<number[]>([]);

  // Client-only initialization: restore cached content and sync with Firebase (always starts in normal mode on refresh)
  useEffect(() => {
    try {
      const cached = localStorage.getItem(LOCAL_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as unknown;
        setData(normalizeSiteData(mergeWithDefaults(defaults, parsed)));
      }
    } catch {
      // Ignore storage errors
    }

    let cancelled = false;
    async function syncFirebase() {
      if (!isFirebaseConfigured()) {
        setFirebaseStatus("unconfigured");
        setFirebaseMessage(
          `Firebase placeholder active. Set config in src/lib/firebase.ts or .env (collection: "${FIREBASE_COLLECTION}").`,
        );
        return;
      }

      setFirebaseStatus("checking");
      const res = await loadOrSeedFirebaseContent(defaults);
      if (cancelled) return;

      setActiveDocId(res.docId);
      if (res.status === "loaded" && res.data) {
        const normalizedData = normalizeSiteData(res.data);
        setData(normalizedData);
        setFirebaseStatus("loaded");
        setFirebaseMessage(`Connected (${FIREBASE_COLLECTION}/${res.docId})`);
        try {
          localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(normalizedData));
        } catch {
          // Ignore storage quota errors
        }
      } else if (res.status === "seeded") {
        setFirebaseStatus("seeded");
        setFirebaseMessage(
          `Empty collection seeded (${FIREBASE_COLLECTION}/${res.docId})`,
        );
      } else if (res.status === "unconfigured") {
        setFirebaseStatus("unconfigured");
      } else {
        setFirebaseStatus("error");
        setFirebaseMessage(res.error ?? "Unable to reach Firestore.");
      }
    }

    void syncFirebase();
    return () => {
      cancelled = true;
    };
  }, [defaults]);

  const registerBrandClick = useCallback(() => {
    const now = Date.now();
    // Keep only clicks within the last 2.5 seconds
    const recent = clickTimestampsRef.current.filter((t) => now - t <= 2500);
    recent.push(now);
    clickTimestampsRef.current = recent;

    if (recent.length >= 5) {
      clickTimestampsRef.current = [];
      if (isAdmin) {
        setIsAdmin(false);
        setEditorRequest(null);
        setSaveFeedback(null);
      } else {
        setPinError(null);
        setPinModalOpen(true);
      }
    }
  }, [isAdmin]);

  const closePinModal = useCallback(() => {
    setPinModalOpen(false);
    setPinError(null);
  }, []);

  const unlockAdmin = useCallback(
    (pin: string) => {
      if (pin.trim() === ADMIN_PIN) {
        setIsAdmin(true);
        setPinModalOpen(false);
        setPinError(null);

        // If Firebase is configured and wasn't seeded yet (e.g., anonymous writes blocked),
        // seed now that admin has unlocked edit mode.
        if (
          isFirebaseConfigured() &&
          (firebaseStatus === "error" || firebaseStatus === "idle")
        ) {
          void loadOrSeedFirebaseContent(data).then((res) => {
            setActiveDocId(res.docId);
            if (res.status === "seeded") {
              setFirebaseStatus("seeded");
              setSaveFeedback({
                type: "success",
                text: `Seeded Firebase (${FIREBASE_COLLECTION}/${res.docId}).`,
              });
            } else if (res.status === "loaded" && res.data) {
              setData(normalizeSiteData(res.data));
              setFirebaseStatus("loaded");
            }
          });
        }
        return true;
      }
      setPinError("Incorrect PIN. Please try again.");
      return false;
    },
    [data, firebaseStatus],
  );

  const openTextEditor = useCallback(
    (req: Omit<TextEditRequest, "kind">) => {
      if (!isAdmin) return;
      setEditorRequest({ kind: "text", ...req });
    },
    [isAdmin],
  );

  const openImageEditor = useCallback(
    (req: Omit<ImageEditRequest, "kind">) => {
      if (!isAdmin) return;
      setEditorRequest({ kind: "image", ...req });
    },
    [isAdmin],
  );

  const closeEditor = useCallback(() => {
    setEditorRequest(null);
  }, []);

  const persistLocalDraft = useCallback((next: IchhaSiteData) => {
    try {
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const saveDataToFirebase = useCallback(
    async (nextData: IchhaSiteData): Promise<boolean> => {
      setIsSaving(true);
      setSaveFeedback(null);
      persistLocalDraft(nextData);

      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      try {
        if (!isFirebaseConfigured()) {
          setFirebaseStatus("unconfigured");
          setSaveFeedback({
            type: "error",
            text: "Firebase is not configured. This change is saved only in this browser.",
          });
          return false;
        }

        const res = await Promise.race([
          saveFirebaseContent(nextData, activeDocId),
          new Promise<never>((_, reject) => {
            timeoutId = setTimeout(
              () =>
                reject(
                  new Error(
                    "Timed out after 20 seconds. The draft remains saved in this browser; check your connection and retry.",
                  ),
                ),
              FIREBASE_SAVE_TIMEOUT_MS,
            );
          }),
        ]);

        if (!res.ok) {
          const message = res.error ?? "Unable to save to Firestore.";
          setFirebaseStatus("error");
          setFirebaseMessage(message);
          setSaveFeedback({
            type: "error",
            text: `Firebase save failed: ${message}`,
          });
          return false;
        }

        setFirebaseStatus("loaded");
        setFirebaseMessage(`Connected (${FIREBASE_COLLECTION}/${activeDocId})`);
        setSaveFeedback({
          type: "success",
          text: `Change saved to Firebase (${FIREBASE_COLLECTION}/${activeDocId}).`,
        });
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setFirebaseStatus("error");
        setFirebaseMessage(message);
        setSaveFeedback({
          type: "error",
          text: `Firebase save failed: ${message}`,
        });
        return false;
      } finally {
        if (timeoutId !== undefined) clearTimeout(timeoutId);
        setIsSaving(false);
      }
    },
    [activeDocId, persistLocalDraft],
  );

  const applyFieldUpdate = useCallback(
    async (path: string, value: unknown) => {
      const next = setByPath(data, path, value);
      setData(next);
      return saveDataToFirebase(next);
    },
    [data, saveDataToFirebase],
  );

  const applyImageUpdate = useCallback(
    async (
      urlPath: string,
      url: string,
      gallerySlides: ImageGallerySlide[],
      slideIntervalSeconds: number,
    ) => {
      let next = setByPath(data, urlPath, url);
      next = {
        ...next,
        images: {
          ...next.images,
          galleries: { ...next.images.galleries, [urlPath]: gallerySlides },
          slideIntervalSeconds,
        },
      };
      setData(next);
      return saveDataToFirebase(next);
    },
    [data, saveDataToFirebase],
  );

  const clearFeedback = useCallback(() => setSaveFeedback(null), []);

  return (
    <AdminContext.Provider
      value={{
        data,
        isAdmin,
        pinModalOpen,
        pinError,
        editorRequest,
        firebaseStatus,
        firebaseMessage,
        activeDocId,
        isSaving,
        saveFeedback,
        registerBrandClick,
        closePinModal,
        unlockAdmin,
        openTextEditor,
        openImageEditor,
        closeEditor,
        applyFieldUpdate,
        applyImageUpdate,
        clearFeedback,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used within AdminProvider");
  }
  return ctx;
}
