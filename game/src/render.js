// Every pixel the game shows, drawn with canvas paths: the turkey, the farmer,
// the farmyard, the barn and the kitchen, the HUD and the four screens. No image
// files, no fonts from the network: the only typeface is the system sans-serif.
import { ESCAPE_DISTANCE, FIELD, GROUND_Y, STAGES } from './config.js';
import { KIND_CORN, KIND_FEATHER, KIND_FENCE, KIND_KNIFE, KIND_OVEN, KIND_PUMPKIN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

const AUTUMN = { sky: ['#ffd98e', '#ffe9b8', '#f7e8c9'], grass: '#7fae4c', dirt: '#b98a4e' };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function drawBackground(stage, scroll, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, AUTUMN.sky[stage]);
    sky.addColorStop(1, '#fff3d6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, GROUND_Y);
    // Sun and slow clouds.
    ctx.fillStyle = '#ffcf4d';
    ctx.beginPath();
    ctx.arc(830, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((i * 340 + time * 6 - scroll * 0.05) % (FIELD.width + 220)) - 110;
      ctx.beginPath();
      ctx.ellipse(cx, 60 + i * 34, 52, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 0) {
      // Red barn and fence posts drifting past.
      ctx.fillStyle = '#b3402e';
      ctx.fillRect(70 - (scroll * 0.2 % 900), 300, 150, 170);
      ctx.fillStyle = '#7e2a1d';
      ctx.beginPath();
      ctx.moveTo(60 - (scroll * 0.2 % 900), 300);
      ctx.lineTo(145 - (scroll * 0.2 % 900), 250);
      ctx.lineTo(230 - (scroll * 0.2 % 900), 300);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      for (let x = -((scroll * 0.6) % 90); x < FIELD.width; x += 90) {
        ctx.fillRect(x, 428, 8, 42);
      }
      ctx.fillRect(0, 440, FIELD.width, 6);
      ctx.fillStyle = AUTUMN.grass;
      ctx.fillRect(0, GROUND_Y, FIELD.width, FIELD.height - GROUND_Y);
    } else if (stage === 1) {
      // Barn interior: planks, beams and hanging corn.
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(0, 0, FIELD.width, GROUND_Y);
      ctx.fillStyle = '#6f4520';
      for (let y = 40; y < GROUND_Y; y += 64) ctx.fillRect(0, y, FIELD.width, 5);
      ctx.fillStyle = '#5d3a1a';
      for (let x = 120; x < FIELD.width; x += 240) ctx.fillRect(x, 0, 18, GROUND_Y);
      ctx.fillStyle = '#e8b23a';
      for (let x = 200; x < FIELD.width; x += 260) {
        ctx.beginPath();
        ctx.ellipse(x, 120, 16, 26, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#d9b06a';
      ctx.fillRect(0, GROUND_Y, FIELD.width, FIELD.height - GROUND_Y);
    } else {
      // Kitchen: tiles, a window, the big oven range on the back wall.
      ctx.fillStyle = '#f3e6cf';
      ctx.fillRect(0, 0, FIELD.width, GROUND_Y);
      ctx.strokeStyle = '#d9c39a';
      ctx.lineWidth = 2;
      for (let y = 0; y < GROUND_Y; y += 52) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(FIELD.width, y);
        ctx.stroke();
      }
      for (let x = 0; x < FIELD.width; x += 52) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, GROUND_Y);
        ctx.stroke();
      }
      ctx.fillStyle = '#9fc3e8';
      ctx.fillRect(80, 60, 150, 110);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(92, 72, 126, 86);
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(660, 330, 220, 140);
      ctx.fillStyle = '#ff7a2a';
      ctx.fillRect(680, 350, 180, 34);
      ctx.fillStyle = '#e8e0d0';
      ctx.fillRect(0, GROUND_Y, FIELD.width, FIELD.height - GROUND_Y);
    }
    ctx.fillStyle = AUTUMN.dirt;
    ctx.fillRect(0, GROUND_Y, FIELD.width, 4);
  }

  function drawTurkey(x, y, time, running) {
    const bob = running ? Math.sin(time * 14) * 2 : 0;
    const legSwing = running ? Math.sin(time * 14) * 6 : 0;
    ctx.save();
    ctx.translate(x, y + bob);
    // Tail feathers.
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.rotate(i * 0.35 - 0.4);
      ctx.beginPath();
      ctx.ellipse(-26, -16, 8, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c98a3a';
    ctx.beginPath();
    ctx.ellipse(-24, -18, 6, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body and wing.
    ctx.fillStyle = '#a0662c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 27, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7e4d1f';
    ctx.beginPath();
    ctx.ellipse(-2, -2, 16, 11, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, 16);
    ctx.lineTo(-8 + legSwing, 26);
    ctx.moveTo(8, 16);
    ctx.lineTo(8 - legSwing, 26);
    ctx.stroke();
    // Head, beak, wattle and eye.
    ctx.fillStyle = '#a0662c';
    ctx.beginPath();
    ctx.arc(24, -24, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(33, -26);
    ctx.lineTo(45, -22);
    ctx.lineTo(33, -19);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(28, -14, 4, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(27, -27, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(x, y, frame) {
    const swing = Math.sin(frame) * 5;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#2b3a67';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-6, 34);
    ctx.lineTo(-6 + swing, 66);
    ctx.moveTo(8, 34);
    ctx.lineTo(8 - swing, 66);
    ctx.stroke();
    ctx.fillStyle = '#2b3a67';
    ctx.fillRect(-14, -8, 30, 44);
    ctx.fillStyle = '#e8b23a';
    ctx.fillRect(-14, 8, 30, 8);
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(2, -20, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7e2a1d';
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.lineTo(16, -26);
    ctx.lineTo(10, -34);
    ctx.lineTo(-6, -34);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-14, -28, 32, 5);
    ctx.strokeStyle = '#f2c89b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(30 + swing, -6);
    ctx.stroke();
    ctx.restore();
  }

  function drawItems(items, time) {
    for (const item of items) {
      if (!item.active) continue;
      if (item.kind === KIND_KNIFE) {
        ctx.save();
        ctx.translate(item.x + item.width / 2, item.y + item.height / 2);
        ctx.fillStyle = '#c8ccd4';
        ctx.beginPath();
        ctx.moveTo(-6, -28);
        ctx.lineTo(6, -28);
        ctx.lineTo(0, 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(-5, -34, 10, 10);
        ctx.restore();
      } else if (item.kind === KIND_FENCE) {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(item.x, item.y, item.width, item.height);
        ctx.fillStyle = '#6f4520';
        ctx.fillRect(item.x - 4, item.y + 8, item.width + 8, 6);
        ctx.fillRect(item.x - 4, item.y + 26, item.width + 8, 6);
      } else if (item.kind === KIND_OVEN) {
        const flicker = 0.6 + Math.sin(time * 9 + item.x) * 0.4;
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(item.x, item.y, item.width, item.height);
        ctx.fillStyle = `rgba(255, ${Math.floor(90 + 90 * flicker)}, 20, ${0.55 + 0.35 * flicker})`;
        ctx.fillRect(item.x + 8, item.y + 6, item.width - 16, 12);
      } else if (item.kind === KIND_CORN) {
        ctx.fillStyle = '#e8b23a';
        ctx.beginPath();
        ctx.ellipse(item.x + 12, item.y + 12, 9, 13, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7fae4c';
        ctx.beginPath();
        ctx.ellipse(item.x + 12, item.y + 24, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === KIND_PUMPKIN) {
        ctx.fillStyle = '#e8762a';
        ctx.beginPath();
        ctx.ellipse(item.x + 17, item.y + 16, 16, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5d8a2a';
        ctx.fillRect(item.x + 14, item.y - 2, 6, 8);
      } else if (item.kind === KIND_FEATHER) {
        ctx.fillStyle = '#f2f2f2';
        ctx.save();
        ctx.translate(item.x + 13, item.y + 11);
        ctx.rotate(Math.sin(time * 3) * 0.3);
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(20,16,8,0.55)';
    roundRect(ctx, 12, 12, 330, 54, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Score ${state.score}`, 26, 34);
    ctx.font = '16px sans-serif';
    const streakText = state.streak >= 2 ? `  ·  Streak x${state.streak}` : '';
    ctx.fillText(`${Math.floor(state.distance)} m  ·  ${STAGES[state.stage].name}${streakText}`, 26, 56);
    // Lives as tail feathers.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < state.lives ? '#e8b23a' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.ellipse(FIELD.width - 40 - i * 30, 34, 7, 13, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Best ${Math.max(best, state.score)}`, FIELD.width - 16, 62);
    // Escape progress bar.
    ctx.fillStyle = 'rgba(20,16,8,0.45)';
    roundRect(ctx, 12, FIELD.height - 24, FIELD.width - 24, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#7fae4c';
    roundRect(ctx, 12, FIELD.height - 24, (FIELD.width - 24) * Math.min(1, state.distance / ESCAPE_DISTANCE), 10, 5);
    ctx.fill();
  }

  function panel(title, lines, accent) {
    ctx.fillStyle = 'rgba(20,14,6,0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = accent;
    roundRect(ctx, FIELD.width / 2 - 330, 92, 660, 300, 16);
    ctx.fill();
    ctx.fillStyle = '#2b1c0e';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 160);
    ctx.font = '19px sans-serif';
    lines.forEach((line, index) => ctx.fillText(line, FIELD.width / 2, 208 + index * 32));
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('Press Space or click to play again', FIELD.width / 2, 360);
  }

  function draw(state, screen, best) {
    drawBackground(state.stage, state.scroll, state.time);
    drawItems(state.items, state.time);
    const running = screen === SCREEN_PLAY;
    if (!(screen === SCREEN_TITLE && state.time < 0.01)) {
      if (state.player.invuln <= 0 || Math.floor(state.time * 12) % 2 === 0) {
        drawTurkey(state.player.x + 27, state.player.y + 24, state.time, running);
      }
    }
    drawFarmer(state.farmer.x + 29, GROUND_Y - 78, state.farmer.frame);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(20,14,6,0.45)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#ffdf8e';
      ctx.font = 'bold 58px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TURKEY RUN', FIELD.width / 2, 150);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('Thanksgiving Escape', FIELD.width / 2, 188);
      ctx.font = '18px sans-serif';
      ctx.fillText('The farmer is coming. Run 1500 m through the farmyard, the barn', FIELD.width / 2, 240);
      ctx.fillText('and the kitchen, and reach the forest before dinner time.', FIELD.width / 2, 266);
      ctx.fillText('Arrows or WASD to run  ·  Space or click to jump  ·  Shift to dash', FIELD.width / 2, 306);
      ctx.fillText('Corn is 10, pumpkin is 25, knives and the oven hurt. 3 lives.', FIELD.width / 2, 332);
      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = '#ffdf8e';
      ctx.fillText('Press Space or click to start', FIELD.width / 2, 380);
      drawTurkey(120, 420, state.time, true);
      drawFarmer(60, 392, state.farmer.frame);
    } else if (screen === SCREEN_PAUSED) {
      panel('Paused', ['Take a breath. The farmer waits too.'], '#ffdf8e');
    } else if (screen === SCREEN_OVER) {
      drawHud(state, best);
      panel('Caught!', [`The farmer got you at ${Math.floor(state.distance)} m.`, `Score ${state.score}  ·  Best ${Math.max(best, state.score)}`], '#e8a33d');
    } else if (screen === SCREEN_ESCAPED) {
      drawHud(state, best);
      panel('Escaped!', [`You made the forest at ${Math.floor(state.distance)} m.`, `Score ${state.score}  ·  Best ${Math.max(best, state.score)}`, 'No turkey became dinner today.'], '#7fae4c');
    } else {
      drawHud(state, best);
    }
  }

  return { draw };
}
