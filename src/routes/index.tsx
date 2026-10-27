import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/game/Game";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Digi Tactics — Digimon Auto-Battler" },
      { name: "description", content: "Build a Digimon team, stack field bonuses and win auto-battles in this TFT-style strategy game." },
      { property: "og:title", content: "Digi Tactics — Digimon Auto-Battler" },
      { property: "og:description", content: "Build a Digimon team, stack field bonuses and win auto-battles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Game,
});
