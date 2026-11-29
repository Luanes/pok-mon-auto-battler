import type { DragEvent } from "react";
import type { Loc } from "@/game/state";

/** Use only the GIF pixels, never the browser's snapshot of the tilted panel. */
export function startUnitDrag(event: DragEvent<HTMLElement>, loc: Loc) {
  document.querySelectorAll(".unit-drag-preview").forEach((preview) => preview.remove());
  event.dataTransfer.setData("text/plain", JSON.stringify(loc));
  event.dataTransfer.effectAllowed = "move";
  const image =
    event.currentTarget.querySelector("img") ??
    event.currentTarget.parentElement?.querySelector("img");
  if (!image?.complete || !image.naturalWidth) return;
  const canvas = document.createElement("canvas");
  const size = Math.round(image.getBoundingClientRect().width);
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.imageSmoothingEnabled = false;
  const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
  canvas.className = "unit-drag-preview";
  document.body.appendChild(canvas);
  event.dataTransfer.setDragImage(canvas, size / 2, size / 2);
  const cleanup = () => {
    canvas.remove();
    document.removeEventListener("dragend", cleanup, true);
    document.removeEventListener("drop", cleanup, true);
  };
  document.addEventListener("dragend", cleanup, true);
  document.addEventListener("drop", cleanup, true);
}