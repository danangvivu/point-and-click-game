// Every picture the game draws, in canvas primitives: no image is loaded,
// so the art is the code's own. Two painted scenes, two people who read by
// silhouette, and the lamp's beam when it comes back.

import { FIELD, MARA, PALETTE as P } from './config.js';
import { OBJECTIVE, WIN_HINT, WIN_LINE, WIN_TITLE } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function stoneWall(ctx, base, dark, top, bottom) {
  ctx.fillStyle = base;
  ctx.fillRect(0, top, FIELD.width, bottom - top);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  for (let y = top + 34; y < bottom; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  for (let row = 0; row < 4; row += 1) {
    const y = top + 34 + row * 46;
    const offset = row % 2 === 0 ? 60 : 130;
    for (let x = offset; x < FIELD.width; x += 170) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 46);
      ctx.stroke();
    }
  }
}

function woodFloor(ctx) {
  ctx.fillStyle = P.floorWood;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.strokeStyle = P.floorWoodDark;
  ctx.lineWidth = 2;
  for (let y = FIELD.groundY + 24; y < FIELD.height; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  for (let x = 90; x < FIELD.width; x += 190) {
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY);
    ctx.lineTo(x, FIELD.height);
    ctx.stroke();
  }
}

/** The sea through a window: rain, grey waves, and the Kestrel's lights. */
function seaView(ctx, x, y, w, h, world) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = P.nightSky;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.seaDark;
  ctx.fillRect(x, y + h * 0.55, w, h * 0.45);
  // Waves.
  ctx.strokeStyle = '#274b63';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    const wy = y + h * (0.62 + row * 0.12);
    ctx.beginPath();
    for (let wx = x; wx <= x + w; wx += 14) {
      const wave = Math.sin((wx + world.time * 30 + row * 40) * 0.06) * 3;
      if (wx === x) ctx.moveTo(wx, wy + wave);
      else ctx.lineTo(wx, wy + wave);
    }
    ctx.stroke();
  }
  // The Kestrel, steaming closer: three warm lights on the water.
  const shipX = x + w * 0.62 - world.time * 1.2;
  const shipY = y + h * 0.66;
  ctx.fillStyle = '#1c2f42';
  ctx.fillRect(shipX - 26, shipY - 8, 52, 10);
  ctx.fillStyle = P.glassGlow;
  ctx.beginPath();
  ctx.arc(shipX - 14, shipY - 12, 3, 0, Math.PI * 2);
  ctx.arc(shipX, shipY - 14, 3, 0, Math.PI * 2);
  ctx.arc(shipX + 14, shipY - 12, 3, 0, Math.PI * 2);
  ctx.fill();
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(188, 214, 232, 0.35)';
  ctx.lineWidth = 1;
  for (const drop of world.rain) {
    const rx = x + ((drop.x * 0.7 + drop.y * 0.3) % w);
    const ry = y + (drop.y % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 12);
    ctx.stroke();
  }
  ctx.restore();
  // Window frame.
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

/** The great lamp: a Fresnel lens in a brass housing, dark or blazing. */
function drawLamp(ctx, world) {
  const cx = 640;
  const cy = 300;
  if (world.lampLit) {
    // The beam sweeps the night, slow and wide.
    const angle = Math.sin(world.time * 0.45) * 0.5;
    const beamEnd = cy + Math.sin(angle) * 220;
    const beam = ctx.createLinearGradient(cx, cy, cx + 640, beamEnd);
    beam.addColorStop(0, 'rgba(255, 217, 119, 0.92)');
    beam.addColorStop(1, 'rgba(255, 217, 119, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx + 60, cy - 58);
    ctx.lineTo(cx + 640, beamEnd - 185);
    ctx.lineTo(cx + 640, beamEnd + 185);
    ctx.lineTo(cx + 60, cy + 58);
    ctx.closePath();
    ctx.fill();
    // A brighter core inside the beam, so the light reads at a glance.
    const core = ctx.createLinearGradient(cx, cy, cx + 640, beamEnd);
    core.addColorStop(0, 'rgba(255, 246, 216, 0.55)');
    core.addColorStop(1, 'rgba(255, 246, 216, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.moveTo(cx + 60, cy - 22);
    ctx.lineTo(cx + 640, beamEnd - 70);
    ctx.lineTo(cx + 640, beamEnd + 70);
    ctx.lineTo(cx + 60, cy + 22);
    ctx.closePath();
    ctx.fill();
    // Warm light spills across the room.
    const glow = ctx.createRadialGradient(cx, cy, 40, cx, cy, 540);
    glow.addColorStop(0, 'rgba(255, 217, 119, 0.42)');
    glow.addColorStop(1, 'rgba(255, 217, 119, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  // Brass housing.
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(cx - 150, cy - 150, 300, 26);
  ctx.fillRect(cx - 150, cy + 124, 300, 26);
  ctx.fillStyle = P.brass;
  ctx.fillRect(cx - 12, cy - 176, 24, 26);
  ctx.fillRect(cx - 12, cy + 150, 24, 34);
  // Lens: concentric rings, glassy when dark, burning when lit.
  const lens = ctx.createRadialGradient(cx, cy, 10, cx, cy, 118);
  if (world.lampLit) {
    lens.addColorStop(0, '#fff6d8');
    lens.addColorStop(0.5, P.glassGlow);
    lens.addColorStop(1, '#e8a83c');
  } else {
    lens.addColorStop(0, '#5d7488');
    lens.addColorStop(0.6, P.lensGlass);
    lens.addColorStop(1, '#3c5266');
  }
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.fill();
  // The Fresnel rings are deliberately off-centre, with a brass strut across
  // the lens: concentric rings read as an archery target when the frame is
  // shrunk, so the lens must never be perfectly symmetrical.
  ctx.strokeStyle = P.brass;
  for (const [r, ox, oy, w] of [[88, 7, -5, 5], [58, -9, 6, 4], [30, 4, 8, 6]]) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // A vertical brass strut holds the lens, left of the wick and flame.
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(cx - 66, cy - 118, 9, 236);
  ctx.fillStyle = P.brass;
  ctx.fillRect(cx - 66, cy - 118, 9, 4);
  ctx.fillRect(cx - 66, cy + 114, 9, 4);
  // The wick: low in its cradle, or raised and burning.
  const wickTop = world.wickRaised ? cy + 118 : cy + 132;
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 118);
  ctx.lineTo(cx, wickTop + 14);
  ctx.stroke();
  if (world.lampLit) {
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 96, 10, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 100, 5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The reservoir, full or dry.
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(cx - 70, cy + 150, 140, 30);
  ctx.fillStyle = world.lampOiled ? '#7a5a1e' : '#241a12';
  ctx.fillRect(cx - 62, cy + 156, 124, 18);
  // Match flash, a beat of light when the match strikes.
  if (world.matchFlash > 0) {
    ctx.fillStyle = `rgba(255, 223, 138, ${0.35 * world.matchFlash})`;
    ctx.beginPath();
    ctx.arc(cx, cy + 100, 60 * world.matchFlash + 20, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOilCan(ctx, world, x, y) {
  if (world.hasOil) return; // Taken: the shelf stands empty.
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x + 8, y + 30, 56, 44);
  ctx.fillStyle = P.brass;
  ctx.fillRect(x + 8, y + 30, 56, 12);
  ctx.beginPath();
  ctx.moveTo(x + 64, y + 38);
  ctx.lineTo(x + 86, y + 18);
  ctx.lineTo(x + 92, y + 26);
  ctx.lineTo(x + 70, y + 48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 36, y + 22, 12, Math.PI, 0);
  ctx.stroke();
}

function drawCrank(ctx, world) {
  const cx = 896;
  const cy = 490;
  const turn = world.wickRaised ? world.time * 0.4 : 0;
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, FIELD.groundY);
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(turn);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
}

function drawStairsDoor(ctx, x, y, label) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(x - 6, y - 6, 128, 240);
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(x, y, 116, 228);
  ctx.strokeStyle = '#4a331f';
  ctx.lineWidth = 3;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y + i * 44);
    ctx.lineTo(x + 116, y + i * 44);
    ctx.stroke();
  }
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(x + 96, y + 120, 7, 0, Math.PI * 2);
  ctx.fill();
  // A small wooden sign above the door: a label below it would sit under
  // the dialogue bar, so the name lives here, where it can be read.
  ctx.fillStyle = '#5d4128';
  roundRect(ctx, x - 6, y - 34, 128, 24, 6);
  ctx.fill();
  ctx.strokeStyle = '#4a331f';
  ctx.lineWidth = 2;
  roundRect(ctx, x - 6, y - 34, 128, 24, 6);
  ctx.stroke();
  ctx.fillStyle = P.textWarm;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 58, y - 17);
}

/** Mara, in her red coat: she reads by silhouette, and bobs as she walks. */
function drawMara(ctx, world) {
  const m = world.mara;
  const bob = m.walking ? Math.abs(Math.sin(m.bob)) * 4 : 0;
  const x = m.x;
  const feet = FIELD.groundY - bob;
  const h = MARA.height;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(m.facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat: a long red bell.
  ctx.fillStyle = P.maraCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -h + 34);
  ctx.quadraticCurveTo(0, -h + 26, 16, -h + 34);
  ctx.lineTo(22, -8);
  ctx.quadraticCurveTo(0, -2, -22, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.maraCoatDark;
  ctx.fillRect(-22, -14, 44, 6);
  // Head, hair, and the keeper's scarf.
  ctx.fillStyle = P.maraSkin;
  ctx.beginPath();
  ctx.arc(2, -h + 18, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.maraHair;
  ctx.beginPath();
  ctx.arc(0, -h + 14, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-14, -h + 12, 6, 26);
  ctx.fillStyle = P.glassGlow;
  ctx.fillRect(-16, -h + 34, 32, 6);
  // Legs, stepping when she walks.
  const step = m.walking ? Math.sin(m.bob) * 7 : 0;
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(6, -8);
  ctx.lineTo(6 - step, 0);
  ctx.stroke();
  ctx.restore();
}

/** Old Tom, asleep by the fire until you wake him with a question. */
function drawTom(ctx, world) {
  const x = 890;
  const feet = FIELD.groundY;
  const dozing = world.tomTalks === 0;
  // Armchair.
  ctx.fillStyle = '#5a2e22';
  roundRect(ctx, x - 78, feet - 128, 156, 128, 16);
  ctx.fill();
  ctx.fillStyle = '#6e3a2a';
  roundRect(ctx, x - 78, feet - 168, 156, 56, 16);
  ctx.fill();
  // Tom: green coat, white beard, flat cap.
  ctx.fillStyle = P.tomCoat;
  ctx.beginPath();
  ctx.moveTo(x - 30, feet - 118);
  ctx.quadraticCurveTo(x, feet - 132, x + 30, feet - 118);
  ctx.lineTo(x + 36, feet - 40);
  ctx.lineTo(x - 36, feet - 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.tomSkin;
  ctx.beginPath();
  ctx.arc(x, feet - 138, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d5';
  ctx.beginPath();
  ctx.moveTo(x - 18, feet - 128);
  ctx.quadraticCurveTo(x, feet - 96, x + 18, feet - 128);
  ctx.quadraticCurveTo(x, feet - 116, x - 18, feet - 128);
  ctx.fill();
  ctx.fillStyle = P.tomHair;
  ctx.beginPath();
  ctx.arc(x, feet - 152, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2e4a33';
  ctx.fillRect(x - 22, feet - 158, 44, 8);
  // Eyes: closed while he dozes, open once spoken to.
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 2;
  if (dozing) {
    ctx.beginPath();
    ctx.moveTo(x - 10, feet - 140);
    ctx.lineTo(x - 4, feet - 140);
    ctx.moveTo(x + 4, feet - 140);
    ctx.lineTo(x + 10, feet - 140);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(x - 7, feet - 140, 2, 0, Math.PI * 2);
    ctx.arc(x + 7, feet - 140, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // His pipe, when he is awake enough to hold it.
  if (!dozing) {
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 26, feet - 66);
    ctx.lineTo(x + 52, feet - 60);
    ctx.stroke();
  }
}

function drawFireplace(ctx, world) {
  const x = 190;
  const y = 196;
  ctx.fillStyle = '#3a3230';
  ctx.fillRect(x, y, 196, 300);
  ctx.fillStyle = '#17110d';
  roundRect(ctx, x + 34, y + 120, 128, 150, 60);
  ctx.fill();
  // The fire itself: three tall tongues that never sit still, over two logs.
  const flick = Math.sin(world.time * 9) * 5 + Math.sin(world.time * 23) * 3;
  ctx.fillStyle = '#4a2c14';
  roundRect(ctx, x + 48, y + 244, 100, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  roundRect(ctx, x + 56, y + 232, 84, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#e8641c';
  ctx.beginPath();
  ctx.moveTo(x + 48, y + 262);
  ctx.quadraticCurveTo(x + 74, y + 158 + flick, x + 108, y + 262);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2a41c';
  ctx.beginPath();
  ctx.moveTo(x + 64, y + 262);
  ctx.quadraticCurveTo(x + 90, y + 182 - flick, x + 122, y + 262);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe08a';
  ctx.beginPath();
  ctx.moveTo(x + 78, y + 262);
  ctx.quadraticCurveTo(x + 96, y + 204 + flick, x + 116, y + 262);
  ctx.closePath();
  ctx.fill();
  // Firelight on the wall.
  const glow = ctx.createRadialGradient(x + 98, y + 190, 20, x + 98, y + 190, 340);
  glow.addColorStop(0, 'rgba(242, 164, 28, 0.34)');
  glow.addColorStop(1, 'rgba(242, 164, 28, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Mantel, with a framed picture of the old lighthouse.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(x - 10, y + 96, 216, 18);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x + 76, y + 20, 44, 62);
  ctx.fillStyle = '#101827';
  ctx.fillRect(x + 82, y + 26, 32, 50);
  // A little lighthouse: white tower, red cap, one lit window.
  ctx.fillStyle = '#f2e6c9';
  ctx.fillRect(x + 94, y + 40, 8, 32);
  ctx.fillStyle = '#b3322c';
  ctx.beginPath();
  ctx.moveTo(x + 90, y + 40);
  ctx.lineTo(x + 98, y + 30);
  ctx.lineTo(x + 106, y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd977';
  ctx.beginPath();
  ctx.arc(x + 98, y + 46, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawDrawer(ctx, world) {
  const x = 1016;
  const y = 372;
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(x, y, 168, 228);
  ctx.strokeStyle = '#4a331f';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 10, y + 14, 148, 60);
  ctx.strokeRect(x + 10, y + 86, 148, 60);
  ctx.strokeRect(x + 10, y + 158, 148, 56);
  // The top drawer, open once its matches are taken.
  if (world.drawerOpened) {
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(x + 10, y + 14, 148, 26);
    ctx.fillStyle = '#241a12';
    ctx.fillRect(x + 14, y + 18, 140, 18);
  }
  ctx.fillStyle = P.brass;
  for (const ky of [44, 116, 186]) {
    ctx.beginPath();
    ctx.arc(x + 84, y + ky, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRug(ctx) {
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(580, 580, 110, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(580, 580, 84, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** A shelf in the lamp room, holding the oil can until it is taken. */
function drawShelf(ctx, world) {
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(120, 420, 140, 14);
  ctx.fillStyle = '#4a331f';
  ctx.fillRect(128, 434, 10, 26);
  ctx.fillRect(242, 434, 10, 26);
  drawOilCan(ctx, world, 150, 356);
}

function drawLampRoom(ctx, world) {
  stoneWall(ctx, P.wallLampRoom, P.wallLampRoomDark, 0, FIELD.groundY);
  woodFloor(ctx);
  // The round window on the sea.
  seaView(ctx, 984, 108, 188, 168, world);
  drawShelf(ctx, world);
  drawLamp(ctx, world);
  drawCrank(ctx, world);
  drawStairsDoor(ctx, 34, 372, '↓ cottage');
  // A coil of rope, for the room to feel lived in.
  ctx.strokeStyle = '#8a6d4a';
  ctx.lineWidth = 5;
  for (const r of [26, 18, 10]) {
    ctx.beginPath();
    ctx.arc(320, FIELD.groundY - 12, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawCottage(ctx, world) {
  stoneWall(ctx, P.wallCottage, P.wallCottageDark, 0, FIELD.groundY);
  woodFloor(ctx);
  drawRug(ctx);
  drawFireplace(ctx, world);
  drawTom(ctx, world);
  drawDrawer(ctx, world);
  drawStairsDoor(ctx, 34, 372, '↑ lamp room');
  // The cottage window: rain, and the lighthouse beam once it returns.
  ctx.save();
  ctx.beginPath();
  ctx.rect(420, 120, 150, 130);
  ctx.clip();
  ctx.fillStyle = P.nightSky;
  ctx.fillRect(420, 120, 150, 130);
  if (world.lampLit) {
    ctx.fillStyle = 'rgba(255, 217, 119, 0.5)';
    ctx.beginPath();
    ctx.moveTo(420, 200);
    ctx.lineTo(570, 150);
    ctx.lineTo(570, 250);
    ctx.lineTo(420, 220);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(188, 214, 232, 0.35)';
  ctx.lineWidth = 1;
  for (const drop of world.rain) {
    const rx = 420 + ((drop.x * 0.5 + drop.y * 0.3) % 150);
    const ry = 120 + (drop.y % 130);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 12);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 8;
  ctx.strokeRect(420, 120, 150, 130);
  ctx.beginPath();
  ctx.moveTo(495, 120);
  ctx.lineTo(495, 250);
  ctx.moveTo(420, 185);
  ctx.lineTo(570, 185);
  ctx.stroke();
}

/** The hover label and hotspot glow: the cursor says what answers back. */
function drawHover(ctx, world, ui) {
  const h = ui.hovered;
  if (!h) return;
  ctx.save();
  ctx.strokeStyle = P.hotspotHint;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  roundRect(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
  ctx.stroke();
  ctx.restore();
  ctx.font = 'bold 15px Georgia, serif';
  const label = h.label + (ui.using ? ` — use ${ui.using}` : '');
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(FIELD.width - tw - 24, ui.mouseX - tw / 2));
  const ly = Math.max(8, ui.mouseY - 34);
  ctx.fillStyle = 'rgba(12, 14, 20, 0.9)';
  roundRect(ctx, lx - 8, ly - 4, tw + 16, 26, 6);
  ctx.fill();
  ctx.fillStyle = P.hotspotHint;
  ctx.textAlign = 'left';
  ctx.fillText(label, lx, ly + 15);
}

/** The satchel: an inventory strip with a slot per held object. */
function drawInventory(ctx, world) {
  const items = world.inventory();
  const slot = 64;
  const gap = 10;
  const width = slot * 2 + gap * 3 + 130;
  const x0 = FIELD.width - width - 16;
  const y0 = 14;
  ctx.fillStyle = P.inventoryBg;
  roundRect(ctx, x0, y0, width, slot + 20, 10);
  ctx.fill();
  ctx.strokeStyle = P.inventoryBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, x0, y0, width, slot + 20, 10);
  ctx.stroke();
  ctx.fillStyle = P.textWarm;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Satchel', x0 + 12, y0 + 22);
  for (let i = 0; i < 2; i += 1) {
    const sx = x0 + 12 + 78 + i * (slot + gap);
    const sy = y0 + 10;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    roundRect(ctx, sx, sy, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = world.selectedItem && items[i] && world.selectedItem === items[i].id
      ? P.hotspotHint
      : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = world.selectedItem && items[i] && world.selectedItem === items[i].id ? 3 : 1;
    roundRect(ctx, sx, sy, slot, slot, 8);
    ctx.stroke();
    const item = items[i];
    if (!item) continue;
    if (item.id === 'oil') {
      ctx.fillStyle = P.brass;
      ctx.fillRect(sx + 14, sy + 20, 36, 24);
      ctx.beginPath();
      ctx.moveTo(sx + 50, sy + 24);
      ctx.lineTo(sx + 58, sy + 14);
      ctx.lineTo(sx + 62, sy + 20);
      ctx.lineTo(sx + 54, sy + 30);
      ctx.closePath();
      ctx.fill();
    } else {
      // A matchbox: ochre box, dark striker strip, two matches with red
      // heads poking out the top — it must read as matches, not a red blob.
      ctx.fillStyle = '#c98f2e';
      roundRect(ctx, sx + 12, sy + 18, 40, 26, 3);
      ctx.fill();
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(sx + 12, sy + 36, 40, 8);
      ctx.strokeStyle = '#e8dcc0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + 20, sy + 18);
      ctx.lineTo(sx + 26, sy + 7);
      ctx.moveTo(sx + 32, sy + 18);
      ctx.lineTo(sx + 38, sy + 7);
      ctx.stroke();
      ctx.fillStyle = '#b0483a';
      ctx.beginPath();
      ctx.arc(sx + 27, sy + 6, 3.5, 0, Math.PI * 2);
      ctx.arc(sx + 39, sy + 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = P.textDim;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.label, sx + 32, sy + slot - 6);
  }
}

/** Wrap text to a width, returning lines. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current === '' ? word : `${current} ${word}`;
    if (ctx.measureText(test).width > maxWidth && current !== '') {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current !== '') lines.push(current);
  return lines;
}

/** The dialogue bar along the bottom, where every line is spoken. */
function drawDialogue(ctx, world) {
  const y0 = FIELD.height - 104;
  ctx.fillStyle = P.dialogueBg;
  ctx.fillRect(0, y0, FIELD.width, 104);
  ctx.fillStyle = P.dialogueBorder;
  ctx.fillRect(0, y0, FIELD.width, 3);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = P.textWarm;
  ctx.textAlign = 'left';
  const lines = wrapText(ctx, world.line, FIELD.width - 60);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, 30, y0 + 34 + i * 26);
  });
}

/** The objective, top-left, so the first minute always knows its goal. */
function drawObjective(ctx) {
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = P.textDim;
  ctx.textAlign = 'left';
  ctx.fillText(OBJECTIVE, 18, 32);
}

/** The win panel, once the lamp catches and the horn sounds. */
function drawWin(ctx, world) {
  if (!world.won || world.winTimer < 0.4) return;
  const alpha = Math.min(1, (world.winTimer - 0.4) / 0.8);
  ctx.fillStyle = `rgba(8, 10, 16, ${0.72 * alpha})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = `rgba(255, 217, 119, ${alpha})`;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(WIN_TITLE, FIELD.width / 2, 300);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = `rgba(242, 230, 201, ${alpha})`;
  const lines = wrapText(ctx, WIN_LINE, 760);
  lines.forEach((line, i) => {
    ctx.fillText(line, FIELD.width / 2, 350 + i * 30);
  });
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = `rgba(184, 171, 141, ${alpha})`;
  ctx.fillText(WIN_HINT, FIELD.width / 2, 350 + lines.length * 30 + 40);
}

/** The whole frame: scene, people, interface, in that order. */
export function drawGame(ctx, world, ui) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (world.scene === 'lamp') drawLampRoom(ctx, world);
  else drawCottage(ctx, world);
  drawMara(ctx, world);
  drawHover(ctx, world, ui);
  drawObjective(ctx);
  drawInventory(ctx, world);
  drawDialogue(ctx, world);
  drawWin(ctx, world);
}

/** Where the inventory slots sit, so input can tell a click on one. */
export function inventorySlots(world) {
  const items = world.inventory();
  const slot = 64;
  const gap = 10;
  const width = slot * 2 + gap * 3 + 130;
  const x0 = FIELD.width - width - 16;
  const y0 = 14;
  return items.map((item, i) => ({
    id: item.id,
    x: x0 + 12 + 78 + i * (slot + gap),
    y: y0 + 10,
    w: slot,
    h: slot,
  }));
}
