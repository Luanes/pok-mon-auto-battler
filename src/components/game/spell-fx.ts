import gsap from "gsap";
import * as PIXI from "pixi.js";
import type { SpellElement, SpellShape } from "@/game/spell-roster";
import type { SpellVisual } from "@/game/moves";

const ADD = PIXI.BLEND_MODES.ADD;
const ELEMENTS: Record<
  SpellElement,
  {
    colors: number[];
    blend: PIXI.BLEND_MODES;
    coreBlend: PIXI.BLEND_MODES;
    core: number;
    rise: number;
    drag: number;
  }
> = {
  fire: {
    colors: [0xfff3c4, 0xffb020, 0xff5a0a, 0x7a1d05, 0x1a0a08],
    blend: ADD,
    coreBlend: ADD,
    core: 0xfff3c4,
    rise: 140,
    drag: 0.9,
  },
  water: {
    colors: [0xffffff, 0xa8ecff, 0x2aa8ff, 0x1357c9, 0x0a2260],
    blend: ADD,
    coreBlend: ADD,
    core: 0xffffff,
    rise: -320,
    drag: 0.95,
  },
  ice: {
    colors: [0xffffff, 0xd8f6ff, 0x8fd8ff, 0x3a8fd6, 0x0e2a5e],
    blend: ADD,
    coreBlend: ADD,
    core: 0xffffff,
    rise: -80,
    drag: 0.93,
  },
  lightning: {
    colors: [0xffffff, 0xfff7a8, 0xffd21f, 0xc77b00, 0x2a1a00],
    blend: ADD,
    coreBlend: ADD,
    core: 0xffffff,
    rise: 0,
    drag: 0.88,
  },
  wind: {
    colors: [0xffffff, 0xd8ffe8, 0x8be8c0, 0x3a9a86, 0x103a40],
    blend: ADD,
    coreBlend: ADD,
    core: 0xffffff,
    rise: 0,
    drag: 0.96,
  },
  nature: {
    colors: [0xf0ffb0, 0x9be85a, 0x3fa83a, 0x1d6b2e, 0x0a2210],
    blend: PIXI.BLEND_MODES.NORMAL,
    coreBlend: PIXI.BLEND_MODES.NORMAL,
    core: 0xe8ff8a,
    rise: -60,
    drag: 0.94,
  },
  poison: {
    colors: [0xeaff9a, 0xa6e83c, 0x3fa83a, 0x5b2a7a, 0x1a0f24],
    blend: PIXI.BLEND_MODES.NORMAL,
    coreBlend: PIXI.BLEND_MODES.NORMAL,
    core: 0xd7ff6a,
    rise: 50,
    drag: 0.94,
  },
  metal: {
    colors: [0xffffff, 0xe6edf4, 0xb0c0d0, 0x6a7888, 0x2a313a],
    blend: ADD,
    coreBlend: ADD,
    core: 0xffffff,
    rise: -420,
    drag: 0.9,
  },
  evil: {
    colors: [0xf0a8ff, 0xb23cff, 0x6a14b8, 0x2a0a45, 0x07030c],
    blend: PIXI.BLEND_MODES.NORMAL,
    coreBlend: PIXI.BLEND_MODES.NORMAL,
    core: 0x0a0412,
    rise: 30,
    drag: 0.94,
  },
  holy: {
    colors: [0xffffff, 0xfff2b0, 0xffd35a, 0xd9902f, 0x3a2208],
    blend: ADD,
    coreBlend: ADD,
    core: 0xffffff,
    rise: 80,
    drag: 0.94,
  },
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sec = (t: number) => Math.max(0.08, t);
const chargeFor = (t: number) => sec(t);

export class SpellActor {
  r = 28;
  ox = 0;
  oy = 0;
  constructor(
    readonly uid: string,
    private motion: HTMLElement,
    private anchor: HTMLElement,
    private canvas: HTMLElement,
  ) {}
  private center(node: HTMLElement) {
    const b = node.getBoundingClientRect();
    const c = this.canvas.getBoundingClientRect();
    return { x: b.left + b.width / 2 - c.left, y: b.top + b.height * 0.62 - c.top };
  }
  get origin() {
    return this.center(this.anchor);
  }
  get home() {
    return this.origin;
  }
  get x() {
    return this.origin.x + this.ox;
  }
  set x(v: number) {
    this.ox = v - this.origin.x;
    this.apply();
  }
  get y() {
    return this.origin.y + this.oy;
  }
  set y(v: number) {
    this.oy = v - this.origin.y;
    this.apply();
  }
  apply() {
    gsap.set(this.motion, { x: this.ox, y: this.oy });
  }
  release(duration = 0.18) {
    const ox = this.ox,
      oy = this.oy;
    const state = { t: 0 };
    gsap.to(state, {
      t: 1,
      duration,
      ease: "power2.out",
      onUpdate: () => {
        this.ox = ox * (1 - state.t);
        this.oy = oy * (1 - state.t);
        this.apply();
      },
    });
  }
  flash(color: number) {
    this.motion.style.setProperty("--spell-flash", `#${color.toString(16).padStart(6, "0")}`);
    this.motion.classList.add("spell-flash");
    gsap.delayedCall(0.22, () => this.motion.classList.remove("spell-flash"));
  }
  reset() {
    this.ox = 0;
    this.oy = 0;
    gsap.set(this.motion, { x: 0, y: 0 });
    this.motion.classList.remove("spell-flash");
  }
}

type Pt = { x: number; y: number };
type Cast = { caster: SpellActor; target: SpellActor; enemies: SpellActor[]; w: number; h: number };

function muzzle(from: SpellActor, to: Pt): Pt {
  const dx = to.x - from.x,
    dy = to.y - from.y,
    d = Math.hypot(dx, dy) || 1;
  return { x: from.x + (dx / d) * 16, y: from.y + (dy / d) * 16 };
}
function toward(a: Pt, b: Pt, gap: number): Pt {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy) || 1;
  return { x: b.x - (dx / d) * gap, y: b.y - (dy / d) * gap };
}
function aim(from: Pt, to: Pt, w: number, h: number) {
  const dx = to.x - from.x,
    dy = to.y - from.y,
    d = Math.hypot(dx, dy) || 1;
  const ux = dx / d,
    uy = dy / d,
    reach = Math.hypot(w, h) + 40;
  return { ux, uy, end: { x: from.x + ux * reach, y: from.y + uy * reach } };
}

export function mountSpells(host: HTMLElement) {
  const app = new PIXI.Application({
    width: host.clientWidth || 640,
    height: host.clientHeight || 480,
    backgroundAlpha: 0,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  });
  host.appendChild(app.view as HTMLCanvasElement);
  const fx = new PIXI.Container();
  app.stage.addChild(fx);
  const glow = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    if (!g) return PIXI.Texture.WHITE;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return PIXI.Texture.from(c);
  })();
  const actors = new Set<SpellActor>();
  const tweens: gsap.core.Tween[] = [];
  const track = (tween: gsap.core.Tween) => {
    tweens.push(tween);
    return tween;
  };
  const later = (time: number, fn: () => void) => track(gsap.delayedCall(time, fn));

  type Particle = {
    s: PIXI.Sprite;
    age: number;
    life: number;
    vx: number;
    vy: number;
    rise: number;
    drag: number;
    size0: number;
    size1: number;
    colors: number[];
  };
  const particles: Particle[] = [];
  const colorAt = (colors: number[], t: number) => {
    const f = t * (colors.length - 1),
      i = Math.min(Math.floor(f), colors.length - 2),
      k = f - i,
      a = colors[i],
      b = colors[i + 1];
    return (
      (Math.round(lerp(a >> 16, b >> 16, k)) << 16) |
      (Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k)) << 8) |
      Math.round(lerp(a & 255, b & 255, k))
    );
  };
  const emit = (
    x: number,
    y: number,
    o: {
      blend: PIXI.BLEND_MODES;
      life: number;
      vx?: number;
      vy?: number;
      rise: number;
      drag: number;
      size0: number;
      size1: number;
      colors: number[];
    },
  ) => {
    if (particles.length > 3500) return;
    const s = new PIXI.Sprite(glow);
    s.anchor.set(0.5);
    s.blendMode = o.blend;
    s.position.set(x, y);
    fx.addChild(s);
    particles.push({
      s,
      age: 0,
      life: o.life,
      vx: o.vx || 0,
      vy: o.vy || 0,
      rise: o.rise,
      drag: o.drag,
      size0: o.size0,
      size1: o.size1,
      colors: o.colors,
    });
  };
  const puff = (
    el: SpellElement,
    x: number,
    y: number,
    o: {
      life: number;
      vx?: number;
      vy?: number;
      rise?: number;
      drag?: number;
      size0: number;
      size1: number;
    },
  ) => {
    const E = ELEMENTS[el];
    emit(x, y, {
      colors: E.colors,
      blend: E.blend,
      rise: o.rise ?? E.rise,
      drag: o.drag ?? E.drag,
      ...o,
    });
  };
  const ticker = (delta: number) => {
    const d = Math.min(delta / 60, 0.05);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += d;
      if (p.age >= p.life) {
        p.s.destroy();
        particles.splice(i, 1);
        continue;
      }
      const t = p.age / p.life;
      p.vy -= p.rise * d;
      p.vx *= p.drag ** (d * 60);
      p.vy *= p.drag ** (d * 60);
      p.s.x += p.vx * d;
      p.s.y += p.vy * d;
      p.s.scale.set(lerp(p.size0, p.size1, t) / 64);
      p.s.alpha = 1 - t * t;
      p.s.tint = colorAt(p.colors, t);
    }
  };
  app.ticker.add(ticker);

  const glowAt = (x: number, y: number, color: number, size: number, dur = 0.25) => {
    const s = new PIXI.Sprite(glow);
    s.anchor.set(0.5);
    s.position.set(x, y);
    s.blendMode = ADD;
    s.tint = color;
    s.width = s.height = size;
    fx.addChild(s);
    track(gsap.to(s, { alpha: 0, duration: sec(dur), onComplete: () => s.destroy() }));
  };
  const ring = (x: number, y: number, color: number, r0: number, r1: number, dur = 0.4, w = 6) => {
    const g = new PIXI.Graphics();
    g.position.set(x, y);
    g.blendMode = ADD;
    fx.addChild(g);
    const state = { r: r0, a: 1 };
    track(
      gsap.to(state, {
        r: r1,
        a: 0,
        duration: sec(dur),
        ease: "power2.out",
        onUpdate() {
          g.clear()
            .lineStyle(w * state.a + 1, color, state.a)
            .drawCircle(0, 0, state.r);
        },
        onComplete: () => g.destroy(),
      }),
    );
  };
  const marker = (x: number, y: number, r: number, color: number, dur: number) => {
    const g = new PIXI.Graphics();
    g.position.set(x, y);
    g.beginFill(color, 0.16).lineStyle(2, color, 0.7).drawCircle(0, 0, r).endFill();
    fx.addChildAt(g, 0);
    track(gsap.from(g.scale, { x: 0.3, y: 0.3, duration: sec(dur), ease: "power2.out" }));
    track(gsap.to(g, { alpha: 0, duration: 0.2, delay: sec(dur), onComplete: () => g.destroy() }));
  };
  const slash = (x: number, y: number, color: number, len = 56, weight = 4) => {
    const g = new PIXI.Graphics();
    g.position.set(x, y);
    g.blendMode = ADD;
    fx.addChild(g);
    const a0 = rnd(0, Math.PI);
    for (const o of [0, 1.1]) {
      const a = a0 + o;
      g.lineStyle(weight, color, 1)
        .moveTo(-Math.cos(a) * len, -Math.sin(a) * len)
        .lineTo(Math.cos(a) * len, Math.sin(a) * len);
    }
    if (len >= 24) track(gsap.from(g.scale, { x: 0.2, y: 0.2, duration: 0.12 }));
    track(gsap.to(g, { alpha: 0, duration: 0.25, onComplete: () => g.destroy() }));
  };
  const bolt = (el: SpellElement, a: Pt, b: Pt) => {
    const E = ELEMENTS[el],
      g = new PIXI.Graphics();
    g.blendMode = ADD;
    fx.addChild(g);
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      nx = -(b.y - a.y) / d,
      ny = (b.x - a.x) / d,
      pts: Pt[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10,
        off = i === 0 || i === 10 ? 0 : rnd(-16, 16);
      pts.push({ x: lerp(a.x, b.x, t) + nx * off, y: lerp(a.y, b.y, t) + ny * off });
    }
    const draw = (w: number, col: number, al: number) => {
      g.lineStyle(w, col, al).moveTo(pts[0].x, pts[0].y);
      pts.forEach((p) => g.lineTo(p.x, p.y));
    };
    draw(10, E.colors[2], 0.35);
    draw(4, E.colors[1], 0.9);
    draw(1.5, E.colors[0], 1);
    for (let i = 0; i < 10; i++) {
      const t = Math.random();
      puff(el, lerp(a.x, b.x, t), lerp(a.y, b.y, t), {
        life: 0.45,
        vx: rnd(-30, 30),
        vy: rnd(-40, 10),
        size0: rnd(12, 22),
        size1: rnd(20, 34),
      });
    }
    track(gsap.to(g, { alpha: 0, duration: 0.35, onComplete: () => g.destroy() }));
  };
  const trail = (el: SpellElement, x: number, y: number, size: number) => {
    const j = () => rnd(-6, 6);
    if (el === "fire")
      puff(el, x + j(), y + j(), {
        life: rnd(0.4, 0.65),
        vx: rnd(-85, -35),
        vy: rnd(-25, 25),
        rise: 120,
        size0: size * 0.9,
        size1: 3,
      });
    else if (el === "water")
      puff(el, x + j(), y + j(), {
        life: rnd(0.3, 0.55),
        vx: rnd(-90, -20),
        vy: rnd(-50, 30),
        size0: size * 0.45,
        size1: 3,
      });
    else if (el === "poison")
      puff(el, x + j(), y + j(), {
        life: rnd(0.6, 0.95),
        vx: rnd(-40, -10),
        vy: rnd(-30, 10),
        rise: 60,
        size0: size * 0.7,
        size1: size * 1.3,
      });
    else if (el === "metal")
      puff(el, x + j(), y + j(), {
        life: rnd(0.2, 0.4),
        vx: rnd(-220, -40),
        vy: rnd(-90, 90),
        size0: 8,
        size1: 2,
      });
    else if (el === "evil")
      puff(el, x + j(), y + j(), {
        life: rnd(0.5, 0.8),
        vx: rnd(-50, -10),
        vy: rnd(-30, 30),
        size0: size * 0.9,
        size1: size * 0.35,
      });
    else if (el === "ice")
      puff(el, x + j(), y + j(), {
        life: rnd(0.35, 0.6),
        vx: rnd(-70, -10),
        vy: rnd(-30, 40),
        size0: size * 0.5,
        size1: 2,
      });
    else if (el === "lightning")
      puff(el, x + rnd(-14, 14), y + rnd(-14, 14), {
        life: rnd(0.12, 0.28),
        vx: rnd(-60, 60),
        vy: rnd(-60, 60),
        size0: size * 0.55,
        size1: 2,
        drag: 0.8,
      });
    else if (el === "wind") {
      const a = performance.now() / 60;
      puff(el, x + Math.cos(a) * size * 0.6, y + Math.sin(a) * size * 0.6, {
        life: 0.35,
        vx: -80,
        vy: 0,
        size0: size * 0.5,
        size1: 3,
      });
    } else if (el === "nature")
      puff(el, x + j(), y + j(), {
        life: rnd(0.5, 0.8),
        vx: rnd(-60, -10),
        vy: rnd(-20, 50),
        size0: size * 0.5,
        size1: 2,
      });
    else
      puff(el, x + j(), y + j(), {
        life: rnd(0.5, 0.85),
        vx: rnd(-30, -5),
        vy: -rnd(10, 60),
        size0: size * 0.6,
        size1: 2,
      });
  };
  const hitFx = (el: SpellElement, x: number, y: number, power = 1) => {
    const E = ELEMENTS[el],
      n = Math.round(40 * power),
      ang = () => rnd(0, Math.PI * 2);
    if (el === "fire") {
      glowAt(x, y, E.colors[1], 130 * power, 0.3);
      for (let i = 0; i < n; i++) {
        const a = ang(),
          sp = rnd(80, 380);
        puff(el, x, y, {
          life: rnd(0.5, 1),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size0: rnd(28, 48) * power,
          size1: 4,
        });
      }
      ring(x, y, E.colors[1], 10, 100 * power);
    } else if (el === "water") {
      glowAt(x, y, E.colors[1], 130 * power, 0.3);
      for (let i = 0; i < n; i++) {
        const a = ang(),
          sp = rnd(120, 420);
        puff(el, x, y, {
          life: rnd(0.5, 0.9),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 160,
          rise: -700,
          size0: rnd(10, 20) * power,
          size1: 3,
        });
      }
      ring(x, y, E.colors[1], 10, 90 * power);
    } else if (el === "poison") {
      for (let i = 0; i < n; i++) {
        const a = ang(),
          sp = rnd(60, 200);
        puff(el, x, y, {
          life: rnd(0.8, 1.4),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          rise: 40,
          size0: rnd(24, 44) * power,
          size1: rnd(50, 80) * power,
        });
      }
    } else if (el === "metal") {
      for (let i = 0; i < n; i++) {
        const a = ang(),
          sp = rnd(250, 700);
        puff(el, x, y, {
          life: rnd(0.25, 0.6),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size0: rnd(8, 14),
          size1: 2,
        });
      }
      slash(x, y, E.colors[0], 60 * power);
    } else if (el === "evil") {
      for (let i = 0; i < n; i++) {
        const a = ang(),
          r = rnd(60, 110);
        puff(el, x + Math.cos(a) * r, y + Math.sin(a) * r, {
          life: 0.28,
          vx: -Math.cos(a) * r * 3.4,
          vy: -Math.sin(a) * r * 3.4,
          size0: rnd(18, 30) * power,
          size1: 6,
          drag: 1,
          rise: 0,
        });
      }
      later(0.28, () => {
        for (let i = 0; i < n * 0.7; i++) {
          const a = ang(),
            sp = rnd(80, 320);
          puff(el, x, y, {
            life: rnd(0.5, 0.9),
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            size0: rnd(24, 40) * power,
            size1: 6,
          });
        }
        ring(x, y, E.colors[1], 10, 90 * power, 0.4);
      });
    } else if (el === "ice") {
      glowAt(x, y, E.colors[1], 130 * power, 0.3);
      for (let i = 0; i < n; i++) {
        const a = ang(),
          sp = rnd(120, 420);
        puff(el, x, y, {
          life: rnd(0.5, 0.9),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 80,
          rise: -500,
          size0: rnd(10, 20) * power,
          size1: 2,
        });
      }
      ring(x, y, E.colors[1], 10, 95 * power);
    } else if (el === "lightning") {
      for (let i = 0; i < 4; i++) {
        const a = ang(),
          r = rnd(60, 110) * power;
        bolt(el, { x, y }, { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r });
      }
      for (let i = 0; i < n * 0.5; i++) {
        const a = ang(),
          sp = rnd(150, 500);
        puff(el, x, y, {
          life: rnd(0.2, 0.4),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size0: rnd(8, 14),
          size1: 2,
          drag: 0.85,
        });
      }
    } else if (el === "wind") {
      for (let i = 0; i < 2; i++)
        ring(x, y, E.colors[1], 10, (80 + i * 40) * power, 0.4 + i * 0.12, 5);
      for (let i = 0; i < n; i++) {
        const a = ang(),
          sp = rnd(120, 360);
        puff(el, x, y, {
          life: rnd(0.4, 0.7),
          vx: -Math.sin(a) * sp + Math.cos(a) * sp * 0.4,
          vy: Math.cos(a) * sp + Math.sin(a) * sp * 0.4,
          size0: rnd(14, 24) * power,
          size1: 3,
        });
      }
    } else if (el === "nature") {
      glowAt(x, y, E.colors[1], 130 * power, 0.3);
      for (let i = 0; i < n; i++) {
        const a = ang(),
          sp = rnd(80, 300);
        puff(el, x, y, {
          life: rnd(0.6, 1),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 120,
          rise: -400,
          size0: rnd(12, 22) * power,
          size1: 4,
        });
      }
      ring(x, y, E.colors[1], 10, 85 * power);
    } else {
      glowAt(x, y, E.colors[0], 200 * power, 0.35);
      for (let i = 0; i < n; i++)
        puff(el, x + rnd(-24, 24), y + rnd(-10, 20), {
          life: rnd(0.5, 0.9),
          vx: rnd(-30, 30),
          vy: -rnd(150, 420),
          rise: 100,
          size0: rnd(14, 28) * power,
          size1: 3,
        });
      ring(x, y, E.colors[1], 10, 110 * power, 0.5, 8);
    }
  };
  let report = (_uid: string) => {};
  const impact = (
    s: SpellVisual,
    actor: SpellActor,
    power = 1,
    tell: (uid: string) => void = () => {},
  ) => {
    hitFx(s.el, actor.x, actor.y, (s.power || 1) * power);
    actor.flash(ELEMENTS[s.el].colors[1]);
    tell(actor.uid);
  };

  const makeProj = (shape: SpellShape, el: SpellElement, size: number) => {
    const E = ELEMENTS[el],
      c = new PIXI.Container(),
      halo = new PIXI.Sprite(glow);
    halo.anchor.set(0.5);
    halo.blendMode = ADD;
    halo.tint = E.colors[2];
    if (shape === "orb") {
      const core = new PIXI.Sprite(glow);
      core.anchor.set(0.5);
      core.blendMode = E.coreBlend;
      core.tint = E.core;
      halo.width = halo.height = size * 2.6;
      halo.alpha = 0.85;
      core.width = core.height = size;
      c.addChild(halo, core);
    } else {
      halo.width = halo.height = size * 2.4;
      halo.alpha = 0.6;
      c.addChild(halo);
      const g = new PIXI.Graphics();
      let pts: number[];
      if (shape === "shuriken") {
        pts = [];
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4,
            r = i % 2 ? size * 0.28 : size * 0.85;
          pts.push(Math.cos(a) * r, Math.sin(a) * r);
        }
      } else if (shape === "spear")
        pts = [size * 1.5, 0, size * 0.1, -size * 0.22, -size * 1.1, 0, size * 0.1, size * 0.22];
      else
        pts = [size * 1.1, 0, -size * 0.4, -size * 0.28, -size * 0.9, 0, -size * 0.4, size * 0.28];
      g.beginFill(E.colors[1]).lineStyle(2, 0xffffff, 0.9).drawPolygon(pts).endFill();
      c.addChild(g);
    }
    return { node: c, halo, base: halo.scale.x };
  };
  const fly = (
    proj: ReturnType<typeof makeProj>,
    s: SpellVisual,
    from: Pt,
    to: Pt,
    o: { rotate?: boolean; arc?: number; onFrame?: (p: Pt) => void; onEnd?: () => void } = {},
  ) => {
    proj.node.position.set(from.x, from.y);
    fx.addChild(proj.node);
    const d = Math.hypot(to.x - from.x, to.y - from.y),
      ang = Math.atan2(to.y - from.y, to.x - from.x),
      px = -Math.sin(ang),
      py = Math.cos(ang);
    if (o.rotate) proj.node.rotation = ang;
    const state = { t: 0 };
    track(
      gsap.to(state, {
        t: 1,
        duration: Math.max(d / (s.speed || 900), 0.28),
        ease: s.ease || "none",
        onUpdate() {
          const off = o.arc ? Math.sin(state.t * Math.PI) * o.arc : 0;
          proj.node.position.set(
            lerp(from.x, to.x, state.t) + px * off,
            lerp(from.y, to.y, state.t) + py * off,
          );
          if (s.spin) proj.node.rotation += s.spin * 0.016;
          proj.halo.scale.set(proj.base * rnd(0.92, 1.08));
          trail(s.el, proj.node.x, proj.node.y, s.size || 20);
          o.onFrame?.(proj.node);
        },
        onComplete() {
          proj.node.destroy({ children: true });
          o.onEnd?.();
        },
      }),
    );
  };
  let castScale = 1;
  const charge = (el: SpellElement, at: Pt, time: number, radius: number, next: () => void) => {
    const scale = castScale;
    const state = { t: 0 };
    track(
      gsap.to(state, {
        t: 1,
        duration: chargeFor(time),
        ease: "none",
        onComplete: next,
        onUpdate() {
          const sparks = Math.max(1, Math.round(5 * scale));
          for (let i = 0; i < sparks; i++) {
            const a = rnd(0, Math.PI * 2),
              r = radius * scale * rnd(0.6, 1.2);
            const px = at.x + Math.cos(a) * r,
              py = at.y + Math.sin(a) * r;
            puff(el, px, py, {
              life: 0.3,
              vx: (at.x - px) * 3,
              vy: (at.y - py) * 3,
              size0: 20 * scale,
              size1: 4 * scale,
              rise: 0,
              drag: 0.97,
            });
          }
        },
      }),
    );
  };

  const play = (s: SpellVisual, cast: Cast) => {
    const k = s.power || 1;
    castScale = k;
    const tell = report;
    const connect = (actor: SpellActor, power = 1) => impact(s, actor, power, tell);
    const { caster, target, enemies } = cast;
    const start = muzzle(caster, target);
    const cover = (origin: { x: number; y: number }) => {
      let far = 40 * Math.max(k, 0.6);
      for (const m of enemies) far = Math.max(far, Math.hypot(m.x - origin.x, m.y - origin.y) + 20);
      return far;
    };
    if (s.run === "projectile") {
      charge(s.el, start, s.charge, 36, () =>
        fly(
          makeProj(s.shape, s.el, s.size),
          s,
          muzzle(caster, target),
          toward(muzzle(caster, target), target, target.r),
          { rotate: s.shape !== "orb" && !s.spin, onEnd: () => connect(target) },
        ),
      );
    } else if (s.run === "barrage") {
      charge(s.el, start, s.charge, 36, () =>
        enemies.forEach((m, i) =>
          later(sec(i * s.stagger), () => {
            const sky = s.from === "sky";
            const from = sky ? { x: m.x + rnd(-30, 30), y: m.y - 160 } : muzzle(caster, m);
            const to = sky ? { x: m.x, y: m.y } : toward(from, m, 24);
            if (sky) marker(m.x, m.y, 36, ELEMENTS[s.el].colors[1], 0.45);
            fly(makeProj(s.shape, s.el, s.size), s, from, to, {
              rotate: s.shape !== "orb" && !s.spin,
              arc: s.arc ? rnd(-s.arc, s.arc) : 0,
              onEnd: () => connect(m),
            });
          }),
        ),
      );
    } else if (s.run === "nova") {
      const far = Math.max(80, ...enemies.map((m) => Math.hypot(m.x - caster.x, m.y - caster.y)));
      charge(s.el, caster, s.charge, caster.r + 20, () => {
        ring(caster.x, caster.y, ELEMENTS[s.el].colors[1], 8 * k, far + 30, s.time, 4 + 6 * k);
        const state = { r: 0 };
        const hit = new Set<SpellActor>();
        track(
          gsap.to(state, {
            r: far + 20,
            duration: sec(s.time),
            ease: "power1.out",
            onUpdate() {
              for (let i = 0; i < Math.max(1, Math.round(4 * k)); i++) {
                const a = rnd(0, Math.PI * 2);
                puff(s.el, caster.x + Math.cos(a) * state.r, caster.y + Math.sin(a) * state.r, {
                  life: 0.4,
                  vx: Math.cos(a) * 80 * k,
                  vy: Math.sin(a) * 80 * k,
                  size0: 16 * k,
                  size1: 3 * k,
                });
              }
              enemies.forEach((m) => {
                if (!hit.has(m) && Math.hypot(m.x - caster.x, m.y - caster.y) <= state.r) {
                  hit.add(m);
                  connect(m);
                }
              });
            },
          }),
        );
      });
    } else if (s.run === "wave") {
      const dir = aim(caster, target, cast.w, cast.h);
      const reach = Math.max(
        120,
        ...enemies.map((m) => (m.x - caster.x) * dir.ux + (m.y - caster.y) * dir.uy),
      );
      charge(s.el, start, s.charge, 36, () => {
        const state = { t: 0 };
        const hit = new Set<SpellActor>();
        track(
          gsap.to(state, {
            t: reach + 40,
            duration: sec((reach + 40) / (s.speed || 650)),
            ease: "none",
            onUpdate() {
              const x = caster.x + dir.ux * state.t,
                y = caster.y + dir.uy * state.t;
              for (let i = 0; i < Math.max(1, Math.round(5 * k)); i++) {
                const side = rnd(-90, 90) * k;
                puff(s.el, x - dir.uy * side, y + dir.ux * side, {
                  life: 0.45,
                  vx: dir.ux * rnd(40, 140),
                  vy: dir.uy * rnd(40, 140),
                  size0: rnd(14, 26) * k,
                  size1: 4 * k,
                });
              }
              enemies.forEach((m) => {
                const along = (m.x - caster.x) * dir.ux + (m.y - caster.y) * dir.uy;
                if (!hit.has(m) && state.t >= along) {
                  hit.add(m);
                  connect(m);
                }
              });
            },
          }),
        );
      });
    } else if (s.run === "geyser" || s.run === "slam" || s.run === "smite" || s.run === "rain") {
      charge(s.el, s.run === "slam" ? caster : start, s.charge, 36, () => {
        if (s.run === "slam") {
          marker(target.x, target.y, 48 * k, ELEMENTS[s.el].colors[1], 0.35);
          const from = { x: caster.x, y: caster.y },
            land = toward(caster, target, target.r + caster.r * 0.4),
            state = { t: 0 };
          track(
            gsap.to(state, {
              t: 1,
              duration: 0.28,
              ease: "none",
              onUpdate() {
                caster.x = lerp(from.x, land.x, state.t);
                caster.y = lerp(from.y, land.y, state.t) - Math.sin(state.t * Math.PI) * 70;
                trail(s.el, caster.x, caster.y, s.size);
              },
              onComplete() {
                enemies.forEach((m) => connect(m, m === target ? 1 : 0.7));
                ring(target.x, target.y, ELEMENTS[s.el].colors[1], 8 * k, cover(target), 0.35, 6);
                caster.release(0.22);
              },
            }),
          );
          return;
        }
        if (s.run === "rain") {
          const area = cover(target);
          for (let i = 0; i < s.count; i++)
            later(sec(i * s.stagger), () => {
              const p = {
                x: target.x + rnd(-1, 1) * area,
                y: target.y + rnd(-0.7, 0.7) * area,
              };
              fly(
                makeProj(s.shape, s.el, s.size * 0.7),
                s,
                { x: p.x + rnd(-20, 20), y: p.y - 140 },
                p,
                {
                  rotate: s.shape !== "orb" && !s.spin,
                  onEnd: () => {
                    hitFx(s.el, p.x, p.y, 0.6);
                    if (i === 0) enemies.forEach((m) => connect(m, 0.7));
                  },
                },
              );
            });
          return;
        }
        marker(
          target.x,
          target.y,
          (s.run === "smite" ? 34 : 52) * k,
          ELEMENTS[s.el].colors[1],
          0.35,
        );
        later(0.16, () => {
          if (s.run === "smite" && s.el === "lightning") {
            for (let i = 0; i < 3; i++)
              bolt(s.el, { x: target.x + rnd(-24, 24), y: target.y - 180 }, target);
          } else if (s.run === "smite") {
            const g = new PIXI.Graphics();
            g.blendMode = ADD;
            fx.addChild(g);
            const state = { p: 0 };
            track(
              gsap.to(state, {
                p: 1,
                duration: 0.28,
                onUpdate() {
                  const w = (s.width || 36) * (1 - state.p * 0.6),
                    al = 1 - state.p;
                  g.clear()
                    .beginFill(ELEMENTS[s.el].colors[1], 0.55 * al)
                    .drawRect(target.x - w * 0.4, target.y - 180, w * 0.8, 180)
                    .endFill();
                },
                onComplete: () => g.destroy(),
              }),
            );
          } else {
            for (let i = 0; i < Math.max(4, Math.round(16 * k)); i++)
              puff(s.el, target.x + rnd(-20, 20) * k, target.y, {
                life: 0.5,
                vx: rnd(-30, 30),
                vy: -rnd(180, 420) * k,
                size0: rnd(12, 22) * k,
                size1: 4 * k,
              });
          }
          ring(target.x, target.y, ELEMENTS[s.el].colors[1], 8 * k, cover(target), 0.3, 6);
          enemies.forEach((m) => connect(m, m === target ? 1 : 0.7));
        });
      });
    } else if (s.run === "cloud") {
      charge(s.el, start, s.charge, 36, () =>
        fly(makeProj(s.shape, s.el, s.size), s, muzzle(caster, target), target, {
          arc: -70,
          onEnd() {
            hitFx(s.el, target.x, target.y, 1);
            const area = cover(target);
            const state = { t: 0 };
            track(
              gsap.to(state, {
                t: 1,
                duration: sec(Math.min(s.time, 2)),
                onUpdate() {
                  for (let i = 0; i < 2; i++) {
                    if (s.swirl) {
                      const a = performance.now() / 90,
                        r = area * rnd(0.45, 0.9);
                      puff(s.el, target.x + Math.cos(a) * r, target.y + Math.sin(a) * r * 0.4, {
                        life: 0.7,
                        vy: -rnd(40, 120),
                        size0: 16 * k,
                        size1: 28 * k,
                        rise: 0,
                      });
                    } else
                      puff(s.el, target.x + rnd(-1, 1) * area, target.y + rnd(-0.6, 0.6) * area, {
                        life: 0.8,
                        vy: -rnd(8, 30),
                        size0: 18 * k,
                        size1: 36 * k,
                      });
                  }
                },
              }),
            );
            enemies.forEach((m) => connect(m, 0.6));
          },
        }),
      );
    } else if (s.run === "rift") {
      charge(s.el, start, s.charge, 36, () => {
        const core = makeProj("orb", s.el, 48 * k);
        core.node.position.set(target.x, target.y);
        fx.addChild(core.node);
        const area = cover(target);
        const state = { t: 0 };
        track(
          gsap.to(state, {
            t: 1,
            duration: sec(Math.min(s.time, 1.4)),
            onUpdate() {
              for (let i = 0; i < 3; i++) {
                const a = rnd(0, Math.PI * 2),
                  r = rnd(area * 0.35, area),
                  cx = Math.cos(a),
                  cy = Math.sin(a);
                puff(s.el, target.x + cx * r, target.y + cy * r, {
                  life: 0.4,
                  vx: -cx * r * 2,
                  vy: -cy * r * 2,
                  size0: 14 * k,
                  size1: 4 * k,
                  rise: 0,
                  drag: 0.98,
                });
              }
            },
            onComplete() {
              core.node.destroy({ children: true });
              hitFx(s.el, target.x, target.y, 1.4);
              enemies.forEach((m) => connect(m));
            },
          }),
        );
      });
    } else if (s.run === "chain") {
      charge(s.el, start, s.charge, 36, () =>
        enemies.forEach((m, i) =>
          later(sec(i * s.hop), () => {
            const prev = i === 0 ? muzzle(caster, m) : enemies[i - 1];
            bolt(s.el, prev, m);
            connect(m, 0.8 ** i);
          }),
        ),
      );
    } else if (s.run === "pierce" || s.run === "fissure") {
      charge(s.el, start, s.charge, 36, () => {
        const from = muzzle(caster, target),
          ray = aim(from, target, cast.w, cast.h),
          hit = new Set<SpellActor>();
        if (s.run === "pierce") {
          fly(makeProj(s.shape, s.el, s.size), s, from, ray.end, {
            rotate: true,
            onFrame(p) {
              enemies.forEach((m) => {
                const along = (m.x - from.x) * ray.ux + (m.y - from.y) * ray.uy;
                const across = Math.abs((m.x - from.x) * ray.uy - (m.y - from.y) * ray.ux);
                const passed = (p.x - from.x) * ray.ux + (p.y - from.y) * ray.uy;
                if (!hit.has(m) && across < Math.max(8, s.width) && passed >= along - 8) {
                  hit.add(m);
                  connect(m);
                }
              });
            },
          });
        } else {
          const steps = 8;
          for (let i = 1; i <= steps; i++)
            later(sec(i * s.step), () => {
              const p = { x: from.x + ray.ux * i * 36, y: from.y + ray.uy * i * 36 };
              glowAt(p.x, p.y, ELEMENTS[s.el].colors[1], 50 * k, 0.25);
              for (let n = 0; n < Math.max(2, Math.round(6 * k)); n++)
                puff(s.el, p.x, p.y, {
                  life: 0.4,
                  vx: rnd(-30, 30),
                  vy: -rnd(80, 200) * k,
                  size0: 12 * k,
                  size1: 3 * k,
                });
              enemies.forEach((m) => {
                if (!hit.has(m) && Math.hypot(m.x - p.x, m.y - p.y) < 48) {
                  hit.add(m);
                  connect(m);
                }
              });
            });
        }
      });
    } else if (s.run === "beam" || s.run === "cone") {
      charge(s.el, start, s.charge, 36, () => {
        const from = muzzle(caster, target),
          ray = aim(from, target, cast.w, cast.h);
        if (s.run === "beam") {
          const g = new PIXI.Graphics();
          g.blendMode = ADD;
          fx.addChild(g);
          const state = { t: 0 };
          track(
            gsap.to(state, {
              t: 1,
              duration: sec(s.time),
              onUpdate() {
                const fade = state.t > 0.75 ? (1 - state.t) / 0.25 : 1,
                  w = Math.max(2, s.width * 0.45) * fade;
                const ex = lerp(from.x, ray.end.x, Math.min(1, state.t * 6)),
                  ey = lerp(from.y, ray.end.y, Math.min(1, state.t * 6));
                g.clear();
                [
                  [w * 2, ELEMENTS[s.el].colors[2], 0.3],
                  [w, ELEMENTS[s.el].colors[1], 0.75],
                  [w * 0.35, ELEMENTS[s.el].colors[0], 1],
                ].forEach(([lw, col, al]) =>
                  g
                    .lineStyle(lw as number, col as number, al as number)
                    .moveTo(from.x, from.y)
                    .lineTo(ex, ey),
                );
              },
              onComplete: () => g.destroy(),
            }),
          );
        } else {
          const state = { t: 0 };
          track(
            gsap.to(state, {
              t: 1,
              duration: sec(s.time),
              onUpdate() {
                const flames = Math.max(2, Math.round(8 * k));
                for (let i = 0; i < flames; i++) {
                  const d =
                      Math.atan2(target.y - from.y, target.x - from.x) + rnd(-s.spread, s.spread),
                    sp = rnd(800, 1500) * k;
                  puff(s.el, from.x, from.y, {
                    life: rnd(0.28, 0.42),
                    vx: Math.cos(d) * sp,
                    vy: Math.sin(d) * sp,
                    size0: rnd(10, 18) * k,
                    size1: rnd(34, 56) * k,
                    drag: 0.99,
                    rise: ELEMENTS[s.el].rise * 0.25 * k,
                  });
                }
              },
            }),
          );
        }
        enemies.forEach((m, i) => later(0.08 + i * 0.04, () => connect(m, 0.8)));
      });
    } else if (s.run === "dash") {
      charge(s.el, caster, s.charge, caster.r, () => {
        const land = toward(caster, target, target.r + 8);
        track(
          gsap.to(caster, {
            x: land.x,
            y: land.y,
            duration: Math.max(0.12, sec(s.dur)),
            ease: "power2.in",
            onUpdate: () => trail(s.el, caster.x, caster.y, s.size),
            onComplete() {
              for (let i = 0; i < s.hits; i++)
                later(i * 0.06, () => {
                  connect(target, 1 / s.hits);
                  slash(target.x, target.y, ELEMENTS[s.el].colors[0], 18 + 40 * k, 2 + 2 * k);
                });
              later(0.08 + s.hits * 0.06, () => caster.release(0.2));
            },
          }),
        );
      });
    } else if (s.run === "aura") {
      charge(s.el, caster, s.charge, caster.r + 16, () => {
        glowAt(caster.x, caster.y, ELEMENTS[s.el].colors[0], 160 * k, 0.4);
        ring(caster.x, caster.y, ELEMENTS[s.el].colors[1], 10 * k, 78 * k, 0.6, 6);
        caster.flash(ELEMENTS[s.el].colors[1]);
        const state = { t: 0 };
        track(
          gsap.to(state, {
            t: 1,
            duration: sec(s.time),
            onUpdate() {
              puff(s.el, caster.x + rnd(-18, 18), caster.y + rnd(0, 16), {
                life: 0.7,
                vx: rnd(-8, 8),
                vy: -rnd(40, 110),
                size0: 12 * k,
                size1: 3 * k,
                rise: 30,
              });
            },
          }),
        );
      });
    }
  };

  const cache = new WeakMap<HTMLElement, SpellActor>();
  return {
    resize() {
      app.renderer.resize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight));
    },
    clear() {
      tweens.splice(0).forEach((tween) => tween.kill());
      actors.forEach((actor) => actor.reset());
      particles.splice(0).forEach((p) => p.s.destroy());
      fx.removeChildren();
    },
    bind(motion: HTMLElement, anchor: HTMLElement, uid: string) {
      const found = cache.get(motion);
      if (found) return found;
      const actor = new SpellActor(uid, motion, anchor, host);
      cache.set(motion, actor);
      actors.add(actor);
      return actor;
    },
    play(
      visual: SpellVisual,
      caster: SpellActor,
      recipients: SpellActor[],
      target: SpellActor,
      onHit?: (uid: string) => void,
    ) {
      report = onHit ?? (() => {});
      play(visual, {
        caster,
        target,
        enemies: recipients.length ? recipients : [target],
        w: host.clientWidth,
        h: host.clientHeight,
      });
    },
    attack(
      visual: SpellVisual,
      from: SpellActor,
      to: SpellActor,
      melee: boolean,
      onHit?: (uid: string) => void,
    ) {
      const tell = onHit ?? (() => {});
      const small = {
        ...visual,
        size: Math.max(10, visual.size * 0.45),
        rate: 80,
        speed: 1100,
        spin: visual.spin,
      };
      if (melee) {
        const land = toward(from, to, to.r);
        const back = { x: from.x, y: from.y };
        track(
          gsap.to(from, {
            x: lerp(back.x, land.x, 0.35),
            y: lerp(back.y, land.y, 0.35),
            duration: 0.16,
            yoyo: true,
            repeat: 1,
            onRepeat: () => {
              slash(to.x, to.y, ELEMENTS[visual.el].colors[0], 11, 1.5);
              tell(to.uid);
            },
            onComplete: () => from.release(0.08),
          }),
        );
      } else {
        fly(
          makeProj(small.shape, small.el, small.size),
          small,
          muzzle(from, to),
          toward(muzzle(from, to), to, to.r),
          {
            rotate: small.shape !== "orb" && !small.spin,
            onEnd: () => {
              hitFx(small.el, to.x, to.y, 0.45);
              tell(to.uid);
            },
          },
        );
      }
    },
    destroy() {
      this.clear();
      app.ticker.remove(ticker);
      app.destroy(true, { children: true });
    },
  };
}
