/** One skill shape per evolution line. Names and elements stay with each form; the final form decides the delivery, and earlier forms are the smaller version of it. */

export type SpellElement =
  "fire" | "water" | "ice" | "lightning" | "wind" | "nature" | "poison" | "metal" | "evil" | "holy";
export type Delivery =
  | "projectile"
  | "barrage"
  | "nova"
  | "wave"
  | "geyser"
  | "cloud"
  | "rift"
  | "chain"
  | "pierce"
  | "beam"
  | "cone"
  | "dash"
  | "slam"
  | "smite"
  | "rain"
  | "fissure"
  | "aura";
export type SpellShape = "orb" | "spear" | "dart" | "shuriken";

export interface SpellOverride {
  shape?: SpellShape;
  size?: number;
  speed?: number;
  rate?: number;
  spin?: number;
  swirl?: boolean;
  from?: "sky" | "caster";
  arc?: number;
  ease?: string;
  stagger?: number;
  hits?: number;
  count?: number;
  radius?: number;
  width?: number;
  jumps?: number;
  heal?: number;
  dur?: number;
  time?: number;
}

export type SpellSpec = [
  name: string,
  element: SpellElement,
  delivery: Delivery,
  overrides?: SpellOverride,
];

export const SPELL_LINES: SpellSpec[][] = [
  [
    ["Bubble Blow", "water", "projectile", { size: 20 }],
    ["Pepper Breath", "fire", "projectile", { speed: 1200 }],
    ["Nova Blast", "fire", "projectile", { size: 40, ease: "power1.in" }],
  ],
  [
    ["Bubble Blow", "ice", "beam"],
    ["Blue Blaster", "ice", "beam"],
    ["Howling Blaster", "ice", "beam"],
  ],
  [
    ["Seed Shot", "nature", "barrage", { shape: "dart" }],
    ["Poison Ivy", "nature", "barrage", { shape: "dart" }],
    ["Needle Spray", "nature", "barrage", { shape: "dart" }],
  ],
  [
    ["Bubble Blow", "wind", "smite"],
    ["Boom Bubble", "wind", "smite"],
    ["Hand of Fate", "holy", "smite"],
  ],
  [
    ["Sun Ray", "holy", "wave"],
    ["Corona Flame", "fire", "wave"],
    ["Flame Wave", "fire", "wave"],
  ],
  [
    ["Puppy Howl", "wind", "pierce"],
    ["Boom Boom Punch", "metal", "pierce"],
    ["Wolf Slash", "wind", "pierce"],
  ],
  [
    ["Little Blaze", "fire", "cone"],
    ["Pyro Sphere", "fire", "cone"],
    ["Pyro Blaster", "fire", "cone"],
  ],
  [
    ["Baby Flame", "fire", "beam"],
    ["V-Headbutt", "holy", "beam"],
    ["V-Breath Arrow", "holy", "beam"],
  ],
  [
    ["String Spit", "poison", "dash", { hits: 3 }],
    ["Silk Thread", "nature", "dash", { hits: 3 }],
    ["Spiking Finish", "metal", "dash", { hits: 3 }],
  ],
  [
    ["Gummy Burst", "nature", "barrage", { stagger: 0.04, size: 10 }],
    ["Bunny Blast", "wind", "barrage", { stagger: 0.04, size: 10 }],
    ["Gatling Arm", "metal", "barrage", { stagger: 0.04, size: 10 }],
  ],
  [
    ["Pup Charge", "metal", "rain", { shape: "spear" }],
    ["Metal Cannon", "metal", "rain", { shape: "spear" }],
    ["Metal Barrage", "metal", "rain", { shape: "spear" }],
  ],
  [
    ["Moon Glow", "holy", "rain", { shape: "dart" }],
    ["Moonlight Heal", "holy", "rain", { shape: "dart" }],
    ["Moonlight Arrows", "ice", "rain", { shape: "dart" }],
  ],
  [
    ["Kitty Beam", "holy", "chain"],
    ["Cat Punch", "holy", "chain"],
    ["Lightning Paw", "lightning", "chain"],
  ],
  [
    ["Choco Blast", "nature", "dash", { hits: 2 }],
    ["Blazing Ice", "ice", "dash", { hits: 2 }],
    ["Fierce Claw", "evil", "dash", { hits: 2 }],
  ],
  [
    ["Spiral Twister", "wind", "wave"],
    ["Meteor Wing", "fire", "wave"],
    ["Wing Blade", "wind", "wave"],
  ],
  [
    ["Diamond Storm", "ice", "rain", { shape: "dart", count: 9 }],
    ["Fox-Tail Inferno", "fire", "rain", { shape: "dart", count: 9 }],
    ["Talisman Spell", "holy", "rain", { shape: "dart", count: 9 }],
  ],
  [
    ["Feather Strike", "wind", "wave"],
    ["Blast Rings", "fire", "wave"],
    ["Tempest Wing", "wind", "wave"],
  ],
  [
    ["Rolling Strike", "metal", "beam"],
    ["Tail Hammer", "metal", "beam"],
    ["Tablet Beam", "holy", "beam"],
  ],
  [
    ["Electric Shock", "lightning", "pierce"],
    ["Ice Arrow", "ice", "pierce"],
    ["Thunder Javelin", "lightning", "pierce"],
  ],
  [
    ["Pollen Puff", "nature", "barrage", { shape: "orb", size: 20, stagger: 0.09 }],
    ["Solar Beam", "holy", "barrage", { shape: "orb", size: 20, stagger: 0.09 }],
    ["Flower Cannon", "nature", "barrage", { shape: "orb", size: 20, stagger: 0.09 }],
  ],
  [
    ["Toxic Powder", "poison", "aura"],
    ["Veggie Tackle", "nature", "aura"],
    ["Spring Bloom", "nature", "aura"],
  ],
  [
    ["Rock Fist", "metal", "rain", { shape: "orb", size: 30, count: 8 }],
    ["Ice Spikes", "ice", "rain", { shape: "orb", size: 30, count: 8 }],
    ["Meteor Smash", "metal", "rain", { shape: "orb", size: 30, count: 8 }],
  ],
  [
    ["Poison Thread", "poison", "slam"],
    ["Cross Scissors", "metal", "slam"],
    ["Vajra Smash", "metal", "slam"],
  ],
  [
    ["Super Shocker", "lightning", "beam"],
    ["Electro Shocker", "lightning", "beam"],
    ["Horn Buster", "lightning", "beam"],
  ],
  [
    ["Poison Thread", "poison", "slam"],
    ["Scissor Claw", "metal", "slam"],
    ["Hell Crush", "evil", "slam"],
  ],
  [
    ["Beak Peck", "wind", "nova"],
    ["Petrifying Gaze", "nature", "nova"],
    ["Sonic Screech", "wind", "nova"],
  ],
  [
    ["Marching Fishes", "water", "slam"],
    ["Harpoon Torpedo", "water", "slam"],
    ["Vulcan Hammer", "water", "slam"],
  ],
  [
    ["Dark Bubble", "evil", "rift"],
    ["Dark Cocoon", "evil", "rift"],
    ["Hell Blast", "evil", "rift"],
  ],
  [
    ["Badda Boom", "fire", "nova"],
    ["Dark Flame", "evil", "nova"],
    ["Cry of Terror", "evil", "nova"],
  ],
  [
    ["Gear Spin", "metal", "pierce"],
    ["Missile Barrage", "metal", "pierce"],
    ["Spiral Sword", "metal", "pierce"],
  ],
  [
    ["Bubble Blow", "water", "geyser", { radius: 160 }],
    ["Sonic Wave", "water", "geyser", { radius: 160 }],
    ["Tidal Surge", "water", "geyser", { radius: 160 }],
  ],
  [
    ["Poison Spore", "poison", "barrage", { shape: "orb", size: 20, arc: 90, heal: 15 }],
    ["Wood Slam", "nature", "barrage", { shape: "orb", size: 20, arc: 90, heal: 15 }],
    ["Ghost Chaser", "evil", "barrage", { shape: "orb", size: 20, arc: 90, heal: 15 }],
  ],
  [
    ["Bubble Shot", "water", "wave"],
    ["Hydro Pressure", "water", "wave"],
    ["Forest Wave", "nature", "wave"],
  ],
  [
    ["Pico Darts", "evil", "pierce", { size: 30 }],
    ["Death Claw", "evil", "pierce", { size: 30 }],
    ["Desolation Claw", "evil", "pierce", { size: 30 }],
  ],
  [
    ["Claw Shot", "water", "dash", { hits: 2 }],
    ["Bubble Missile", "water", "dash", { hits: 2 }],
    ["Scorpion Strike", "poison", "dash", { hits: 2 }],
  ],
  [
    ["Candle Flame", "fire", "fissure"],
    ["Scorching Wave", "fire", "fissure"],
    ["Lava Burst", "fire", "fissure"],
  ],
  [
    ["Tadpole Bubble", "water", "slam"],
    ["Sonic Voice", "water", "slam"],
    ["Ribbit Stomp", "water", "slam"],
  ],
  [
    ["Snowball", "ice", "nova"],
    ["Subzero Ice Punch", "ice", "nova"],
    ["Frozen Thrash", "ice", "nova"],
  ],
  [
    ["Sludge Bomb", "poison", "rain"],
    ["Rotten Breath", "poison", "rain"],
    ["Garbage Toss", "poison", "rain"],
  ],
  [
    ["Dragon Fireball", "fire", "barrage", { stagger: 0.05 }],
    ["Spinning Needle", "wind", "barrage", { stagger: 0.05 }],
    ["Genocide Attack", "metal", "barrage", { stagger: 0.05 }],
  ],
  [
    ["Bubble Spit", "water", "cloud", { swirl: true }],
    ["Tentacle Whip", "water", "cloud", { swirl: true }],
    ["Black Typhoon", "evil", "cloud", { swirl: true }],
  ],
  [
    ["Wing Dive", "wind", "beam"],
    ["Cyclone Cut", "wind", "beam"],
    ["Blast Laser", "wind", "beam"],
  ],
  [
    ["Mud Bomb", "poison", "wave"],
    ["Love Serenade", "evil", "wave"],
    ["Heavy Metal Riff", "metal", "wave"],
  ],
  [
    ["Shady Smoke", "evil", "beam"],
    ["Smash Bomber", "metal", "beam"],
    ["Super Bean Cannon", "metal", "beam"],
  ],
  [
    ["Bone Club", "evil", "geyser"],
    ["Nightmare Syndrome", "evil", "geyser"],
    ["Genie Flame", "fire", "geyser"],
  ],
  [
    ["Nightmare Smog", "evil", "beam"],
    ["Tusk Crusher", "metal", "beam"],
    ["Skull Cannon", "evil", "beam"],
  ],
  [
    ["Beast King Fist", "holy", "pierce"],
    ["Heavy Fist", "holy", "pierce"],
    ["Saber Slash", "holy", "pierce"],
  ],
  [
    ["Water Shot", "water", "slam"],
    ["River Toss", "water", "slam"],
    ["Jumbo Rush", "water", "slam"],
  ],
  [
    ["Ink Spray", "evil", "pierce"],
    ["Dark Drop", "evil", "pierce"],
    ["Trident Strike", "water", "pierce"],
  ],
  [
    ["Sludge Splash", "poison", "smite"],
    ["Abduction Beam", "evil", "smite"],
    ["Rusty Hammer", "metal", "smite"],
  ],
  [
    ["Gallop Rush", "wind", "aura"],
    ["Fairy Dust", "holy", "aura"],
    ["Elder Blessing", "holy", "aura"],
  ],
  [
    ["Shell Fortress", "metal", "nova"],
    ["Long Neck Beam", "water", "nova"],
    ["Aqua Ring", "water", "nova"],
  ],
  [
    ["Star Shower", "holy", "pierce", { size: 32 }],
    ["Super Star Nova", "holy", "pierce", { size: 32 }],
    ["Eden Javelin", "holy", "pierce", { size: 32 }],
  ],
  [
    ["Hot Breath", "fire", "barrage", { shape: "orb", size: 22, stagger: 0.1 }],
    ["Triple Horn", "metal", "barrage", { shape: "orb", size: 22, stagger: 0.1 }],
    ["Cannon Barrage", "metal", "barrage", { shape: "orb", size: 22, stagger: 0.1 }],
  ],
  [
    ["Thunder Crash", "lightning", "nova"],
    ["Giro Tornado", "wind", "nova"],
    ["Static Burst", "lightning", "nova"],
  ],
  [
    ["Touch of Evil", "evil", "nova"],
    ["Crimson Lightning", "evil", "nova"],
    ["Venom Infuse", "poison", "nova"],
  ],
  [
    ["Dark Breath", "evil", "beam"],
    ["Dark Shot", "evil", "beam"],
    ["Infinity Cannon", "metal", "beam"],
  ],
  [
    ["Arrow Shot", "metal", "pierce", { width: 70 }],
    ["Vajra Storm", "lightning", "pierce", { width: 70, size: 40 }],
    ["Zanba Cleave", "metal", "pierce", { width: 70, size: 40 }],
  ],
  [
    ["Frozen Claw", "ice", "chain", { jumps: 5 }],
    ["Darkness Wave", "evil", "chain", { jumps: 5 }],
    ["Phantom Pain", "evil", "chain", { jumps: 5 }],
  ],
  [
    ["Dark Cloud", "evil", "barrage", { shape: "shuriken", spin: 16, size: 20, stagger: 0.08 }],
    ["Grim Scythe", "evil", "barrage", { shape: "shuriken", spin: 16, size: 20, stagger: 0.08 }],
    ["Trump Sword", "metal", "barrage", { shape: "shuriken", spin: 16, size: 20, stagger: 0.08 }],
  ],
  [
    ["Laser Shot", "metal", "slam"],
    ["Time Warp", "metal", "slam"],
    ["Puppet Pummel", "nature", "slam"],
  ],
  [
    ["Poison Web", "poison", "rift"],
    ["Web Prison", "poison", "rift"],
    ["Parasite Swarm", "poison", "rift"],
  ],
  [
    ["Thunder Ball", "lightning", "smite", { radius: 110, width: 90 }],
    ["Bandage Whip", "evil", "smite", { radius: 110, width: 90 }],
    ["Pyramid Power", "evil", "smite", { radius: 110, width: 90 }],
  ],
  [
    ["Gear Strike", "metal", "rain", { count: 14, size: 30 }],
    ["Nano Swarm", "metal", "rain", { count: 14, size: 30 }],
    ["Armageddon Blast", "evil", "rain", { count: 14, size: 30 }],
  ],
  [
    ["Desperado Blaster", "metal", "pierce", { width: 80, size: 46 }],
    ["Positron Laser", "holy", "pierce", { width: 80, size: 46 }],
    ["Omega Blade", "holy", "pierce", { width: 80, size: 46 }],
  ],
];
