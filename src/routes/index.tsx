import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { IntroCurtain } from "@/components/ichha/IntroCurtain";
import { Hero } from "@/components/ichha/Hero";
import { Programme } from "@/components/ichha/Programme";
import { ActDivider } from "@/components/ichha/Ornament";
import { Characters, Director, DirectorNotes, Ending, Episodes, Mood, Series, Technical } from "@/components/ichha/Acts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ICHHA — An experience beyond imagination" },
      { name: "description", content: "ICHHA: a Telugu anthology series about an experience-based game that turns fifteen minutes into fifteen hours of desire." },
      { property: "og:title", content: "ICHHA — An experience beyond imagination" },
      { property: "og:description", content: "Four lives. Four stories. One game that trades time for experience." },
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
  }, []);
  return (
    <main className="bg-night text-ivory">
      <IntroCurtain onOpen={() => setEntered(true)} />
      <Programme visible={entered} />
      <Hero entered={entered} />
      <Series />
      <ActDivider className="bg-night py-6" />
      <Episodes />
      <Characters />
      <Mood />
      <Technical />
      <DirectorNotes />
      <Director />
      <Ending />
    </main>
  );
}
