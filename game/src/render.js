// The painter for The Last Light of Gull Rock: every scene is drawn fresh on
// the canvas each frame — wood, dusk sea, brass and glass — plus Pip, the
// hotspot markers, the dialogue bar and the inventory strip.
import { DIALOGUE, ITEMS, OBJECTIVE, STRIP, VIEW } from './config.js';
import { hotspotsFor, objectives, pipSpot, sceneName } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function gradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* ---------- the three painted scenes ---------- */

function drawCottage(ctx, state, t) {
  // Warm wooden walls and floorboards.
  gradient(ctx, 0, 0, VIEW.width, 640, [[0, '#6b4a2f'], [1, '#4a2f1d']]);
  ctx.fillStyle = '#5a3d26';
  for (let x = 0; x < VIEW.width; x += 86) ctx.fillRect(x, 0, 4, 640);
  gradient(ctx, 0, 540, VIEW.width, 100, [[0, '#7a5233'], [1, '#5d3c22']]);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 560; y < 640; y += 22) ctx.fillRect(0, y, VIEW.width, 3);

  // Window with the dusk sky and the sea beyond.
  ctx.fillStyle = '#2c2118';
  rr(ctx, 300, 130, 190, 220, 10);
  ctx.fill();
  gradient(ctx, 312, 142, 166, 196, [[0, '#f2a35e'], [0.6, '#7a5a8c'], [1, '#2c2a55']]);
  ctx.fillStyle = '#e8b34a';
  ctx.beginPath();
  ctx.arc(440, 300, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d3a5f';
  ctx.fillRect(312, 296, 166, 42);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(395, 142);
  ctx.lineTo(395, 338);
  ctx.moveTo(312, 240);
  ctx.lineTo(478, 240);
  ctx.stroke();

  // The keeper's portrait, watching the room.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(576, 148, 132, 164);
  ctx.fillStyle = '#24344d';
  ctx.fillRect(584, 156, 116, 148);
  ctx.fillStyle = '#e8c98f';
  ctx.beginPath();
  ctx.arc(642, 208, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f4f4';
  ctx.beginPath();
  ctx.moveTo(612, 236);
  ctx.quadraticCurveTo(642, 214, 672, 236);
  ctx.lineTo(672, 252);
  ctx.lineTo(612, 252);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(628, 236, 28, 16);
  ctx.fillStyle = '#2c2118';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KEEPER ELIAS', 642, 298);

  // Shelf with the oil can.
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(850, 388, 190, 14);
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(856, 330, 30, 58);
  if (!state.flags.oilTaken) drawOilCan(ctx, 906, 330, 1);
  ctx.fillStyle = '#a8845a';
  ctx.beginPath();
  ctx.arc(1010, 372, 16, 0, Math.PI * 2);
  ctx.fill();

  // The old drawer chest.
  ctx.fillStyle = '#4a2f1d';
  rr(ctx, 150, 428, 176, 104, 8);
  ctx.fill();
  ctx.strokeStyle = '#2c1a0e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#5d3c22';
  ctx.fillRect(162, 440, 152, 40);
  ctx.fillRect(162, 488, 152, 32);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(238, 460, 7, 0, Math.PI * 2);
  ctx.arc(238, 504, 7, 0, Math.PI * 2);
  ctx.fill();

  // Fireplace, banked low, breathing with the frame.
  const flicker = 0.75 + 0.25 * Math.sin(t * 5);
  ctx.fillStyle = '#6e6e6e';
  ctx.fillRect(996, 420, 150, 140);
  ctx.fillStyle = '#1a1210';
  rr(ctx, 1022, 470, 98, 90, 8);
  ctx.fill();
  ctx.fillStyle = `rgba(242, 140, 50, ${0.55 * flicker})`;
  ctx.beginPath();
  ctx.moveTo(1052, 552);
  ctx.quadraticCurveTo(1038, 512, 1062, 496);
  ctx.quadraticCurveTo(1070, 522, 1080, 500);
  ctx.quadraticCurveTo(1096, 528, 1088, 552);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(986, 404, 170, 18);

  // The door out to the cliff, and a braided rug.
  ctx.fillStyle = '#3a2417';
  rr(ctx, 1130, 252, 108, 296, 8);
  ctx.fill();
  ctx.fillStyle = '#2c1a0e';
  ctx.fillRect(1142, 268, 84, 264);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1214, 400, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 600, 220, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8845a';
  ctx.beginPath();
  ctx.ellipse(640, 600, 160, 18, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCliff(ctx, state, t) {
  // Dusk sky, low sun, and the sea.
  gradient(ctx, 0, 0, VIEW.width, 640, [[0, '#2c2a55'], [0.45, '#7a5a8c'], [0.62, '#f2a35e'], [1, '#3a2f4d']]);
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.arc(240, 330, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 200, 115, 0.25)';
  ctx.beginPath();
  ctx.arc(240, 330, 70 + 6 * Math.sin(t * 1.4), 0, Math.PI * 2);
  ctx.fill();
  gradient(ctx, 0, 330, VIEW.width, 140, [[0, '#274b6d'], [1, '#16283d']]);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 5; i += 1) {
    const y = 350 + i * 22;
    const x = ((t * 30 + i * 260) % 1400) - 60;
    ctx.fillRect(x, y, 90, 3);
  }
  // The cliff and the path.
  ctx.fillStyle = '#4d3a2c';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(0, 470);
  ctx.lineTo(180, 440);
  ctx.lineTo(420, 470);
  ctx.lineTo(700, 450);
  ctx.lineTo(980, 470);
  ctx.lineTo(1280, 440);
  ctx.lineTo(1280, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b5238';
  ctx.beginPath();
  ctx.ellipse(640, 590, 560, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  for (let i = 0; i < 9; i += 1) ctx.fillRect(180 + i * 110, 560 + (i % 2) * 14, 46, 10);

  // The lighthouse tower with its door.
  gradient(ctx, 1024, 60, 132, 470, [[0, '#e8e0cc'], [1, '#b8a888']]);
  ctx.fillStyle = '#d8cdb2';
  ctx.fillRect(1024, 60, 132, 470);
  ctx.fillStyle = '#8a2e2e';
  ctx.fillRect(1024, 120, 132, 26);
  ctx.fillRect(1024, 240, 132, 26);
  ctx.fillRect(1024, 360, 132, 26);
  ctx.fillStyle = '#2c2a55';
  ctx.fillRect(1010, 30, 160, 34);
  ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#3a3a4d';
  ctx.fillRect(1024, 34, 132, 26);
  if (state.flags.lampLit) {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.5)';
    ctx.beginPath();
    ctx.moveTo(1090, 47);
    ctx.lineTo(1280, 10);
    ctx.lineTo(1280, 90);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#3a2417';
  rr(ctx, 1024, 430, 132, 100, 6);
  ctx.fill();
  ctx.fillStyle = state.flags.doorUnlocked ? '#2c1a0e' : '#1d1410';
  ctx.fillRect(1036, 442, 108, 88);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1128, 486, 7, 0, Math.PI * 2);
  ctx.fill();

  // Rock pile with the flint.
  ctx.fillStyle = '#5d5d5d';
  ctx.beginPath();
  ctx.moveTo(210, 612);
  ctx.lineTo(250, 540);
  ctx.lineTo(300, 528);
  ctx.lineTo(340, 560);
  ctx.lineTo(360, 612);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d7d7d';
  ctx.beginPath();
  ctx.moveTo(250, 540);
  ctx.lineTo(285, 512);
  ctx.lineTo(320, 540);
  ctx.closePath();
  ctx.fill();
  if (!state.flags.flintTaken) {
    ctx.fillStyle = '#c9c9c9';
    ctx.save();
    ctx.translate(288, 522);
    ctx.rotate(0.5);
    ctx.fillRect(-14, -6, 28, 12);
    ctx.restore();
  }

  // Old sailor Bram, leaning on his stick.
  ctx.fillStyle = '#3d5a73';
  ctx.beginPath();
  ctx.moveTo(688, 540);
  ctx.lineTo(676, 420);
  ctx.quadraticCurveTo(712, 400, 748, 420);
  ctx.lineTo(736, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c98f';
  ctx.beginPath();
  ctx.arc(712, 392, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f4f4';
  ctx.beginPath();
  ctx.arc(712, 410, 22, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#2c2a55';
  ctx.fillRect(684, 366, 56, 12);
  ctx.fillRect(692, 352, 40, 16);
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(756, 420);
  ctx.lineTo(764, 540);
  ctx.stroke();

  // The grey gull, bobbing on the wind.
  const gy = 196 + 8 * Math.sin(t * 2);
  const gx = 430 + 14 * Math.sin(t * 0.8);
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.ellipse(gx, gy, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gx + 32, gy - 8, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a35e';
  ctx.beginPath();
  ctx.moveTo(gx + 40, gy - 8);
  ctx.lineTo(gx + 52, gy - 5);
  ctx.lineTo(gx + 40, gy - 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gx - 20, gy - 6);
  ctx.quadraticCurveTo(gx - 44, gy - 30 - 6 * Math.sin(t * 3), gx - 58, gy - 4);
  ctx.stroke();

  // Back arrow to the cottage.
  ctx.fillStyle = 'rgba(20, 20, 40, 0.7)';
  rr(ctx, 28, 548, 96, 96, 12);
  ctx.fill();
  ctx.strokeStyle = '#e8c98f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(96, 578);
  ctx.lineTo(52, 596);
  ctx.lineTo(96, 614);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(52, 596);
  ctx.lineTo(100, 596);
  ctx.stroke();
}

function drawLampRoom(ctx, state, t) {
  // Round lamp room: dark brass walls, storm windows, the great lamp.
  gradient(ctx, 0, 0, VIEW.width, 640, [[0, '#1d2436'], [1, '#2c2417']]);
  ctx.fillStyle = '#3a2f22';
  for (let x = 0; x < VIEW.width; x += 120) ctx.fillRect(x, 0, 6, 640);
  gradient(ctx, 0, 540, VIEW.width, 100, [[0, '#4a3a26'], [1, '#332619']]);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  for (let y = 560; y < 640; y += 22) ctx.fillRect(0, y, VIEW.width, 3);

  // Storm windows left and right.
  for (const wx of [88, 1016]) {
    ctx.fillStyle = '#2c2118';
    rr(ctx, wx, 138, 176, 190, 10);
    ctx.fill();
    gradient(ctx, wx + 12, 150, 152, 166, [[0, '#5a5a7a'], [1, '#1d2a3d']]);
    ctx.fillStyle = '#1d3a5f';
    ctx.fillRect(wx + 12, 268, 152, 48);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(wx + 30, 200, 60, 3);
    ctx.fillRect(wx + 80, 230, 70, 3);
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(wx + 88, 150);
    ctx.lineTo(wx + 88, 316);
    ctx.stroke();
  }

  const lit = state.flags.lampLit;
  if (lit) {
    const beamAngle = (t * 0.35) % (Math.PI * 2);
    const bx = 640 + Math.cos(beamAngle) * 560;
    const by = 300 + Math.sin(beamAngle) * 120;
    ctx.fillStyle = 'rgba(255, 233, 168, 0.16)';
    ctx.beginPath();
    ctx.moveTo(640, 300);
    ctx.lineTo(bx - 40, by - 70);
    ctx.lineTo(bx + 40, by + 70);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.28)';
    ctx.beginPath();
    ctx.arc(640, 300, 150 + 20 * Math.sin(t * 2), 0, Math.PI * 2);
    ctx.fill();
  }

  // The great lamp: brass pedestal, housing, Fresnel lens.
  ctx.fillStyle = '#6b5238';
  ctx.fillRect(560, 460, 160, 40);
  ctx.fillRect(590, 500, 100, 40);
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.moveTo(516, 464);
  ctx.lineTo(764, 464);
  ctx.lineTo(744, 180);
  ctx.lineTo(536, 180);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4a26';
  ctx.fillRect(536, 180, 208, 16);
  ctx.fillRect(516, 448, 248, 16);
  // Lens rings.
  const lensGlow = lit ? '#ffe9a8' : state.flags.lampFilled ? '#7a6a3d' : '#3d4a5a';
  ctx.fillStyle = lensGlow;
  ctx.beginPath();
  ctx.ellipse(640, 322, 74, 116, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 20, 30, 0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(640, 322, 74 - i * 13, 116 - i * 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(640, 206);
  ctx.lineTo(640, 438);
  ctx.stroke();
  if (!state.flags.housingOpen) {
    ctx.fillStyle = 'rgba(60, 44, 20, 0.85)';
    ctx.fillRect(560, 210, 160, 220);
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(640, 320, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c1a0e';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHUT', 640, 446);
  }
  if (lit) {
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.arc(640, 322, 26 + 6 * Math.sin(t * 6), 0, Math.PI * 2);
    ctx.fill();
  }

  // The keeper's logbook on its little table.
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(1004, 560, 128, 12);
  ctx.fillRect(1058, 572, 10, 68);
  ctx.fillStyle = '#8a2e2e';
  ctx.save();
  ctx.translate(1068, 520);
  ctx.rotate(-0.12);
  ctx.fillRect(-52, -26, 104, 52);
  ctx.fillStyle = '#e8e0cc';
  ctx.fillRect(-44, -20, 88, 40);
  ctx.strokeStyle = '#6b6b6b';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-36, -10 + i * 12);
    ctx.lineTo(36, -10 + i * 12);
    ctx.stroke();
  }
  ctx.restore();

  // Stairs down.
  ctx.fillStyle = 'rgba(20, 20, 40, 0.7)';
  rr(ctx, 28, 548, 96, 96, 12);
  ctx.fill();
  ctx.strokeStyle = '#e8c98f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(52, 578);
  ctx.lineTo(96, 596);
  ctx.lineTo(52, 614);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(100, 596);
  ctx.lineTo(52, 596);
  ctx.stroke();
}

/* ---------- Pip, the apprentice keeper ---------- */

function drawPip(ctx, x, y, t) {
  const bob = Math.sin(t * 2) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Lantern glow.
  ctx.fillStyle = 'rgba(255, 200, 100, 0.22)';
  ctx.beginPath();
  ctx.arc(34, -78, 44 + 4 * Math.sin(t * 3), 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = '#2e5a4d';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-30, -70, -12, -84);
  ctx.lineTo(12, -84);
  ctx.quadraticCurveTo(30, -70, 26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24463c';
  ctx.fillRect(-26, -14, 52, 8);
  // Head and hood.
  ctx.fillStyle = '#e8c98f';
  ctx.beginPath();
  ctx.arc(0, -96, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e5a4d';
  ctx.beginPath();
  ctx.arc(0, -100, 19, Math.PI, 0);
  ctx.quadraticCurveTo(19, -78, 0, -82);
  ctx.quadraticCurveTo(-19, -78, -19, -100);
  ctx.closePath();
  ctx.fill();
  // Eyes, looking toward the lamp.
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(6, -96, 2.4, 0, Math.PI * 2);
  ctx.arc(13, -96, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // The lantern in hand.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(26, -62);
  ctx.lineTo(38, -70);
  ctx.stroke();
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(30, -86, 16, 22);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(33, -82, 10, 14);
  ctx.restore();
}

/* ---------- item icons ---------- */

export function drawOilCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5a6e7a';
  ctx.beginPath();
  ctx.moveTo(0, 58);
  ctx.lineTo(0, 22);
  ctx.quadraticCurveTo(0, 8, 16, 8);
  ctx.lineTo(34, 8);
  ctx.quadraticCurveTo(48, 8, 48, 22);
  ctx.lineTo(48, 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d4a52';
  ctx.fillRect(18, 0, 12, 10);
  ctx.fillStyle = '#7a8a94';
  ctx.fillRect(4, 26, 40, 6);
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, -8, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(16, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 8);
    ctx.lineTo(16, 2);
    ctx.moveTo(14, 12);
    ctx.lineTo(20, 6);
    ctx.stroke();
  } else if (id === 'oil') {
    drawOilCan(ctx, -20, -24, 0.85);
  } else if (id === 'flint') {
    ctx.fillStyle = '#c9c9c9';
    ctx.save();
    ctx.rotate(0.5);
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.lineTo(-4, -12);
    ctx.lineTo(16, -6);
    ctx.lineTo(12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/* ---------- HUD: objectives, dialogue, inventory ---------- */

function drawObjectives(ctx, state) {
  const list = objectives(state);
  ctx.fillStyle = 'rgba(10, 12, 28, 0.72)';
  rr(ctx, OBJECTIVE.x, OBJECTIVE.y, OBJECTIVE.width, OBJECTIVE.height, 8);
  ctx.fill();
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e8c98f';
  ctx.fillText('Relight the lamp:', OBJECTIVE.x + 12, OBJECTIVE.y + 18);
  let x = OBJECTIVE.x + 128;
  for (const step of list) {
    ctx.fillStyle = step.done ? '#7dd87d' : '#c9c9c9';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(`${step.done ? '✓' : '○'} ${step.label}`, x, OBJECTIVE.y + 18);
    x += ctx.measureText(`${step.done ? '✓' : '○'} ${step.label}`).width + 16;
  }
  ctx.textBaseline = 'alphabetic';
}

function drawSceneName(ctx, state) {
  ctx.fillStyle = 'rgba(10, 12, 28, 0.72)';
  const label = sceneName(state);
  ctx.font = 'italic 15px Georgia, serif';
  const w = ctx.measureText(label).width + 28;
  rr(ctx, VIEW.width - w - 24, 20, w, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.textAlign = 'center';
  ctx.fillText(label, VIEW.width - w / 2 - 24, 43);
  ctx.textAlign = 'left';
}

function drawHotspotMarkers(ctx, state, t) {
  const spots = hotspotsFor(state.scene);
  for (const spot of spots) {
    const cx = spot.rect.x + spot.rect.w / 2;
    const cy = spot.rect.y - 14;
    const pulse = 0.6 + 0.4 * Math.sin(t * 3 + spot.rect.x);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = `rgba(232, 194, 90, ${pulse})`;
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
    ctx.strokeStyle = `rgba(232, 194, 90, ${0.5 * pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 12 + 3 * pulse, 0, Math.PI * 2);
    ctx.stroke();
  }
  const hovered = spots.find((s) => s.id === state.hover);
  if (hovered) {
    const r = hovered.rect;
    ctx.strokeStyle = 'rgba(255, 233, 168, 0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    rr(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(hovered.label).width + 24;
    const lx = Math.min(Math.max(r.x + r.w / 2 - w / 2, 12), VIEW.width - w - 12);
    const ly = Math.max(r.y - 44, 60);
    ctx.fillStyle = 'rgba(10, 12, 28, 0.85)';
    rr(ctx, lx, ly, w, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(hovered.label, lx + w / 2, ly + 20);
    ctx.textAlign = 'left';
  }
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = '#141428';
  rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#e8c25a';
  const speakerWidth = ctx.measureText(`${state.dialogue.speaker}: `).width;
  ctx.fillText(`${state.dialogue.speaker}:`, DIALOGUE.x + 16, DIALOGUE.y + 24);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#f4f0e0';
  const lines = wrapText(ctx, state.dialogue.text, DIALOGUE.width - 48 - speakerWidth);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, DIALOGUE.x + 16 + speakerWidth, DIALOGUE.y + 24 + i * 20);
  });
  if (lines.length > 2) {
    // Very long lines are trimmed with an ellipsis rather than overflowing.
    ctx.fillText('…', DIALOGUE.x + 16 + speakerWidth + ctx.measureText(lines[1]).width + 4, DIALOGUE.y + 44);
  }
}

function drawStrip(ctx, state) {
  ctx.fillStyle = '#141428';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.width, STRIP.height);
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.width, 2);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = '#c9c9c9';
  ctx.fillText('PACK', 24, STRIP.y + 26);
  // Inventory slots.
  for (let i = 0; i < 4; i += 1) {
    const x = 90 + i * 78;
    const y = STRIP.y + 12;
    ctx.fillStyle = state.selected && state.inventory[i] === state.selected ? 'rgba(232, 194, 90, 0.3)' : 'rgba(255,255,255,0.06)';
    rr(ctx, x, y, 64, 60, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected && state.inventory[i] === state.selected ? '#ffe9a8' : '#555';
    ctx.lineWidth = state.selected && state.inventory[i] === state.selected ? 3 : 1;
    ctx.stroke();
    const id = state.inventory[i];
    if (id) {
      drawItemIcon(ctx, id, x + 32, y + 32, 1);
      ctx.font = '11px Georgia, serif';
      ctx.fillStyle = '#e8e0cc';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, x + 32, y + 56);
      ctx.textAlign = 'left';
    }
  }
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = '#9a9a9a';
  const hint = state.selected
    ? 'Click something in the scene to use it — Esc to put it away.'
    : 'Click a glowing object to examine it or take it. Click an item, then a place, to use it.';
  ctx.fillText(hint, 420, STRIP.y + 44);
  // Strip buttons.
  const buttons = [
    { id: 'hint', label: 'Hint', x: 1010 },
    { id: 'sound', label: 'Sound: On', x: 1112 },
    { id: 'restart', label: '↺', x: 1214 },
  ];
  for (const b of buttons) {
    const label = b.id === 'sound' ? (state.muted ? 'Sound: Off' : 'Sound: On') : b.label;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    rr(ctx, b.x, STRIP.y + 10, b.id === 'restart' ? 42 : 94, 60, 8);
    ctx.fill();
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillStyle = '#e8e0cc';
    ctx.textAlign = 'center';
    ctx.fillText(label, b.x + (b.id === 'restart' ? 21 : 47), STRIP.y + 46);
    ctx.textAlign = 'left';
  }
}

function drawTitle(ctx, t) {
  gradient(ctx, 0, 0, VIEW.width, VIEW.height, [[0, '#1d2436'], [0.6, '#3a2f4d'], [1, '#0b0e1a']]);
  ctx.fillStyle = 'rgba(255, 233, 168, 0.5)';
  ctx.beginPath();
  ctx.arc(640, 210, 90 + 8 * Math.sin(t * 1.5), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(640, 210, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e5a4d';
  ctx.beginPath();
  ctx.moveTo(600, 300);
  ctx.lineTo(680, 300);
  ctx.lineTo(668, 420);
  ctx.lineTo(612, 420);
  ctx.closePath();
  ctx.fill();
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('The Last Light', 640, 500);
  ctx.fillText('of Gull Rock', 640, 562);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#e8e0cc';
  ctx.fillText('A point-and-click adventure in three rooms', 640, 610);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#c9c9c9';
  ctx.fillText('The lamp is dark. The storm is coming. Find the key, the oil and the flint —', 640, 652);
  ctx.fillText('and relight the lamp before the ships come in.', 640, 676);
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(255, 233, 168, ${pulse})`;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', 640, 736);
  ctx.textAlign = 'left';
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(5, 8, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#141428';
  rr(ctx, 340, 200, 600, 360, 16);
  ctx.fill();
  ctx.strokeStyle = '#e8c25a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT!', 640, 280);
  ctx.fillStyle = '#e8e0cc';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('The beam sweeps out over the black sea,', 640, 330);
  ctx.fillText('and the ships turn toward Gull Rock.', 640, 358);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#c9c9c9';
  const minutes = Math.floor(state.wonAt / 60);
  const seconds = Math.floor(state.wonAt % 60);
  ctx.fillText(`Finished in ${minutes}:${String(seconds).padStart(2, '0')}  ·  ${state.clicks} clicks  ·  ${state.hintsUsed} hints`, 640, 410);
  ctx.fillStyle = '#2e5a4d';
  rr(ctx, 540, 450, 200, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Play again', 640, 486);
  ctx.textAlign = 'left';
}

/** Draw one frame of the game. `t` is seconds since the page loaded. */
export function draw(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.screen === 'title') {
    drawTitle(ctx, t);
    return;
  }
  if (state.scene === 'cottage') drawCottage(ctx, state, t);
  else if (state.scene === 'cliff') drawCliff(ctx, state, t);
  else drawLampRoom(ctx, state, t);
  const spot = pipSpot(state);
  drawPip(ctx, spot.x, spot.y, t);
  drawHotspotMarkers(ctx, state, t);
  drawObjectives(ctx, state);
  drawSceneName(ctx, state);
  drawDialogue(ctx, state);
  drawStrip(ctx, state);
  if (state.won) drawWin(ctx, state);
}
