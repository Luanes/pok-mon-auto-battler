import type { DragEvent } from "react";
import type { Loc } from "@/game/state";
import { spriteGeometry } from "./sprite-sizing";

type DragPayload = Loc | { shop: number };

function boardSpriteFrame() {
  const slot = document.querySelector<HTMLElement>("[data-sprite-frame]");
  const frame = Number(slot?.dataset["spriteFrame"]);
  return Number.isFinite(frame) && frame > 0 ? frame : 82;
}

/** Draw the dragged Digimon at the size it has on the board, not the shop or bench thumbnail. */
export function startUnitDrag(
  event: DragEvent<HTMLElement>,
  payload: DragPayload,
  sprite: { id: number; star: number },
) {
  document.querySelectorAll(".unit-drag-preview").forEach((preview) => preview.remove());
  event.dataTransfer.setData("text/plain", JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "move";
  const image =
    event.currentTarget.querySelector("img") ??
    event.currentTarget.parentElement?.querySelector("img");
  if (!image?.complete || !image.naturalWidth) return;
  const frame = boardSpriteFrame();
  const geom = spriteGeometry(sprite.id, sprite.star, frame);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(geom.width));
  canvas.height = Math.max(1, Math.ceil(geom.height));
  const context = canvas.getContext("2d");
  if (!context) return;
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  canvas.className = "unit-drag-preview";
  document.body.appendChild(canvas);
  const hotX = Math.min(canvas.width, Math.max(0, frame / 2 - geom.left));
  const hotY = Math.min(canvas.height, Math.max(0, frame / 2 - geom.top));
  event.dataTransfer.setDragImage(canvas, hotX, hotY);
  const cleanup = () => {
    canvas.remove();
    document.removeEventListener("dragend", cleanup, true);
    document.removeEventListener("drop", cleanup, true);
  };
  document.addEventListener("dragend", cleanup, true);
  document.addEventListener("drop", cleanup, true);
}
