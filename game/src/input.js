// Keyboard and mouse input. Arrows or WASD steer the turkey, Space or a click
// jumps, Shift or a double click dashes, P pauses, M toggles sound, Enter or
// Space confirms on the title and end screens.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let lastClick = 0;

  function down(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    keys.add(event.key.toLowerCase());
    if (event.key === ' ' || event.key === 'Enter') actions |= ACTION_CONFIRM;
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') actions |= ACTION_PAUSE;
    if (event.key === 'm' || event.key === 'M') actions |= ACTION_MUTE;
  }

  function up(event) {
    keys.delete(event.key.toLowerCase());
  }

  function click() {
    const now = performance.now();
    actions |= ACTION_CONFIRM;
    if (now - lastClick < 320) keys.add('shift');
    lastClick = now;
  }

  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('mousedown', click);

  function held(...names) {
    return names.some((name) => keys.has(name));
  }

  return {
    // -1 left, 0 still, 1 right. Vertical steering is jump only: the turkey runs
    // on the ground and hops its dangers.
    direction() {
      if (held('arrowleft', 'a')) return -1;
      if (held('arrowright', 'd')) return 1;
      return 0;
    },
    jump() {
      return held(' ', 'arrowup', 'w');
    },
    dash() {
      return held('shift');
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      keys.delete('shift');
      return taken;
    },
  };
}
