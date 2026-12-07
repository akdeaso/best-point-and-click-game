// The painter: every scene is drawn on one canvas with gradients and shapes, no image
// files at all. The stage is a fixed 1280x800; the renderer scales it to the window and
// letterboxes it, so a screenshot at 1280x800 is the stage exactly.
import { DIALOG, FIELD, FONT, FONT_UI, PALETTE, STRIP } from './config.js';
import { DIALOGUE, ENDING, ITEMS, SCENES } from './story.js';
import { endingMemory } from './state.js';
import { inventorySlots, verbButtons } from './inventory.js';
import { VERB_LABEL } from './config.js';

const W = FIELD.width;
const H = FIELD.height;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    scale = Math.min(canvas.width / W, canvas.height / H);
    offsetX = (canvas.width - W * scale) / 2;
    offsetY = (canvas.height - H * scale) / 2;
  }

  /** Convert a client (mouse) point to stage coordinates. */
  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = (clientX - rect.left) * dpr;
    const py = (clientY - rect.top) * dpr;
    return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
  }

  function draw(state, hover, mouse) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0c0a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    if (state.scene === 'cottage') drawCottage(ctx, state);
    else if (state.scene === 'lamp') drawLampRoom(ctx, state);
    else drawShore(ctx, state);
    drawHotspots(ctx, state, hover);
    drawCharacters(ctx, state);
    drawDialogue(ctx, state);
    drawStrip(ctx, state, hover);
    if (state.ended) drawEnding(ctx, state);
    drawTitle(ctx, state);
    if (mouse && !state.shotMode && !state.ended) drawCursor(ctx, state, hover, mouse);
    ctx.restore();
  }

  return { resize, toStage, draw };
}

// ---- shared helpers ----

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

// ---- characters ----

/** Sari: teal tunic, ochre sash, dark hair in a bun — readable by silhouette. */
function drawSari(ctx, x, y, facing, phase, moving) {
  const bob = moving ? Math.sin(phase) * 3 : Math.sin(y * 0) + Math.sin(performance.now() / 900) * 1.2;
  const legSwing = moving ? Math.sin(phase) * 9 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Ground shadow is drawn by the caller.
  // Legs.
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(4, -52);
  ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();
  // Tunic: a flared trapezoid, teal with a darker hem.
  ctx.fillStyle = PALETTE.sariTunic;
  ctx.beginPath();
  ctx.moveTo(-13, -96);
  ctx.lineTo(13, -96);
  ctx.lineTo(19, -48);
  ctx.lineTo(-19, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.sariTunicDark;
  ctx.fillRect(-19, -52, 38, 6);
  // Ochre sash.
  ctx.fillStyle = PALETTE.sariSash;
  ctx.fillRect(-14, -72, 28, 7);
  // Arms.
  ctx.strokeStyle = PALETTE.sariTunic;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-11, -92);
  ctx.lineTo(-17, -62 + (moving ? Math.sin(phase) * 4 : 0));
  ctx.moveTo(11, -92);
  ctx.lineTo(17, -62 - (moving ? Math.sin(phase) * 4 : 0));
  ctx.stroke();
  // Head and hair bun.
  ctx.fillStyle = PALETTE.sariSkin;
  ctx.beginPath();
  ctx.arc(0, -110, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.sariHair;
  ctx.beginPath();
  ctx.arc(-1, -114, 12.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-9, -122, 5, 0, Math.PI * 2);
  ctx.fill();
  // Hair tie.
  ctx.fillStyle = PALETTE.sariSash;
  ctx.fillRect(-12, -124, 5, 3);
  ctx.restore();
}

/** Pak Darma: tall, navy coat, grey beard, flat cap — a keeper's silhouette. */
function drawDarma(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Long navy coat.
  ctx.fillStyle = PALETTE.darmaCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -128);
  ctx.lineTo(16, -128);
  ctx.lineTo(21, -6);
  ctx.lineTo(-21, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.darmaCoatDark;
  ctx.fillRect(-21, -10, 42, 5);
  // Brass buttons.
  ctx.fillStyle = '#d8b25c';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -104 + i * 16, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms, hands clasped.
  ctx.strokeStyle = PALETTE.darmaCoat;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -122);
  ctx.lineTo(-8, -84);
  ctx.moveTo(14, -122);
  ctx.lineTo(8, -84);
  ctx.stroke();
  // Head, grey beard, flat cap.
  ctx.fillStyle = PALETTE.darmaSkin;
  ctx.beginPath();
  ctx.arc(0, -142, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.darmaBeard;
  ctx.beginPath();
  ctx.moveTo(-11, -136);
  ctx.quadraticCurveTo(0, -112, 11, -136);
  ctx.quadraticCurveTo(0, -128, -11, -136);
  ctx.fill();
  ctx.fillStyle = '#24303e';
  ctx.beginPath();
  ctx.ellipse(0, -152, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-15, -158, 30, 6);
  ctx.restore();
}

/** The cat, curled by the hearth. */
function drawCat(ctx, x, y, fed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c98a4b';
  ellipse(ctx, 0, -8, 26, 12);
  ctx.beginPath();
  ctx.arc(24, -16, 9, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(18, -22);
  ctx.lineTo(20, -30);
  ctx.lineTo(24, -23);
  ctx.moveTo(26, -23);
  ctx.lineTo(29, -30);
  ctx.lineTo(31, -22);
  ctx.fill();
  // Tail, curled.
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -6);
  ctx.quadraticCurveTo(-38, -14, -30, -26);
  ctx.stroke();
  // Eye: open amber when hungry, a contented line when fed.
  ctx.fillStyle = '#1d1410';
  if (fed) {
    ctx.strokeStyle = '#1d1410';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(25, -16, 3, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(26, -17, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- scenes ----

function drawCottage(ctx, state) {
  const t = state.time;
  // Walls: warm plaster, darker toward the floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 700);
  wall.addColorStop(0, PALETTE.cottageWall);
  wall.addColorStop(1, PALETTE.cottageWallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 700);
  // Timber beams.
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(0, 0, W, 26);
  ctx.fillRect(0, 240, W, 14);
  for (let i = 0; i < 5; i += 1) ctx.fillRect(120 + i * 260, 26, 18, 214);
  // Floorboards.
  const floor = ctx.createLinearGradient(0, 636, 0, 700);
  floor.addColorStop(0, PALETTE.cottageFloor);
  floor.addColorStop(1, PALETTE.cottageFloorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 636, W, 64);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 648; y < 700; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Framed coastal chart and a hanging lantern fill the bare wall.
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(448, 96, 190, 128);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(458, 106, 170, 108);
  ctx.strokeStyle = '#2e5a8a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(458, 180);
  ctx.quadraticCurveTo(520, 150, 560, 170);
  ctx.quadraticCurveTo(600, 190, 628, 160);
  ctx.stroke();
  ctx.strokeStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.moveTo(500, 214);
  ctx.lineTo(500, 130);
  ctx.lineTo(590, 214);
  ctx.closePath();
  ctx.stroke();
  text(ctx, 'TANJUNG KARANG', 543, 128, `bold 11px ${FONT_UI}`, '#5a4318', 'center');
  // Hanging lantern from the beam.
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(700, 26);
  ctx.lineTo(700, 110);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(700, 140, 4, 700, 140, 60);
  lampGlow.addColorStop(0, 'rgba(255, 200, 110, 0.5)');
  lampGlow.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(640, 80, 120, 120);
  ctx.fillStyle = '#2b2118';
  rr(ctx, 686, 112, 28, 44, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(691, 122, 18, 24);
  // Window: night sea and the dark lighthouse, the scene's cold focal point.
  ctx.fillStyle = '#1a2436';
  rr(ctx, 72, 150, 150, 190, 10);
  ctx.fill();
  const sea = ctx.createLinearGradient(0, 220, 0, 330);
  sea.addColorStop(0, '#0e1c2e');
  sea.addColorStop(1, '#274b63');
  ctx.fillStyle = sea;
  ctx.fillRect(82, 220, 130, 110);
  ctx.fillStyle = '#dfe9f2';
  ctx.beginPath();
  ctx.arc(190, 185, 16, 0, Math.PI * 2);
  ctx.fill();
  // The lighthouse, dark.
  ctx.fillStyle = '#0b1220';
  ctx.beginPath();
  ctx.moveTo(120, 330);
  ctx.lineTo(128, 250);
  ctx.lineTo(146, 250);
  ctx.lineTo(154, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(126, 238, 22, 14);
  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 8;
  ctx.strokeRect(72, 150, 150, 190);
  ctx.beginPath();
  ctx.moveTo(147, 150);
  ctx.lineTo(147, 340);
  ctx.moveTo(72, 245);
  ctx.lineTo(222, 245);
  ctx.stroke();
  // Hearth: stone arch, glowing fire, hanging kettle.
  ctx.fillStyle = '#5b5348';
  ctx.beginPath();
  ctx.moveTo(190, 640);
  ctx.lineTo(190, 420);
  ctx.quadraticCurveTo(300, 360, 410, 420);
  ctx.lineTo(410, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.moveTo(230, 640);
  ctx.lineTo(230, 470);
  ctx.quadraticCurveTo(300, 430, 370, 470);
  ctx.lineTo(370, 640);
  ctx.closePath();
  ctx.fill();
  // Fire: flickering tongues.
  const flick = 0.75 + Math.sin(t * 7) * 0.12 + Math.sin(t * 13.7) * 0.08;
  const glow = ctx.createRadialGradient(300, 560, 10, 300, 560, 190 * flick);
  glow.addColorStop(0, 'rgba(255, 170, 60, 0.55)');
  glow.addColorStop(1, 'rgba(255, 120, 30, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(110, 370, 380, 270);
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.moveTo(300, 640);
  ctx.quadraticCurveTo(262 - Math.sin(t * 9) * 8, 560, 300, 500 - Math.sin(t * 6) * 10);
  ctx.quadraticCurveTo(338 + Math.sin(t * 8) * 8, 560, 300, 640);
  ctx.fill();
  ctx.fillStyle = PALETTE.fireGlow;
  ctx.beginPath();
  ctx.moveTo(300, 640);
  ctx.quadraticCurveTo(276, 580, 300, 540);
  ctx.quadraticCurveTo(324, 580, 300, 640);
  ctx.fill();
  // Logs and kettle.
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(258, 624, 84, 12);
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(300, 420);
  ctx.lineTo(300, 470);
  ctx.stroke();
  ctx.fillStyle = '#22262b';
  ctx.beginPath();
  ctx.arc(300, 500, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a4048';
  ctx.beginPath();
  ctx.arc(300, 492, 26, Math.PI, 0);
  ctx.fill();
  // Table with cup, fish and logbook.
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(560, 560, 190, 14);
  ctx.fillRect(575, 574, 12, 62);
  ctx.fillRect(723, 574, 12, 62);
  ctx.fillStyle = '#8a5f3d';
  ctx.fillRect(560, 560, 190, 5);
  // Enamel cup.
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(600, 536, 22, 24);
  ctx.strokeStyle = '#2e5a8a';
  ctx.lineWidth = 2;
  ctx.strokeRect(600, 536, 22, 24);
  // Dried fish.
  ctx.fillStyle = '#c98a4b';
  ctx.beginPath();
  ctx.ellipse(668, 552, 26, 7, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(692, 548);
  ctx.lineTo(706, 540);
  ctx.lineTo(706, 558);
  ctx.closePath();
  ctx.fill();
  // Logbook.
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(700, 540, 34, 20);
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(704, 543, 26, 14);
  // Dresser with drawer, right side.
  ctx.fillStyle = '#5d3c28';
  ctx.fillRect(950, 380, 150, 256);
  ctx.fillStyle = '#7a5238';
  ctx.fillRect(960, 392, 130, 100);
  ctx.fillRect(960, 504, 130, 120);
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  ctx.strokeRect(960, 392, 130, 100);
  ctx.strokeRect(960, 504, 130, 120);
  ctx.fillStyle = '#d8b25c';
  ctx.beginPath();
  ctx.arc(1025, 442, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1025, 564, 6, 0, Math.PI * 2);
  ctx.fill();
  // Stair door, far right, with a brass lock.
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(1120, 300, 110, 336);
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(1130, 312, 90, 324);
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  ctx.strokeRect(1130, 312, 90, 324);
  ctx.fillStyle = '#d8b25c';
  ctx.beginPath();
  ctx.arc(1200, 470, 7, 0, Math.PI * 2);
  ctx.fill();
  // Rug.
  ctx.fillStyle = '#7a2e2e';
  ellipse(ctx, 640, 668, 220, 22);
  ctx.fillStyle = '#a84a3c';
  ellipse(ctx, 640, 668, 170, 15);
  // Cat by the hearth.
  drawCat(ctx, 470, 636, state.flags.catFed);
  // Pak Darma stands by the dresser.
  drawDarma(ctx, 820, 636, -1);
}

function drawLampRoom(ctx, state) {
  const t = state.time;
  const lit = state.flags.lampLit;
  // Night sky through the glass walls.
  const sky = ctx.createLinearGradient(0, 0, 0, 700);
  sky.addColorStop(0, '#0b1226');
  sky.addColorStop(0.6, '#16233d');
  sky.addColorStop(1, '#274b63');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 700);
  // Stars.
  ctx.fillStyle = '#dfe9f2';
  const stars = [[90, 90], [210, 60], [340, 120], [470, 70], [820, 80], [950, 130], [1100, 60], [1200, 150], [620, 50], [760, 160]];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 2 + sx);
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.globalAlpha = 1;
  // Sea far below, through the glass.
  ctx.fillStyle = '#12283a';
  ctx.fillRect(0, 560, W, 140);
  ctx.strokeStyle = 'rgba(180, 210, 230, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const y = 590 + i * 18;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 80) ctx.lineTo(x, y + Math.sin(t * 1.4 + x * 0.01 + i) * 3);
    ctx.stroke();
  }
  // Steel frame and mullions.
  ctx.fillStyle = PALETTE.lampSteelDark;
  for (let i = 0; i <= 8; i += 1) ctx.fillRect(i * 160 - 6, 0, 12, 700);
  ctx.fillRect(0, 0, W, 22);
  ctx.fillRect(0, 556, W, 16);
  // Floor: iron plates.
  ctx.fillStyle = PALETTE.lampSteel;
  ctx.fillRect(0, 636, W, 64);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 636);
    ctx.lineTo(x, 700);
    ctx.stroke();
  }
  // The beam, when the lamp is lit: a slow sweep across the sea.
  if (lit) {
    const angle = Math.sin(t * 0.35) * 0.5;
    ctx.save();
    ctx.translate(640, 330);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.85)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(640, -150);
    ctx.lineTo(640, 150);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(640, 330, 20, 640, 330, 320);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.5)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(320, 10, 640, 640);
  }
  // The great lens: concentric prisms around a bright heart.
  ctx.fillStyle = '#8a94a0';
  ctx.fillRect(600, 170, 80, 330);
  const lensGlow = lit ? 1 : 0.25;
  ctx.save();
  ctx.globalAlpha = lensGlow;
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#cfe8ef' : '#9fc6d4';
    ctx.beginPath();
    ctx.ellipse(640, 330, 60 - i * 7, 120 - i * 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#5a646e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 330, 62, 122, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Burner pedestal and reservoir.
  ctx.fillStyle = PALETTE.lampSteelDark;
  ctx.fillRect(606, 500, 68, 136);
  ctx.fillStyle = '#6a7682';
  ctx.fillRect(596, 490, 88, 16);
  // Flame, when lit.
  if (lit) {
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.moveTo(640, 500);
    ctx.quadraticCurveTo(622 - Math.sin(t * 8) * 4, 470, 640, 442 - Math.sin(t * 5) * 5);
    ctx.quadraticCurveTo(658 + Math.sin(t * 7) * 4, 470, 640, 500);
    ctx.fill();
  }
  // Oil gauge on the right wall.
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(930, 420, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath();
  ctx.arc(930, 420, 28, 0, Math.PI * 2);
  ctx.fill();
  const needle = state.flags.lampFilled ? -0.9 : -2.4;
  ctx.strokeStyle = '#a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(930, 420);
  ctx.lineTo(930 + Math.cos(needle) * 22, 420 + Math.sin(needle) * 22);
  ctx.stroke();
  text(ctx, 'OIL', 930, 462, `bold 13px ${FONT_UI}`, '#f4ead8', 'center');
  // Stairs down, left: a spiral suggestion.
  ctx.strokeStyle = PALETTE.lampSteelDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(150, 636);
  ctx.quadraticCurveTo(90, 540, 150, 470);
  ctx.quadraticCurveTo(210, 400, 150, 360);
  ctx.stroke();
  ctx.fillStyle = PALETTE.lampSteel;
  for (let i = 0; i < 4; i += 1) ctx.fillRect(120 + i * 8, 620 - i * 52, 60, 10);
  // Gallery rail, right.
  ctx.strokeStyle = PALETTE.lampSteelDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(1040, 560);
  ctx.lineTo(1240, 560);
  ctx.stroke();
  for (let x = 1060; x <= 1220; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, 636);
    ctx.stroke();
  }
}

function drawShore(ctx, state) {
  const t = state.time;
  const lit = state.flags.lampLit;
  // Dusk sky: violet down to an ember horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, PALETTE.duskTop);
  sky.addColorStop(0.55, PALETTE.duskMid);
  sky.addColorStop(1, PALETTE.duskHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 430);
  // Low sun, half in the sea, clear of the boat.
  const sun = ctx.createRadialGradient(700, 400, 10, 700, 400, 180);
  sun.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  sun.addColorStop(0.4, 'rgba(255, 160, 90, 0.5)');
  sun.addColorStop(1, 'rgba(255, 160, 90, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(500, 200, 400, 400);
  ctx.fillStyle = '#ffd68c';
  ctx.beginPath();
  ctx.arc(700, 400, 42, 0, Math.PI * 2);
  ctx.fill();
  // The lighthouse on the headland, its beam sweeping when lit.
  ctx.fillStyle = '#1d2436';
  ctx.beginPath();
  ctx.moveTo(60, 430);
  ctx.lineTo(86, 180);
  ctx.lineTo(118, 180);
  ctx.lineTo(144, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e3a52';
  ctx.fillRect(76, 200, 52, 26);
  ctx.fillRect(80, 240, 44, 22);
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a4a63';
  ctx.fillRect(82, 158, 40, 24);
  if (lit) {
    const angle = -0.5 + Math.sin(t * 0.3) * 0.35;
    ctx.save();
    ctx.translate(102, 170);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(255, 224, 140, 0.7)');
    beam.addColorStop(1, 'rgba(255, 224, 140, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(700, -90);
    ctx.lineTo(700, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Sea: dark bands with a gold path under the sun.
  const sea = ctx.createLinearGradient(0, 420, 0, 640);
  sea.addColorStop(0, PALETTE.sea);
  sea.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 420, W, 220);
  ctx.fillStyle = 'rgba(255, 200, 120, 0.35)';
  for (let i = 0; i < 7; i += 1) {
    const w = 60 + i * 26;
    ctx.fillRect(700 - w / 2, 430 + i * 26, w, 5);
  }
  ctx.strokeStyle = 'rgba(200, 225, 240, 0.2)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const y = 450 + i * 34;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 90) ctx.lineTo(x, y + Math.sin(t * 1.2 + x * 0.008 + i * 2) * 4);
    ctx.stroke();
  }
  // The supply boat at anchor.
  ctx.save();
  ctx.translate(880, 470 + Math.sin(t * 1.1) * 3);
  ctx.fillStyle = '#5a3a28';
  ctx.beginPath();
  ctx.moveTo(-90, 0);
  ctx.lineTo(90, 0);
  ctx.lineTo(66, 34);
  ctx.lineTo(-66, 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5238';
  ctx.fillRect(-90, -4, 180, 8);
  ctx.fillStyle = '#2e3a52';
  ctx.fillRect(-8, -110, 10, 112);
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath();
  ctx.moveTo(4, -106);
  ctx.lineTo(64, -52);
  ctx.lineTo(4, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a84a3c';
  ctx.fillRect(-40, -30, 80, 26);
  ctx.restore();
  // Rocky shore and sand in the foreground.
  ctx.fillStyle = PALETTE.sand;
  ctx.fillRect(0, 640, W, 60);
  ctx.fillStyle = PALETTE.rock;
  ellipse(ctx, 150, 640, 190, 46);
  ellipse(ctx, 1150, 646, 210, 50);
  ellipse(ctx, 640, 652, 260, 34);
  ctx.fillStyle = PALETTE.rockDark;
  ellipse(ctx, 150, 652, 150, 30);
  ellipse(ctx, 1150, 658, 170, 32);
  // Rock pools with glints.
  ctx.fillStyle = '#3a5a70';
  ellipse(ctx, 150, 620, 60, 14);
  ellipse(ctx, 1150, 626, 66, 14);
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  ctx.fillRect(128, 616, 18, 3);
  ctx.fillRect(1128, 622, 18, 3);
  // Signal lantern on a post, right.
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(1126, 470, 8, 170);
  ctx.fillStyle = lit ? '#ffd76a' : '#5a646e';
  rr(ctx, 1108, 430, 44, 48, 6);
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.strokeRect(1108, 430, 44, 48);
  if (lit) {
    const lg = ctx.createRadialGradient(1130, 454, 4, 1130, 454, 70);
    lg.addColorStop(0, 'rgba(255, 214, 106, 0.5)');
    lg.addColorStop(1, 'rgba(255, 214, 106, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(1060, 384, 140, 140);
  }
  // Pak Darma at the water's edge.
  drawDarma(ctx, 420, 640, 1);
}

// ---- hotspots, characters, dialogue, strip, ending ----

function drawHotspots(ctx, state, hover) {
  const scene = SCENES[state.scene];
  const showAll = state.shotMode === true;
  for (const hotspot of scene.hotspots) {
    const isHover = hover && hover.id === hotspot.id;
    if (!showAll && !isHover) continue;
    const pulse = 1 + Math.sin(state.time * 4) * 0.12;
    ctx.save();
    ctx.globalAlpha = isHover ? 1 : 0.92;
    // Marker dot.
    ctx.fillStyle = PALETTE.hotspot;
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, 7 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 215, 106, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, 12 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    // Label pill above the dot; when dialogue is open, keep the pill clear of the box.
    ctx.font = `600 15px ${FONT_UI}`;
    const w = ctx.measureText(hotspot.label).width + 22;
    const lx = Math.max(8, Math.min(W - w - 8, hotspot.x - w / 2));
    let ly = hotspot.y - hotspot.r - 34;
    if (state.dialogue) ly = Math.min(ly, DIALOG.y - 32);
    ctx.fillStyle = 'rgba(20, 14, 22, 0.88)';
    rr(ctx, lx, ly, w, 26, 13);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hotspot;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, hotspot.label, lx + w / 2, ly + 18, `600 15px ${FONT_UI}`, PALETTE.hotspot, 'center');
    ctx.restore();
  }
}

function drawCharacters(ctx, state) {
  const sari = state.sari;
  // Ground shadows.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, sari.x, sari.y + 2, 26, 6);
  const phase = state.sari.moving ? (state.time * 9) % (Math.PI * 2) : 0;
  drawSari(ctx, sari.x, sari.y, sari.facing, phase, sari.moving);
}

function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const box = DIALOG;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, box.x, box.y, box.width, box.height, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker tag.
  ctx.font = `bold 15px ${FONT_UI}`;
  const tag = state.dialogue.speaker.toUpperCase();
  const tagW = ctx.measureText(tag).width + 24;
  ctx.fillStyle = PALETTE.panelEdge;
  rr(ctx, box.x + 18, box.y - 14, tagW, 28, 14);
  ctx.fill();
  text(ctx, tag, box.x + 18 + tagW / 2, box.y + 6, `bold 15px ${FONT_UI}`, '#241a10', 'center');
  // Text, wrapped.
  ctx.font = `italic 22px ${FONT}`;
  const lines = wrapText(ctx, state.dialogue.text, box.width - 72);
  lines.forEach((line, i) => {
    text(ctx, line, box.x + 36, box.y + 46 + i * 30, `italic 22px ${FONT}`, PALETTE.ink);
  });
  // Continue hint.
  text(ctx, 'click to continue  ▸', box.x + box.width - 24, box.y + box.height - 14, `12px ${FONT_UI}`, PALETTE.inkDim, 'right');
}

function drawStrip(ctx, state, hover) {
  // Strip background.
  ctx.fillStyle = '#171019';
  ctx.fillRect(0, STRIP.y, W, STRIP.height);
  ctx.fillStyle = '#2b1d2e';
  ctx.fillRect(0, STRIP.y, W, 3);
  // Scene name, left of the verb buttons — hidden while dialogue is open, since the
  // dialogue box covers exactly that corner.
  if (!state.dialogue) text(ctx, SCENES[state.scene].title, 24, STRIP.y - 12, `bold 15px ${FONT_UI}`, PALETTE.inkDim);
  // Verb buttons.
  for (const button of verbButtons()) {
    const active = state.verb === button.verb;
    const isHover = hover && hover.verb === button.verb;
    ctx.fillStyle = active ? PALETTE.panelEdge : '#2b1d2e';
    rr(ctx, button.x, button.y, button.w, button.h, 10);
    ctx.fill();
    if (isHover && !active) {
      ctx.strokeStyle = PALETTE.hotspot;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    text(ctx, VERB_LABEL[button.verb], button.x + button.w / 2, button.y + 28, `bold 15px ${FONT_UI}`, active ? '#241a10' : PALETTE.ink, 'center');
    text(ctx, `(${button.verb === 'look' ? '1' : button.verb === 'use' ? '2' : '3'})`, button.x + button.w / 2, button.y + 50, `12px ${FONT_UI}`, active ? '#5a4318' : PALETTE.inkDim, 'center');
  }
  // Inventory slots.
  text(ctx, 'INVENTORY', 470, 712, `bold 12px ${FONT_UI}`, PALETTE.inkDim);
  for (const slot of inventorySlots(state)) {
    ctx.fillStyle = '#241a26';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.fill();
    ctx.strokeStyle = state.selected === slot.item ? PALETTE.hotspot : '#4a3548';
    ctx.lineWidth = state.selected === slot.item ? 3 : 1.5;
    ctx.stroke();
    if (slot.item) {
      drawItemIcon(ctx, slot.item, slot.x + slot.w / 2, slot.y + slot.h / 2 + 4);
      text(ctx, ITEMS[slot.item].name, slot.x + slot.w / 2, slot.y + slot.h - 6, `11px ${FONT_UI}`, PALETTE.ink, 'center');
    }
  }
  // Narration line, right side.
  if (state.narration) {
    ctx.font = `italic 16px ${FONT}`;
    const lines = wrapText(ctx, state.narration, 300);
    lines.forEach((line, i) => {
      text(ctx, line, 1256, 736 + i * 20, `italic 16px ${FONT}`, PALETTE.inkDim, 'right');
    });
  } else {
    const hint = state.selected
      ? `Holding: ${ITEMS[state.selected].name} — click a hotspot to use it`
      : 'Click to walk. Hover a hotspot to see what answers back.';
    text(ctx, hint, 1256, 736, `italic 15px ${FONT}`, PALETTE.inkDim, 'right');
    text(ctx, 'Right-click cycles Look / Use / Talk', 1256, 760, `12px ${FONT_UI}`, PALETTE.inkDim, 'right');
  }
}

/** A small drawn icon for each inventory item. */
function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'oil') {
    ctx.fillStyle = '#8a94a0';
    rr(ctx, -14, -12, 28, 24, 4);
    ctx.fill();
    ctx.fillStyle = '#5a646e';
    ctx.fillRect(-14, -16, 10, 6);
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(22, -16);
    ctx.lineTo(22, 2);
    ctx.lineTo(14, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d8b25c';
    ctx.fillRect(-6, -4, 12, 3);
  } else if (id === 'matches') {
    ctx.fillStyle = '#a84a3c';
    rr(ctx, -14, -10, 28, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(-10, -6, 20, 4);
    ctx.fillStyle = '#e0a83c';
    ctx.beginPath();
    ctx.arc(8, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-2, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d8b25c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 7);
    ctx.moveTo(19, 0);
    ctx.lineTo(19, 7);
    ctx.stroke();
  } else if (id === 'cup') {
    ctx.fillStyle = '#e8e2d2';
    ctx.fillRect(-11, -8, 22, 18);
    ctx.strokeStyle = '#2e5a8a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-11, -8, 22, 18);
    ctx.beginPath();
    ctx.arc(13, 1, 6, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else if (id === 'tea') {
    ctx.fillStyle = '#e8e2d2';
    ctx.fillRect(-11, -8, 22, 18);
    ctx.strokeStyle = '#2e5a8a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-11, -8, 22, 18);
    ctx.beginPath();
    ctx.arc(13, 1, 6, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(180, 140, 90, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.quadraticCurveTo(-7, -19, -4, -24);
    ctx.moveTo(4, -14);
    ctx.quadraticCurveTo(7, -19, 4, -24);
    ctx.stroke();
  } else if (id === 'fish') {
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(26, -7);
    ctx.lineTo(26, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1410';
    ctx.beginPath();
    ctx.arc(-12, -1, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCursor(ctx, state, hover, mouse) {
  // A small verb badge that follows the pointer and says what answers back: the verb
  // in a gold pill, with a ring when a hotspot is under it.
  const verb = state.selected ? 'Use' : VERB_LABEL[state.verb];
  const label = hover && hover.id ? `${verb}: ${hover.label}` : verb;
  ctx.save();
  ctx.font = `600 13px ${FONT_UI}`;
  const w = ctx.measureText(label).width + 20;
  const x = Math.max(8, Math.min(W - w - 8, mouse.x + 16));
  const y = Math.max(8, Math.min(H - 30, mouse.y + 14));
  ctx.fillStyle = 'rgba(20, 14, 22, 0.9)';
  rr(ctx, x, y, w, 24, 12);
  ctx.fill();
  ctx.strokeStyle = hover && hover.id ? PALETTE.hotspot : '#6a5570';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + 17, `600 13px ${FONT_UI}`, hover && hover.id ? PALETTE.hotspot : PALETTE.ink, 'center');
  if (hover && hover.id) {
    ctx.strokeStyle = PALETTE.hotspot;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 10, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(10, 8, 16, 0.82)';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, 190, 130, 900, 480, 18);
  ctx.stroke();
  ctx.fillStyle = 'rgba(20, 14, 22, 0.95)';
  rr(ctx, 190, 130, 900, 480, 18);
  ctx.fill();
  text(ctx, '— THE END —', 640, 200, `bold 20px ${FONT_UI}`, PALETTE.panelEdge, 'center');
  ctx.font = `bold 40px ${FONT}`;
  const titleLines = wrapText(ctx, ENDING.title, 780);
  titleLines.forEach((line, i) => {
    text(ctx, line, 640, 260 + i * 48, `bold 40px ${FONT}`, PALETTE.ink, 'center');
  });
  ctx.font = `italic 21px ${FONT}`;
  ENDING.lines.forEach((line, i) => {
    text(ctx, line, 640, 380 + i * 32, `italic 21px ${FONT}`, PALETTE.ink, 'center');
  });
  const memory = ENDING.memoryLine[endingMemory(state)];
  ctx.font = `italic 19px ${FONT}`;
  const memLines = wrapText(ctx, memory, 760);
  memLines.forEach((line, i) => {
    text(ctx, line, 640, 470 + i * 28, `italic 19px ${FONT}`, PALETTE.inkDim, 'center');
  });
  text(ctx, 'Thank you for playing — The Last Light of Tanjung Karang', 640, 570, `15px ${FONT_UI}`, PALETTE.inkDim, 'center');
}

function drawTitle(ctx, state) {
  if (state.ended) return;
  text(ctx, SCENES[state.scene].title, 24, 36, `bold 24px ${FONT}`, PALETTE.ink);
  const subtitle = state.scene === 'lamp' && state.flags.lampLit
    ? 'The great lens burns bright — the beam sweeps the sea'
    : SCENES[state.scene].subtitle;
  text(ctx, subtitle, 24, 60, `italic 15px ${FONT}`, PALETTE.inkDim);
}

export { DIALOGUE };
