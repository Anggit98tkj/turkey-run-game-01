// The run itself: the turkey flees right through farmyard, barn and kitchen while
// the farmer chases from the left, knives fall, fences block the ground and the
// kitchen floor burns. Reaching 1500 metres is escape; losing all lives is caught.
import { ESCAPE_DISTANCE, FARMER, FIELD, GROUND_Y, HAZARDS, LIVES, NEAR_MISS, PICKUPS, PLAYER, SPEEDS, STAGES, STREAK } from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_PICKUP = 8;
export const EVENT_NEAR_MISS = 16;
export const KIND_KNIFE = 'knife';
export const KIND_FENCE = 'fence';
export const KIND_OVEN = 'oven';
export const KIND_CORN = 'corn';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_FEATHER = 'feather';

function stageIndex(distance) {
  for (let index = 0; index < STAGES.length; index += 1) {
    if (distance < STAGES[index].to) return index;
  }
  return STAGES.length - 1;
}

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    lives: LIVES,
    stage: 0,
    over: false,
    escaped: false,
    player: { x: PLAYER.x, y: GROUND_Y - PLAYER.height, vy: 0, onGround: true, dash: 0, invuln: 0 },
    farmer: { x: PLAYER.x - FARMER.startGap, frame: 0 },
    items: [],
    burn: 0,
    scroll: 0,
    streak: 0,
    streakTimer: 0,
  };
  const timers = { knife: 0.8, fence: 1.8, oven: 2, corn: 0.7, pumpkin: 5, feather: 8 };

  function reset() {
    state.time = 0;
    state.distance = 0;
    state.score = 0;
    state.lives = LIVES;
    state.stage = 0;
    state.over = false;
    state.escaped = false;
    state.player.x = PLAYER.x;
    state.player.y = GROUND_Y - PLAYER.height;
    state.player.vy = 0;
    state.player.onGround = true;
    state.player.dash = 0;
    state.player.invuln = 0;
    state.farmer.x = PLAYER.x - FARMER.startGap;
    state.farmer.frame = 0;
    state.items.length = 0;
    state.burn = 0;
    state.scroll = 0;
    state.streak = 0;
    state.streakTimer = 0;
    timers.knife = 0.8;
    timers.fence = 1.8;
    timers.oven = 2;
    timers.corn = 0.7;
    timers.pumpkin = 5;
    timers.feather = 8;
  }

  function spawn(kind, x, y, extra = {}) {
    state.items.push({ kind, x, y, width: 26, height: 26, active: true, ...extra });
  }

  function overlaps(a, b, pad = 0) {
    return a.x + pad < b.x + b.width && a.x + a.width - pad > b.x && a.y + pad < b.y + b.height && a.y + a.height - pad > b.y;
  }

  function playerBox() {
    const p = state.player;
    return { x: p.x, y: p.y, width: PLAYER.width, height: PLAYER.height };
  }

  function hurt(events) {
    if (state.player.invuln > 0 || state.over) return events;
    state.lives -= 1;
    state.player.invuln = PLAYER.invulnSeconds;
    if (state.lives <= 0) {
      state.over = true;
      return events | EVENT_OVER;
    }
    return events | EVENT_HIT;
  }

  // Chaining pickups: each pickup inside the window lengthens the chain, and
  // every link after the first pays the streak bonus on top of its own points.
  function chainPickup() {
    if (state.streakTimer > 0) {
      state.streak += 1;
      state.score += STREAK.bonus;
    } else {
      state.streak = 1;
    }
    state.streakTimer = STREAK.windowSeconds;
  }

  // One fixed step. `move` is -1, 0 or 1, `jump` and `dash` are booleans,
  // `attract` keeps the title screen's world ambling without a player.
  function step(dt, move, jump, dash, attract = false) {
    if (state.over || state.escaped) return 0;
    let events = 0;
    const p = state.player;
    state.time += dt;
    const stage = stageIndex(state.distance);
    state.stage = stage;
    const runSpeed = SPEEDS.base[stage] + state.distance * SPEEDS.perMetre;

    // Steering and jumping.
    const speed = p.dash > 0 ? PLAYER.dashSpeed : PLAYER.speed;
    p.x = Math.min(FIELD.width - PLAYER.width - 8, Math.max(8, p.x + move * speed * dt));
    if (dash && p.dash <= 0 && p.onGround) p.dash = PLAYER.dashSeconds;
    if (p.dash > 0) p.dash -= dt;
    if (jump && p.onGround) {
      p.vy = -PLAYER.jumpSpeed;
      p.onGround = false;
    }
    p.vy += PLAYER.gravity * dt;
    p.y += p.vy * dt;
    if (p.y >= GROUND_Y - PLAYER.height) {
      p.y = GROUND_Y - PLAYER.height;
      p.vy = 0;
      p.onGround = true;
    }
    if (p.invuln > 0) p.invuln -= dt;
    if (state.streakTimer > 0) {
      state.streakTimer -= dt;
      if (state.streakTimer <= 0) state.streak = 0;
    }

    // Distance grows while the turkey runs right; dawdling lets the farmer close in.
    const advancing = attract ? 0.4 : p.x > FIELD.width * 0.45 ? 1 : 0.55;
    state.distance += (runSpeed * advancing * dt) / 50;
    state.scroll += runSpeed * advancing * dt;
    state.score += Math.floor(runSpeed * advancing * dt * 0.06);

    // The farmer: gains while the turkey dawdles, loses ground while it dashes.
    const gap = p.x - state.farmer.x;
    if (p.dash > 0 || p.x > FIELD.width * 0.6) state.farmer.x -= FARMER.fallBehind * dt;
    else state.farmer.x += FARMER.catchUp * dt;
    state.farmer.x = Math.min(p.x - 20, state.farmer.x);
    state.farmer.frame += dt * (4 + stage);
    if (gap < 26 && p.invuln <= 0) {
      state.farmer.x = p.x - FARMER.startGap;
      events = hurt(events);
    }

    // Spawning, paced per stage.
    timers.knife -= dt;
    if (timers.knife <= 0) {
      timers.knife = HAZARDS.knifeEvery[stage] * (0.7 + random() * 0.6);
      spawn(KIND_KNIFE, 60 + random() * (FIELD.width - 120), -60, { width: 16, height: 58, speed: HAZARDS.knifeFall[stage] * (0.9 + random() * 0.3) });
    }
    timers.fence -= dt;
    if (timers.fence <= 0) {
      timers.fence = HAZARDS.fenceEvery[stage] * (0.8 + random() * 0.5);
      spawn(KIND_FENCE, FIELD.width + 40, GROUND_Y - 44, { width: 34, height: 44, speed: runSpeed });
    }
    if (HAZARDS.ovenEvery[stage] > 0) {
      timers.oven -= dt;
      if (timers.oven <= 0) {
        timers.oven = HAZARDS.ovenEvery[stage] * (0.8 + random() * 0.5);
        spawn(KIND_OVEN, FIELD.width + 40, GROUND_Y - 26, { width: 74, height: 26, speed: runSpeed });
      }
    }
    timers.corn -= dt;
    if (timers.corn <= 0) {
      timers.corn = PICKUPS.cornEvery * (0.7 + random() * 0.6);
      spawn(KIND_CORN, FIELD.width + 40, random() < 0.5 ? GROUND_Y - 30 : GROUND_Y - 120, { width: 24, height: 24, speed: runSpeed });
    }
    timers.pumpkin -= dt;
    if (timers.pumpkin <= 0) {
      timers.pumpkin = PICKUPS.pumpkinEvery;
      spawn(KIND_PUMPKIN, FIELD.width + 40, GROUND_Y - 34, { width: 34, height: 30, speed: runSpeed });
    }
    timers.feather -= dt;
    if (timers.feather <= 0) {
      timers.feather = PICKUPS.featherEvery;
      spawn(KIND_FEATHER, FIELD.width + 40, GROUND_Y - 130, { width: 26, height: 22, speed: runSpeed });
    }

    // Movement and collisions.
    const box = playerBox();
    let onOven = false;
    for (let index = state.items.length - 1; index >= 0; index -= 1) {
      const item = state.items[index];
      if (!item.active) continue;
      if (item.kind === KIND_KNIFE) {
        item.y += item.speed * dt;
        if (item.y + item.height >= GROUND_Y) {
          // A knife sticks in the ground for a moment, then vanishes. The first
          // frame it sticks is the landing: if it lands close to a turkey on the
          // ground, that is a near miss, worth a small nerve bonus, once per knife.
          const justLanded = item.stuck === undefined;
          item.y = GROUND_Y - item.height;
          item.stuck = (item.stuck ?? 0.9) - dt;
          if (justLanded && !item.nearMissed && p.onGround) {
            const knifeCentre = item.x + item.width / 2;
            const centre = p.x + PLAYER.width / 2;
            if (Math.abs(knifeCentre - centre) <= NEAR_MISS.range) {
              item.nearMissed = true;
              state.score += NEAR_MISS.bonus;
              events |= EVENT_NEAR_MISS;
            }
          }
          if (item.stuck <= 0) item.active = false;
        }
      } else item.x -= (item.speed ?? runSpeed) * dt;
      if (item.x < -90 || item.y > FIELD.height + 40) {
        item.active = false;
        continue;
      }
      if (!overlaps(box, item, 6)) continue;
      if (item.kind === KIND_CORN) {
        item.active = false;
        state.score += PICKUPS.cornPoints;
        chainPickup();
        events |= EVENT_PICKUP;
      } else if (item.kind === KIND_PUMPKIN) {
        item.active = false;
        state.score += PICKUPS.pumpkinPoints;
        chainPickup();
        events |= EVENT_PICKUP;
      } else if (item.kind === KIND_FEATHER) {
        item.active = false;
        p.dash = PLAYER.dashSeconds + 0.35;
        state.score += PICKUPS.cornPoints;
        chainPickup();
        events |= EVENT_PICKUP;
      } else if (item.kind === KIND_FENCE) {
        if (p.onGround) {
          p.x = Math.max(8, p.x - 60);
          item.active = false;
          events = hurt(events);
        } else {
          item.active = false;
          state.score += 5;
        }
      } else if (item.kind === KIND_OVEN) {
        onOven = true;
      } else if (item.kind === KIND_KNIFE && item.y + item.height > box.y + 10) {
        item.active = false;
        events = hurt(events);
      }
    }
    if (onOven && p.onGround) {
      state.burn += dt;
      if (state.burn > HAZARDS.ovenBurnSeconds) {
        state.burn = 0;
        events = hurt(events);
      }
    } else {
      state.burn = 0;
    }
    state.items = state.items.filter((item) => item.active);

    if (state.distance >= ESCAPE_DISTANCE) {
      state.escaped = true;
      state.score += 500;
      return events | EVENT_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, step, reset };
}
