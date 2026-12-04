import stageWide from "@/assets/stage-wide.webp";
import stageTall from "@/assets/stage-tall.webp";
import curtain from "@/assets/curtain.webp";
import stillKamalJanu from "@/assets/still-kamal-janu.webp";
import stillParents from "@/assets/still-parents.webp";
import stillPapaiah from "@/assets/still-papaiah.webp";
import stillCharitha from "@/assets/still-charitha.webp";
import worldOrdinary from "@/assets/world-ordinary.webp";
import worldBooth from "@/assets/world-booth.webp";
import worldFrozen from "@/assets/world-frozen.webp";
import worldInterface from "@/assets/world-interface.webp";

const bundledAssetUrl = (url: string, filename: string) =>
  import.meta.env.DEV ? `/src/assets/${filename}` : url;

const bundledAssets = {
  "stage-wide.webp": bundledAssetUrl(stageWide, "stage-wide.webp"),
  "stage-tall.webp": bundledAssetUrl(stageTall, "stage-tall.webp"),
  "curtain.webp": bundledAssetUrl(curtain, "curtain.webp"),
  "still-kamal-janu.webp": bundledAssetUrl(stillKamalJanu, "still-kamal-janu.webp"),
  "still-parents.webp": bundledAssetUrl(stillParents, "still-parents.webp"),
  "still-papaiah.webp": bundledAssetUrl(stillPapaiah, "still-papaiah.webp"),
  "still-charitha.webp": bundledAssetUrl(stillCharitha, "still-charitha.webp"),
  "world-ordinary.webp": bundledAssetUrl(worldOrdinary, "world-ordinary.webp"),
  "world-booth.webp": bundledAssetUrl(worldBooth, "world-booth.webp"),
  "world-frozen.webp": bundledAssetUrl(worldFrozen, "world-frozen.webp"),
  "world-interface.webp": bundledAssetUrl(worldInterface, "world-interface.webp"),
};

export const defaultImages = {
  stageWide: bundledAssets["stage-wide.webp"],
  stageTall: bundledAssets["stage-tall.webp"],
  curtain: bundledAssets["curtain.webp"],
  directorPortrait: "",
  stills: [
    bundledAssets["still-kamal-janu.webp"],
    bundledAssets["still-parents.webp"],
    bundledAssets["still-papaiah.webp"],
    bundledAssets["still-charitha.webp"],
  ],
  stillAlts: [
    "Two cups of coffee by a window over the city at night",
    "A worn table with old books inside a village home",
    "A tent of jars and herbs beside a highway at dusk",
    "A desk lamp lighting a stack of books and a game controller",
  ],
  worlds: [
    bundledAssets["world-ordinary.webp"],
    bundledAssets["world-booth.webp"],
    bundledAssets["world-frozen.webp"],
    bundledAssets["world-interface.webp"],
  ],
  worldAlts: [
    "A narrow, lived-in street at dusk",
    "A curtained booth standing alone in a busy mall",
    "A blurred park held still in time, birds and leaves suspended",
    "Two chairs facing each other beneath a ring of light",
  ],
  galleries: {},
  slideIntervalSeconds: 5,
};

const legacyBundledAssetUrls: Record<string, string> = {
  ...bundledAssets,
};

export function normalizeBundledImageUrl(url: string): string {
  if (!url.trim()) return url;

  let pathname: string;
  try {
    if (typeof window === "undefined") {
      if (/^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(url)) return url;
      pathname = url.split(/[?#]/, 1)[0]!;
    } else {
      const parsed = new URL(url, window.location.href);
      if (parsed.origin !== window.location.origin) return url;
      pathname = parsed.pathname;
    }
  } catch {
    return url;
  }

  const normalizedPath = pathname.toLowerCase();
  const filename = normalizedPath.split("/").pop();
  if (!filename) return url;

  const bundledAsset = Object.entries(legacyBundledAssetUrls).find(([assetName]) => {
    const stem = assetName.slice(0, -".webp".length);
    return (
      filename === assetName ||
      (normalizedPath.startsWith("/assets/") &&
        filename.startsWith(`${stem}-`) &&
        filename.endsWith(".webp"))
    );
  });
  return bundledAsset?.[1] ?? url;
}

export const img = defaultImages;
