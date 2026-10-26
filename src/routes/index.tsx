import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/game/Game";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Poké Tactics — Pokémon Auto-Battler" },
      { name: "description", content: "Build a Pokémon team, stack type bonuses and win auto-battles in this TFT-style strategy game." },
      { property: "og:title", content: "Poké Tactics — Pokémon Auto-Battler" },
      { property: "og:description", content: "Build a Pokémon team, stack type bonuses and win auto-battles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Game,
});
