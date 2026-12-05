import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminProvider } from "@/components/ichha/AdminContext";
import { AdminUI } from "@/components/ichha/AdminUI";
import { IntroCurtain } from "@/components/ichha/IntroCurtain";
import { Hero } from "@/components/ichha/Hero";
import { Programme } from "@/components/ichha/Programme";
import { ActDivider } from "@/components/ichha/Ornament";
import {
  Characters,
  DirectorNotes,
  Ending,
  Episodes,
  Mood,
  Series,
  Technical,
} from "@/components/ichha/Acts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ICHHA — An experience beyond imagination" },
      {
        name: "description",
        content:
          "ICHHA: a Telugu anthology series about an experience-based game that turns fifteen minutes into fifteen hours of desire.",
      },
      {
        property: "og:title",
        content: "ICHHA — An experience beyond imagination",
      },
      {
        property: "og:description",
        content:
          "Four lives. Four stories. One game that trades time for experience.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("fx");
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const handleOpen = () => {
    setEntered(true);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(() => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant" as ScrollBehavior,
      });
    });
  };

  return (
    <AdminProvider>
      <main className="overflow-x-clip bg-night text-ivory">
        <IntroCurtain onOpen={handleOpen} />
        <Programme visible={entered} />
        <Hero entered={entered} />
        <Series />
        <ActDivider className="bg-night py-4 sm:py-6" />
        <Episodes />
        <Characters />
        <Mood />
        <Technical />
        <DirectorNotes />
        <Ending />
        <AdminUI />
      </main>
    </AdminProvider>
  );
}
