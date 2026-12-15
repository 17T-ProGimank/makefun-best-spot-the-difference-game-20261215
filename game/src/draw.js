// Panel painting: gradient sky, a distinct backdrop silhouette per scene,
// the shared seeded scatter, then the ten hero props for this side.
// Coordinates are panel space (612x560); callers translate/scale as needed.

import { SCENES, PANEL_WIDTH, PANEL_HEIGHT, heroVariant } from './scenes.js';
import { drawProp } from './painters.js';

function roundedClip(ctx, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, radius);
  ctx.clip();
}

function paintSkyAndGround(ctx, def) {
  const sky = ctx.createLinearGradient(0, 0, 0, def.horizon);
  sky.addColorStop(0, def.palette.skyTop);
  sky.addColorStop(1, def.palette.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_WIDTH, def.horizon + 2);
  const ground = ctx.createLinearGradient(0, def.horizon, 0, PANEL_HEIGHT);
  ground.addColorStop(0, def.palette.ground);
  ground.addColorStop(1, def.palette.ground2);
  ctx.fillStyle = ground;
  ctx.fillRect(0, def.horizon, PANEL_WIDTH, PANEL_HEIGHT - def.horizon);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, def.horizon - 2, PANEL_WIDTH, 3);
}

function silhouetteHills(ctx, def, baseY, amplitude, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = 0; x <= PANEL_WIDTH; x += 24) {
    const y = baseY - Math.abs(Math.sin(x * 0.011 + def.horizon)) * amplitude
      - Math.sin(x * 0.03) * amplitude * 0.25;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(PANEL_WIDTH, baseY + 4);
  ctx.closePath();
  ctx.fill();
}

function buildingRow(ctx, def, baseY, color, litWindows) {
  ctx.fillStyle = color;
  let x = -10;
  let step = 0;
  while (x < PANEL_WIDTH) {
    const width = 58 + ((step * 37) % 44);
    const height = 74 + ((step * 53) % 96);
    ctx.fillRect(x, baseY - height, width, height);
    ctx.beginPath();
    ctx.moveTo(x - 4, baseY - height);
    ctx.lineTo(x + width / 2, baseY - height - 26);
    ctx.lineTo(x + width + 4, baseY - height);
    ctx.closePath();
    ctx.fill();
    if (litWindows) {
      ctx.fillStyle = 'rgba(255,209,102,0.9)';
      for (let wy = baseY - height + 18; wy < baseY - 16; wy += 26) {
        for (let wx = x + 10; wx < x + width - 10; wx += 22) {
          if ((wx * 7 + wy * 13) % 5 !== 0) ctx.fillRect(wx, wy, 10, 13);
        }
      }
      ctx.fillStyle = color;
    }
    x += width + 8;
    step += 1;
  }
}

function paintBackdrop(ctx, def) {
  const p = def.palette;
  const horizon = def.horizon;
  switch (def.backdrop) {
    case 'harbor': {
      silhouetteHills(ctx, def, horizon, 64, p.silhouette);
      // Lighthouse on the left point.
      ctx.fillStyle = '#f4f1de';
      ctx.fillRect(38, horizon - 168, 30, 168);
      ctx.fillStyle = '#d64541';
      ctx.fillRect(38, horizon - 138, 30, 24);
      ctx.fillRect(38, horizon - 92, 30, 24);
      ctx.fillRect(32, horizon - 188, 42, 22);
      const beam = ctx.createLinearGradient(53, horizon - 177, 330, horizon - 120);
      beam.addColorStop(0, 'rgba(255,240,180,0.5)');
      beam.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(53, horizon - 186);
      ctx.lineTo(340, horizon - 150);
      ctx.lineTo(340, horizon - 84);
      ctx.lineTo(53, horizon - 168);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5c4030';
      ctx.fillRect(0, horizon + 58, PANEL_WIDTH, 14);
      for (let x = 18; x < PANEL_WIDTH; x += 64) ctx.fillRect(x, horizon + 58, 10, 46);
      break;
    }
    case 'market': {
      buildingRow(ctx, def, horizon + 6, p.silhouette, true);
      // Strings of festoon lights sagging across the square.
      for (const [y0, sag] of [[64, 54], [128, 66], [196, 58]]) {
        ctx.strokeStyle = 'rgba(20,14,40,0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-6, y0);
        ctx.quadraticCurveTo(PANEL_WIDTH / 2, y0 + sag * 2, PANEL_WIDTH + 6, y0 - 10);
        ctx.stroke();
        for (let i = 1; i < 14; i++) {
          const t = i / 14;
          const x = (1 - t) * (1 - t) * -6 + 2 * (1 - t) * t * (PANEL_WIDTH / 2) + t * t * (PANEL_WIDTH + 6);
          const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 10);
          drawProp(ctx, 'lantern', x, y + 14, 24, p.props[i % p.props.length], { lit: true });
        }
      }
      // Stall counters along the bottom.
      for (let x = 8; x < PANEL_WIDTH - 90; x += 128) {
        ctx.fillStyle = '#4a3325';
        ctx.fillRect(x, horizon + 66, 112, 62);
        ctx.fillStyle = p.props[(x / 128 | 0) % p.props.length];
        ctx.beginPath();
        ctx.moveTo(x - 8, horizon + 66);
        ctx.lineTo(x + 56, horizon + 26);
        ctx.lineTo(x + 120, horizon + 66);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'alpine': {
      // Snow peaks.
      ctx.fillStyle = p.silhouette;
      for (const [peakX, peakH, peakW] of [[110, 250, 300], [330, 310, 360], [540, 230, 300]]) {
        ctx.beginPath();
        ctx.moveTo(peakX - peakW / 2, horizon);
        ctx.lineTo(peakX, horizon - peakH);
        ctx.lineTo(peakX + peakW / 2, horizon);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(peakX - 34, horizon - peakH + 62);
        ctx.lineTo(peakX, horizon - peakH);
        ctx.lineTo(peakX + 34, horizon - peakH + 62);
        ctx.lineTo(peakX + 12, horizon - peakH + 44);
        ctx.lineTo(peakX - 8, horizon - peakH + 58);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.silhouette;
      }
      silhouetteHills(ctx, def, horizon + 8, 34, '#a8c8e0');
      break;
    }
    case 'greenhouse': {
      // Glass panes: arched ribs and mullions over the whole picture.
      ctx.strokeStyle = 'rgba(70,120,95,0.75)';
      ctx.lineWidth = 7;
      for (let x = 40; x < PANEL_WIDTH; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, horizon + 40);
        ctx.quadraticCurveTo(x, 30, x + 48, 22);
        ctx.stroke();
      }
      ctx.lineWidth = 4;
      for (const y of [110, 210, 310]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.quadraticCurveTo(PANEL_WIDTH / 2, y - 46, PANEL_WIDTH, y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.20)';
      ctx.beginPath();
      ctx.moveTo(70, 0);
      ctx.lineTo(190, 0);
      ctx.lineTo(60, horizon);
      ctx.lineTo(0, horizon);
      ctx.lineTo(0, 130);
      ctx.closePath();
      ctx.fill();
      // Bench the pots stand on.
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(0, horizon + 34, PANEL_WIDTH, 12);
      for (let x = 30; x < PANEL_WIDTH; x += 110) ctx.fillRect(x, horizon + 46, 10, 60);
      break;
    }
    case 'observatory': {
      silhouetteHills(ctx, def, horizon + 4, 78, p.silhouette);
      // Observatory dome.
      ctx.fillStyle = '#e8e2d4';
      ctx.fillRect(120, horizon - 92, 150, 96);
      ctx.beginPath();
      ctx.ellipse(195, horizon - 92, 84, 74, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c2350';
      ctx.save();
      ctx.translate(228, horizon - 140);
      ctx.rotate(-0.62);
      ctx.fillRect(-12, -10, 130, 20);
      ctx.restore();
      ctx.fillStyle = 'rgba(255,209,102,0.95)';
      ctx.fillRect(150, horizon - 62, 22, 30);
      ctx.fillRect(218, horizon - 62, 22, 30);
      break;
    }
    case 'undersea': {
      // God rays and a sunken arch.
      for (let i = 0; i < 5; i++) {
        const ray = ctx.createLinearGradient(0, 0, 0, horizon);
        ray.addColorStop(0, 'rgba(190,240,255,0.28)');
        ray.addColorStop(1, 'rgba(190,240,255,0)');
        ctx.fillStyle = ray;
        ctx.beginPath();
        const x = 40 + i * 128;
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 52, 0);
        ctx.lineTo(x + 118, horizon);
        ctx.lineTo(x + 30, horizon);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = p.silhouette;
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(306, horizon + 30, 196, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.fillStyle = p.silhouette;
      ctx.fillRect(96, horizon - 120, 30, 150);
      ctx.fillRect(486, horizon - 120, 30, 150);
      silhouetteHills(ctx, def, horizon + 56, 30, 'rgba(10,47,77,0.55)');
      break;
    }
    case 'pier': {
      buildingRow(ctx, def, horizon - 66, p.silhouette, true);
      ctx.fillStyle = '#1d5f73';
      ctx.fillRect(0, horizon - 66, PANEL_WIDTH, 66);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      for (let x = 12; x < PANEL_WIDTH; x += 46) ctx.fillRect(x, horizon - 44 + (x % 3) * 9, 26, 3);
      // Boardwalk planks.
      ctx.strokeStyle = 'rgba(60,38,20,0.55)';
      ctx.lineWidth = 3;
      for (let y = horizon + 26; y < PANEL_HEIGHT; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(PANEL_WIDTH, y);
        ctx.stroke();
      }
      for (let x = 24; x < PANEL_WIDTH; x += 76) {
        ctx.beginPath();
        ctx.moveTo(x, horizon);
        ctx.lineTo(x - 14, PANEL_HEIGHT);
        ctx.stroke();
      }
      // Bunting swags.
      for (const y0 of [52, 118]) {
        ctx.strokeStyle = 'rgba(40,30,50,0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-6, y0);
        ctx.quadraticCurveTo(PANEL_WIDTH / 2, y0 + 110, PANEL_WIDTH + 6, y0);
        ctx.stroke();
        for (let i = 1; i < 16; i++) {
          const t = i / 16;
          const x = t * (PANEL_WIDTH + 12) - 6;
          const y = y0 + Math.sin(t * Math.PI) * 56;
          ctx.fillStyle = p.props[i % p.props.length];
          ctx.beginPath();
          ctx.moveTo(x - 11, y);
          ctx.lineTo(x + 11, y);
          ctx.lineTo(x, y + 24);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
    case 'library': {
      // Bookshelf wall.
      ctx.fillStyle = p.silhouette;
      ctx.fillRect(0, 0, PANEL_WIDTH, horizon + 30);
      for (let shelfY = 96; shelfY < horizon + 20; shelfY += 108) {
        let x = 14;
        let step = shelfY;
        while (x < PANEL_WIDTH - 30) {
          const width = 16 + ((step * 29) % 15);
          const height = 62 + ((step * 41) % 26);
          ctx.fillStyle = p.props[step % p.props.length];
          if (step % 11 === 0) {
            ctx.save();
            ctx.translate(x + width / 2, shelfY);
            ctx.rotate(0.16);
            ctx.fillRect(-width / 2, -height, width, height);
            ctx.restore();
          } else {
            ctx.fillRect(x, shelfY - height, width, height);
          }
          x += width + 3;
          step += 1;
        }
        ctx.fillStyle = '#2c1d12';
        ctx.fillRect(0, shelfY, PANEL_WIDTH, 10);
      }
      // Arched window glow in the middle.
      const glow = ctx.createRadialGradient(306, 180, 10, 306, 180, 230);
      glow.addColorStop(0, 'rgba(255,220,150,0.35)');
      glow.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(60, 0, 492, 420);
      break;
    }
    case 'oasis': {
      silhouetteHills(ctx, def, horizon, 92, p.silhouette);
      silhouetteHills(ctx, def, horizon + 40, 46, 'rgba(176,118,58,0.65)');
      // The oasis pool.
      ctx.fillStyle = '#2a9d8f';
      ctx.beginPath();
      ctx.ellipse(306, horizon + 86, 196, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.ellipse(250, horizon + 74, 92, 14, -0.08, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'winter': {
      buildingRow(ctx, def, horizon + 4, p.silhouette, true);
      silhouetteHills(ctx, def, horizon + 30, 40, '#c9dcf2');
      // A big decorated pine at the village green.
      drawProp(ctx, 'pine', 306, horizon - 66, 210, '#2f6f4e', {});
      const baubleColors = ['#ef476f', '#ffd166', '#2ec4b6', '#f4f1de'];
      for (let i = 0; i < 22; i++) {
        const t = i / 22;
        const x = 306 + Math.sin(i * 2.4) * (14 + t * 66);
        const y = horizon - 158 + t * 168;
        ctx.fillStyle = baubleColors[i % 4];
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      drawProp(ctx, 'star', 306, horizon - 182, 40, '#ffd166', { lit: true });
      break;
    }
    default:
      silhouetteHills(ctx, def, horizon, 60, p.silhouette);
  }
}

// Paint one twin picture. `side` is 'left' (original) or 'right' (the liar).
export function drawPanelPicture(ctx, sceneIndex, elements, side) {
  const def = SCENES[sceneIndex];
  ctx.save();
  roundedClip(ctx, PANEL_WIDTH, PANEL_HEIGHT, 18);
  paintSkyAndGround(ctx, def);
  paintBackdrop(ctx, def);
  for (const element of elements) {
    drawProp(ctx, element.type, element.x, element.y, element.size, element.color, element);
  }
  for (const difference of def.differences) {
    const variant = heroVariant(difference, side);
    if (!variant.visible) continue;
    drawProp(ctx, difference.type, variant.x, variant.y, variant.size, variant.color, variant);
    for (let i = 0; i < variant.extra; i++) {
      drawProp(ctx, difference.type,
        variant.x + (i + 1) * variant.size * 0.95,
        variant.y + (i % 2 === 0 ? -variant.size * 0.35 : variant.size * 0.3),
        variant.size * 0.92, variant.color, variant);
    }
  }
  // Gentle vignette so the picture reads as one framed place.
  const vignette = ctx.createRadialGradient(
    PANEL_WIDTH / 2, PANEL_HEIGHT / 2, PANEL_HEIGHT * 0.42,
    PANEL_WIDTH / 2, PANEL_HEIGHT / 2, PANEL_HEIGHT * 0.86,
  );
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(10,8,24,0.28)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(1.5, 1.5, PANEL_WIDTH - 3, PANEL_HEIGHT - 3, 18);
  ctx.stroke();
}
