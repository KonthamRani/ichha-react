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

export const defaultImages = {
  stageWide,
  stageTall,
  curtain,
  directorPortrait: "",
  stills: [stillKamalJanu, stillParents, stillPapaiah, stillCharitha],
  stillAlts: [
    "Two cups of coffee by a window over the city at night",
    "A worn table with old books inside a village home",
    "A tent of jars and herbs beside a highway at dusk",
    "A desk lamp lighting a stack of books and a game controller",
  ],
  worlds: [worldOrdinary, worldBooth, worldFrozen, worldInterface],
  worldAlts: [
    "A narrow, lived-in street at dusk",
    "A curtained booth standing alone in a busy mall",
    "A blurred park held still in time, birds and leaves suspended",
    "Two chairs facing each other beneath a ring of light",
  ],
  galleries: {},
  slideIntervalSeconds: 5,
};

export const img = defaultImages;
