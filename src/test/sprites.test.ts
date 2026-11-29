import { describe, expect, it } from "vitest";
import { spriteHitBox } from "@/components/game/sprite-sizing";

describe("board hit targets", () => {
  it("follows the visible creature instead of the empty sprite frame", () => {
    const frame = 82;
    const hit = spriteHitBox(1, 1, frame);
    expect(hit.width).toBeLessThan(frame * 0.6);
    expect(hit.height).toBeLessThan(frame * 0.6);
    expect(hit.top + hit.height).toBeCloseTo(frame, 0);
    expect(hit.left).toBeGreaterThan(0);
    expect(hit.left + hit.width).toBeLessThan(frame);
  });

  it("mirrors an enemy target the same way the sprite flips", () => {
    const frame = 82;
    const facing = spriteHitBox(1, 2, frame);
    const flipped = spriteHitBox(1, 2, frame, true);
    expect(flipped.top).toBe(facing.top);
    expect(flipped.width).toBe(facing.width);
    expect(flipped.left).not.toBe(facing.left);
    expect(flipped.left).toBeGreaterThanOrEqual(0);
    expect(flipped.left + flipped.width).toBeLessThanOrEqual(frame + 0.01);
  });
});
