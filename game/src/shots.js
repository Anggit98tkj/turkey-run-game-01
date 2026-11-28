// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed time, steered by an autopilot, so the
// frame is what a short game really looks like and the same seed always gives the
// same frame. The play pilot dodges and jumps; the end pilot is hurried and
// never jumps a fence, so the farmer catches it.
import { FIELD, GROUND_Y, STEP } from './config.js';
import { EVENT_OVER, EVENT_ESCAPED, KIND_FENCE, KIND_KNIFE, KIND_OVEN } from './world.js';
import { SCREEN_OVER, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** The nearest falling knife above the turkey's lane, if any. */
function threatAbove(state) {
  const p = state.player;
  let nearest = null;
  for (const item of state.items) {
    if (!item.active || item.kind !== KIND_KNIFE) continue;
    if (item.y + item.height < p.y - 10) {
      if (nearest === null || item.y > nearest.y) nearest = item;
    }
  }
  return nearest;
}

/** A fence on the ground just ahead of the turkey. */
function fenceAhead(state, lookahead) {
  const p = state.player;
  for (const item of state.items) {
    if (!item.active || item.kind !== KIND_FENCE) continue;
    if (item.x > p.x && item.x - p.x < lookahead) return item;
  }
  return null;
}

/** The nearest pickup worth chasing. */
function nearestPickup(state) {
  const p = state.player;
  let best = null;
  for (const item of state.items) {
    if (!item.active) continue;
    if (item.kind !== KIND_KNIFE && item.kind !== KIND_FENCE && item.kind !== KIND_OVEN) {
      if (best === null || Math.abs(item.x - p.x) < Math.abs(best.x - p.x)) best = item;
    }
  }
  return best;
}

function autopilot(state, careful) {
  const p = state.player;
  const knife = threatAbove(state);
  const fence = fenceAhead(state, careful ? 130 : 60);
  const pickup = nearestPickup(state);
  let move = 1;
  let jump = false;
  if (fence && p.onGround) jump = true;
  if (knife) {
    const knifeCentre = knife.x + knife.width / 2;
    const centre = p.x + 27;
    if (Math.abs(knifeCentre - centre) < 70) move = knifeCentre > centre ? -1 : 1;
  } else if (pickup && careful) {
    const centre = p.x + 27;
    if (pickup.x + 13 < centre - 10) move = -1;
    else if (pickup.x + 13 > centre + 10) move = 1;
    else move = 0;
  }
  if (!careful) {
    // The hurried player never jumps and never chases food.
    jump = false;
    move = 1;
  }
  return { move, jump, dash: false };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0, false, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const careful = name === 'play';
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    const pilot = autopilot(world.state, careful);
    const events = world.step(STEP, pilot.move, pilot.jump, pilot.dash, false);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
  if (world.state.escaped) return { screen: SCREEN_ESCAPED, best: world.state.score };
  if (world.state.over) return { screen: SCREEN_OVER, best: world.state.score };
  return { screen: SCREEN_PLAY, best: world.state.score };
}
