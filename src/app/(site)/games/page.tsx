import { PageHero } from "@/components/site/ui";
import { GameCards } from "@/components/site/game-cards";

export const metadata = { title: "Games" };

export default function GamesPage() {
  return (
    <>
      <PageHero eyebrow="Game worlds" title="Many games. One community." sub="Explore the Dragon Up game catalogue. Official store links open outside this website." />
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-6">
        <GameCards />
      </section>
    </>
  );
}
