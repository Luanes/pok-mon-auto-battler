/** Signature special move per evolution line (visual only; mechanics come from the ability). */
export type Fx = "fire" | "ice" | "thunder" | "water" | "leaf" | "dark" | "holy" | "steel" | "wind" | "poison" | "beam";

export interface Move {
  name: string;
  fx: Fx;
}

const M: Record<number, [string, Fx]> = {
  1: ["Pepper Breath", "fire"], 2: ["Blue Blaster", "ice"], 3: ["Poison Ivy", "leaf"], 4: ["Boom Bubble", "holy"],
  5: ["Corona Knuckle", "fire"], 6: ["Gaoh Rush", "wind"], 7: ["Pyro Sphere", "fire"], 8: ["V-mon Head", "beam"],
  9: ["Sticky Net", "leaf"], 10: ["Bunny Blast", "wind"], 11: ["Metal Cannon", "steel"], 12: ["Tear Shot", "water"],
  13: ["Cat Punch", "holy"], 14: ["Blazing Ice", "ice"], 15: ["Spiral Twister", "fire"], 16: ["Diamond Storm", "beam"],
  17: ["Feather Slash", "wind"], 18: ["Rolling Stone", "steel"], 19: ["Electric Shock", "thunder"], 20: ["Nectar Mist", "leaf"],
  21: ["Rain of Pollen", "leaf"], 22: ["Rock Fist", "steel"], 23: ["Poison Thread", "poison"], 24: ["Super Shocker", "thunder"],
  25: ["Electric Thread", "thunder"], 26: ["Inferno Tornado", "fire"], 27: ["Marching Fishes", "water"], 28: ["Bug Blaster", "dark"],
  29: ["Night of Fire", "dark"], 30: ["Spiral Sword", "steel"], 31: ["Slide Blizzard", "ice"], 32: ["Poison Powder", "poison"],
  33: ["Aqua Blaster", "water"], 34: ["Demon Darts", "dark"], 35: ["Scissor Claw", "water"], 36: ["Paraffin Shot", "fire"],
  37: ["Bubble Hiccup", "water"], 38: ["Snow Ball", "ice"], 39: ["Nume-Sludge", "poison"], 40: ["Genocide Attack", "thunder"],
  41: ["Party Time", "dark"], 42: ["Kick Thrash", "wind"], 43: ["Love Serenade", "dark"], 44: ["Smiley Bomb", "steel"],
  45: ["Pummel Whack", "dark"], 46: ["Mist Breath", "ice"], 47: ["Fist of the Beast King", "beam"], 48: ["Gold Hammer", "water"],
  49: ["Octopus Trap", "water"], 50: ["Matter Flinger", "poison"], 51: ["Holy Shot", "holy"], 52: ["Bubble Shower", "water"],
  53: ["Meteor Squall", "holy"], 54: ["Fire Breath", "fire"], 55: ["Thunder Knuckle", "thunder"], 56: ["Death Claw", "dark"],
  57: ["Fire Blast", "fire"], 58: ["Solar Ray", "holy"], 59: ["Frozen Claw", "ice"], 60: ["Hell's Hand", "dark"],
  61: ["Justice Bullet", "steel"], 62: ["Spider Thread", "poison"], 63: ["Thunder Cloud", "thunder"], 64: ["Twin Beam", "beam"],
  65: ["Desperado Blaster", "beam"],
};

export function moveOf(defId: number): Move {
  const m = M[defId];
  return m ? { name: m[0], fx: m[1] } : { name: "Digi Strike", fx: "beam" };
}
