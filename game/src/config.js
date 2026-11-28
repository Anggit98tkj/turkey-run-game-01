// Tunables for Turkey Run: Thanksgiving Escape. One place holds every number the
// world, the renderer and the screenshot autopilot share, so tuning the game means
// editing this file and nothing else.
export const FIELD = { width: 960, height: 540 };
export const GROUND_Y = 470;
export const STEP = 1 / 60;
export const BEST_KEY = 'turkey-run-best';

// The run is 1500 metres: farmyard, barn, then kitchen, then the forest means escape.
export const ESCAPE_DISTANCE = 1500;
export const STAGES = [
  { name: 'Farmyard', from: 0, to: 500 },
  { name: 'Barn', from: 500, to: 1000 },
  { name: 'Kitchen', from: 1000, to: 1500 },
];

export const LIVES = 3;
export const PLAYER = {
  x: 170,
  width: 54,
  height: 46,
  speed: 250,
  jumpSpeed: 620,
  gravity: 1700,
  dashSpeed: 520,
  dashSeconds: 0.22,
  invulnSeconds: 1.6,
};

export const FARMER = {
  width: 58,
  height: 78,
  // Gains on the turkey while it dawdles, falls behind while it dashes right.
  catchUp: 34,
  fallBehind: 150,
  startGap: 150,
};

export const HAZARDS = {
  knifeEvery: [1.15, 0.95, 0.75],
  knifeFall: [330, 380, 440],
  fenceEvery: [2.6, 2.2, 1.9],
  ovenEvery: [0, 0, 2.4],
  ovenBurnSeconds: 0.55,
};

export const PICKUPS = {
  cornEvery: 1.5,
  pumpkinEvery: 7,
  featherEvery: 11,
  cornPoints: 10,
  pumpkinPoints: 25,
};

// Chaining pickups pays off: grab another one while the window is open and the
// chain grows, each link after the first worth STREAK_BONUS points.
export const STREAK = {
  windowSeconds: 3,
  bonus: 5,
};

// A knife that sticks in the ground close to the turkey is a near miss: scary,
// but worth NEAR_MISS_BONUS points for the nerve.
export const NEAR_MISS = {
  bonus: 5,
  range: 80,
};

export const SPEEDS = {
  base: [150, 175, 200],
  perMetre: 0.02,
};
