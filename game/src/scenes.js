// Four painted scenes on canvas: the lamp room in a storm, the warm kitchen,
// the rocky shore with its boathouse, and the jetty at dawn. Each painter
// fills the full 1280x560 scene band so no frame ever shows dead space.

import { drawGull, drawSittingGull } from './characters.js';

function skyGradient(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 560);
}

function paintRain(ctx, t, count, alpha) {
  ctx.strokeStyle = 'rgba(200,220,240,' + alpha + ')';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const x = ((i * 173 + t * 320) % 1340) - 30;
    const y = ((i * 97 + t * 520) % 580) - 10;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 22);
  }
  ctx.stroke();
}

function paintSea(ctx, t, horizonY, dark, light) {
  ctx.fillStyle = dark;
  ctx.fillRect(0, horizonY, 1280, 560 - horizonY);
  ctx.strokeStyle = light;
  ctx.lineWidth = 3;
  for (let row = 0; row < 5; row++) {
    const y = horizonY + 24 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const yy = y + Math.sin(x * 0.02 + t * 2 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,248,255,0.75)';
  for (let i = 0; i < 14; i++) {
    const x = (i * 211 + Math.sin(t + i) * 12) % 1280;
    const y = horizonY + 60 + (i % 4) * 42;
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintRocks(ctx, baseY) {
  ctx.fillStyle = '#3d465c';
  const rocks = [[60, 46], [240, 60], [1040, 54], [1190, 40]];
  for (const [x, h] of rocks) {
    ctx.beginPath();
    ctx.moveTo(x - 70, baseY);
    ctx.lineTo(x - 30, baseY - h);
    ctx.lineTo(x + 18, baseY - h - 12);
    ctx.lineTo(x + 66, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(240,248,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(x, baseY - 4, 52, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d465c';
  }
}

function paintLampLens(ctx, state, t) {
  const cx = 640;
  const cy = 205;
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
    glow.addColorStop(0, 'rgba(255,220,130,0.85)');
    glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 240, 0, Math.PI * 2);
    ctx.fill();
    const ang = t * 0.55;
    const flash = state.signalFlash || 0;
    for (const dir of [0, Math.PI]) {
      const a = ang + dir;
      ctx.fillStyle = 'rgba(255,214,110,' + (0.32 + flash * 0.3) + ')';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a - 0.16) * 900, cy + Math.sin(a - 0.16) * 900);
      ctx.lineTo(cx + Math.cos(a + 0.16) * 900, cy + Math.sin(a + 0.16) * 900);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(cx - 16, cy + 92, 32, 66);
  ctx.fillStyle = '#6e5324';
  ctx.beginPath();
  ctx.moveTo(cx - 92, cy - 108);
  ctx.lineTo(cx + 92, cy - 108);
  ctx.lineTo(cx + 66, cy - 132);
  ctx.lineTo(cx - 66, cy - 132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#9fb4c4';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 86, 100, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a5c22';
  ctx.lineWidth = 6;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 86 - Math.abs(i) * 16, 100, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5e471c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 86, cy);
  ctx.lineTo(cx + 86, cy);
  ctx.moveTo(cx, cy - 100);
  ctx.lineTo(cx, cy + 100);
  ctx.stroke();
  ctx.fillStyle = state.lampLit ? '#fff6cf' : '#c8d6e2';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 30, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3a18';
  ctx.fillRect(cx - 70, cy + 96, 140, 16);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(cx - 44, cy + 112, 88, 30);
}

function paintCrankSocket(ctx, state, t) {
  const x = 740;
  const y = 372;
  ctx.fillStyle = '#5e471c';
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2410';
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  if (state.crankFitted) {
    const a = state.pose === 'crank' ? t * 6 : 0.7;
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34);
    ctx.stroke();
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 40, y + Math.sin(a) * 40, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a465e';
  ctx.fillRect(688, 396, 104, 52);
  ctx.strokeStyle = '#222b3d';
  ctx.lineWidth = 3;
  ctx.strokeRect(688, 396, 104, 52);
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(740, 422, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c10';
  ctx.beginPath();
  ctx.arc(740, 422, 6, 0, Math.PI * 2);
  ctx.fill();
}

function paintNest(ctx, state, t) {
  const x = state.coverStage ? 1004 : 200;
  const y = 372;
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 62 + i * 6, y + 10);
    ctx.quadraticCurveTo(x, y - 16 + (i % 3) * 6, x + 62 - i * 5, y + 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#7d5a2e';
  ctx.beginPath();
  ctx.ellipse(x, y + 12, 66, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!state.crankTaken) {
    ctx.strokeStyle = '#e8c85e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 2);
    ctx.lineTo(x + 30, y - 14);
    ctx.stroke();
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.arc(x + 34, y - 16, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.gullGone && !state.featherTaken) {
    ctx.strokeStyle = '#f4f6f8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 2);
    ctx.quadraticCurveTo(x - 6, y - 22, x + 10, y - 26);
    ctx.stroke();
  }
  if (!state.gullGone && !state.gullLeaving) {
    drawSittingGull(ctx, x, y - 8, t);
  }
  if (state.gullLeaving) {
    const p = Math.min(1, state.gullLeaveT || 0);
    const gx = x + p * 520;
    const gy = y - 30 - p * 190 + Math.sin(p * 9) * 10;
    drawGull(ctx, gx, gy, t, true);
  }
}

function paintCoverProps(ctx) {
  // Genre-true gallery clutter framing the cover: a life ring on the rail,
  // the oil can and a rope coil by Wren's feet, Tam's toolbox and a crate
  // stacked by the stairs door.
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(600, 416, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#d94f3d';
  ctx.lineWidth = 13;
  for (const a of [0.4, 1.97, 3.54, 5.11]) {
    ctx.beginPath();
    ctx.arc(600, 416, 24, a, a + 0.62);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(600, 386);
  ctx.lineTo(600, 394);
  ctx.stroke();
  ctx.fillStyle = '#3f7d5a';
  ctx.fillRect(562, 478, 27, 34);
  ctx.fillStyle = '#2c5a40';
  ctx.fillRect(571, 467, 9, 13);
  ctx.fillStyle = '#ffd678';
  ctx.fillRect(567, 490, 17, 12);
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(605, 524 - i * 6, 27 - i * 4, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a3b2e';
  ctx.fillRect(978, 488, 96, 30);
  ctx.fillStyle = '#5e2c22';
  ctx.fillRect(978, 488, 96, 8);
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1008, 488);
  ctx.quadraticCurveTo(1026, 472, 1044, 488);
  ctx.stroke();
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1052, 492);
  ctx.lineTo(1064, 476);
  ctx.stroke();
  ctx.fillStyle = '#6e5136';
  ctx.fillRect(1100, 478, 52, 42);
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 3;
  ctx.strokeRect(1100, 478, 52, 42);
  ctx.beginPath();
  ctx.moveTo(1100, 478);
  ctx.lineTo(1152, 520);
  ctx.moveTo(1152, 478);
  ctx.lineTo(1100, 520);
  ctx.stroke();
}

export function paintLampRoom(ctx, state, t) {
  skyGradient(ctx, '#2c3a58', '#4a5f82', '#7d93b2');
  ctx.fillStyle = 'rgba(24,32,52,0.55)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(140 + i * 270 + Math.sin(t * 0.3 + i) * 14, 52 + (i % 2) * 30, 150, 30, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  paintSea(ctx, t, 330, '#22354f', 'rgba(150,190,220,0.5)');
  paintRocks(ctx, 500);
  ctx.fillStyle = '#5a6478';
  ctx.fillRect(0, 470, 1280, 90);
  ctx.strokeStyle = '#454f63';
  ctx.lineWidth = 3;
  for (let x = 0; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 515);
  ctx.lineTo(1280, 515);
  ctx.stroke();
  ctx.fillStyle = 'rgba(210,230,250,0.35)';
  ctx.fillRect(0, 470, 1280, 8);
  ctx.strokeStyle = '#2c364c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 386);
  ctx.lineTo(1280, 386);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (let x = 24; x < 1280; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 386);
    ctx.lineTo(x, 472);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(1070, 386);
  ctx.lineTo(1070, 110);
  ctx.stroke();
  const flagCols = ['#d94f3d', '#f2b705', '#3d7bd9'];
  for (let i = 0; i < 3; i++) {
    const fy = 124 + i * 40;
    const wave = Math.sin(t * 6 + i * 2) * 7;
    ctx.fillStyle = flagCols[i];
    ctx.beginPath();
    ctx.moveTo(1070, fy);
    ctx.lineTo(1132, fy + 10 + wave);
    ctx.lineTo(1070, fy + 24);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#3d465c';
  ctx.fillRect(1156, 292, 104, 228);
  ctx.strokeStyle = '#222b3d';
  ctx.lineWidth = 4;
  ctx.strokeRect(1156, 292, 104, 228);
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(1180, 410, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd678';
  ctx.fillRect(1186, 322, 44, 52);
  ctx.strokeStyle = '#222b3d';
  ctx.strokeRect(1186, 322, 44, 52);
  paintLampLens(ctx, state, t);
  paintCrankSocket(ctx, state, t);
  paintNest(ctx, state, t);
  if (state.coverStage) paintCoverProps(ctx);
  paintRain(ctx, t, 60, 0.4);
  if (state.coverStage) drawGull(ctx, 880, 108, t, true);
}

export function paintKitchen(ctx, state, t) {
  skyGradient(ctx, '#6e5136', '#7d5f3e', '#5d4630');
  ctx.fillStyle = '#8a6a48';
  ctx.fillRect(0, 0, 1280, 380);
  ctx.strokeStyle = '#75582f';
  ctx.lineWidth = 3;
  for (let y = 40; y < 380; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(0, 470, 1280, 90);
  ctx.strokeStyle = '#382a1c';
  for (let x = 0; x < 1280; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x - 24, 560);
    ctx.stroke();
  }
  ctx.fillStyle = '#33455e';
  ctx.fillRect(120, 60, 230, 170);
  ctx.strokeStyle = '#2c2114';
  ctx.lineWidth = 8;
  ctx.strokeRect(120, 60, 230, 170);
  ctx.beginPath();
  ctx.moveTo(235, 60);
  ctx.lineTo(235, 230);
  ctx.moveTo(120, 145);
  ctx.lineTo(350, 145);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,220,240,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const x = 130 + ((i * 47 + t * 90) % 210);
    const y = 66 + ((i * 31 + t * 160) % 158);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(430, 96, 330, 14);
  ctx.fillStyle = '#d94f3d';
  ctx.fillRect(452, 68, 26, 28);
  ctx.fillStyle = '#3d7bd9';
  ctx.fillRect(492, 68, 26, 28);
  ctx.fillStyle = '#e8e4da';
  ctx.fillRect(612, 68, 26, 28);
  ctx.fillStyle = '#3a332c';
  ctx.fillRect(336, 252, 128, 218);
  ctx.fillStyle = '#2b2724';
  ctx.fillRect(356, 282, 88, 88);
  const fire = 0.75 + Math.sin(t * 7) * 0.2;
  const fg = ctx.createRadialGradient(400, 330, 4, 400, 330, 60);
  fg.addColorStop(0, 'rgba(255,190,90,' + fire + ')');
  fg.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(400, 330, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb054';
  ctx.beginPath();
  ctx.moveTo(378, 356);
  ctx.quadraticCurveTo(400, 306 + Math.sin(t * 9) * 6, 422, 356);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b2724';
  ctx.fillRect(382, 214, 36, 42);
  ctx.fillStyle = '#6e5136';
  ctx.fillRect(470, 348, 300, 22);
  ctx.fillRect(492, 370, 20, 100);
  ctx.fillRect(728, 370, 20, 100);
  const lampGlow = ctx.createRadialGradient(700, 318, 4, 700, 318, 110);
  lampGlow.addColorStop(0, 'rgba(255,214,120,0.6)');
  lampGlow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(700, 318, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2b30';
  ctx.fillRect(688, 300, 24, 42);
  ctx.fillStyle = '#ffd678';
  ctx.fillRect(694, 308, 12, 22);
  if (!state.fishTaken) {
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.ellipse(540, 342, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fb3c8';
    ctx.beginPath();
    ctx.ellipse(540, 336, 38, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(504, 336);
    ctx.lineTo(486, 326);
    ctx.lineTo(486, 346);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#24304a';
    ctx.beginPath();
    ctx.arc(562, 334, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(140, 330, 180, 18);
  ctx.fillRect(156, 348, 16, 122);
  ctx.fillRect(288, 348, 16, 122);
  ctx.fillStyle = '#e8dfc8';
  ctx.fillRect(168, 306, 84, 26);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.strokeRect(168, 306, 84, 26);
  ctx.beginPath();
  ctx.moveTo(210, 306);
  ctx.lineTo(210, 332);
  ctx.stroke();
  ctx.fillStyle = '#24304a';
  ctx.fillRect(276, 310, 22, 22);
  ctx.fillStyle = '#101623';
  ctx.fillRect(282, 304, 10, 8);
  if (!state.mugHidden && !state.mugConfessed) {
    ctx.fillStyle = '#3d7bd9';
    ctx.beginPath();
    ctx.moveTo(316, 470);
    ctx.lineTo(348, 452);
    ctx.lineTo(356, 470);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(352, 472);
    ctx.lineTo(378, 458);
    ctx.lineTo(382, 472);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3d7bd9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(386, 462, 9, -1, 1.6);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(20, 276, 100, 244);
  ctx.strokeStyle = '#2c2114';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 276, 100, 244);
  ctx.fillStyle = '#ffd678';
  ctx.fillRect(44, 306, 52, 62);
  ctx.strokeRect(44, 306, 52, 62);
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(1160, 276, 100, 244);
  ctx.strokeRect(1160, 276, 100, 244);
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(1184, 404, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2114';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(990 + i * 44, 120);
    ctx.lineTo(990 + i * 44, 138);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(1022, 138);
  ctx.lineTo(1058, 138);
  ctx.lineTo(1064, 220);
  ctx.lineTo(1016, 220);
  ctx.closePath();
  ctx.fill();
}

export function paintShore(ctx, state, t) {
  skyGradient(ctx, '#26344e', '#42587a', '#6d87a8');
  paintSea(ctx, t, 300, '#1e3049', 'rgba(150,190,220,0.55)');
  ctx.fillStyle = '#5c5a52';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 430);
  ctx.quadraticCurveTo(320, 392, 640, 424);
  ctx.quadraticCurveTo(980, 452, 1280, 430);
  ctx.lineTo(1280, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e6a60';
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.ellipse(90 + i * 128, 470 + (i % 3) * 26, 44, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(120,180,210,0.55)';
  ctx.beginPath();
  ctx.ellipse(430, 500, 74, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(720, 522, 58, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.moveTo(180, 448);
  ctx.quadraticCurveTo(320, 492, 470, 448);
  ctx.lineTo(440, 416);
  ctx.lineTo(212, 416);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#96622e';
  ctx.fillRect(224, 424, 204, 10);
  ctx.strokeStyle = '#5e3a18';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(300, 416);
  ctx.lineTo(300, 392);
  ctx.stroke();
  if (!state.ropeTaken) {
    ctx.strokeStyle = '#c9b083';
    ctx.lineWidth = 7;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(250, 486 - i * 7, 34 - i * 5, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = '#2c364c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(600, 500);
  ctx.lineTo(600, 262);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(600, 262);
  ctx.lineTo(640, 262);
  ctx.stroke();
  if (!state.lanternTaken) {
    const lg = ctx.createRadialGradient(640, 292, 4, 640, 292, 80);
    lg.addColorStop(0, 'rgba(255,214,120,0.65)');
    lg.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(640, 292, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2b30';
    ctx.fillRect(626, 272, 28, 40);
    ctx.fillStyle = '#ffd678';
    ctx.fillRect(633, 280, 14, 24);
  }
  ctx.fillStyle = '#6e5a44';
  ctx.fillRect(836, 252, 396, 268);
  ctx.strokeStyle = '#4f3f2c';
  ctx.lineWidth = 3;
  for (let y = 284; y < 520; y += 34) {
    ctx.beginPath();
    ctx.moveTo(836, y);
    ctx.lineTo(1232, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#3d465c';
  ctx.beginPath();
  ctx.moveTo(816, 256);
  ctx.lineTo(1034, 176);
  ctx.lineTo(1252, 256);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c364c';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(860 + i * 78, 240 - (i < 2 ? i * 18 : (4 - i) * 18));
    ctx.lineTo(884 + i * 78, 256);
    ctx.stroke();
  }
  ctx.fillStyle = '#222b3d';
  ctx.fillRect(896, 204, 58, 44);
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 3;
  ctx.strokeRect(896, 204, 58, 44);
  if (state.boathouseOpen) {
    ctx.fillStyle = '#141a28';
    ctx.fillRect(982, 322, 106, 198);
    ctx.fillStyle = '#4f3f2c';
    ctx.fillRect(1088, 322, 16, 198);
    if (!state.oilTaken) {
      ctx.fillStyle = '#3f7d5a';
      ctx.fillRect(1018, 446, 34, 52);
      ctx.fillStyle = '#2c5a40';
      ctx.fillRect(1030, 434, 10, 14);
      ctx.fillStyle = '#ffd678';
      ctx.fillRect(1024, 462, 22, 16);
    }
  } else {
    ctx.fillStyle = '#4f3f2c';
    ctx.fillRect(982, 322, 106, 198);
    ctx.strokeStyle = '#332818';
    ctx.lineWidth = 4;
    ctx.strokeRect(982, 322, 106, 198);
    ctx.beginPath();
    ctx.moveTo(1035, 322);
    ctx.lineTo(1035, 520);
    ctx.stroke();
    ctx.fillStyle = '#c9a44a';
    ctx.beginPath();
    ctx.arc(1064, 426, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222b3d';
    ctx.fillRect(1052, 444, 24, 30);
  }
  ctx.fillStyle = '#e8dfc8';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BOATHOUSE', 1034, 280);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(10, 316, 84, 204);
  ctx.strokeStyle = '#2c2114';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 316, 84, 204);
  ctx.fillStyle = '#ffd678';
  ctx.fillRect(30, 344, 44, 54);
  paintRain(ctx, t, 80, 0.5);
}

export function paintJetty(ctx, state, t) {
  skyGradient(ctx, '#7d9cc4', '#e8b48c', '#f6d9a0');
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(1030, 120, 52, 0, Math.PI * 2);
  ctx.fill();
  const sg = ctx.createRadialGradient(1030, 120, 10, 1030, 120, 190);
  sg.addColorStop(0, 'rgba(255,220,150,0.6)');
  sg.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(1030, 120, 190, 0, Math.PI * 2);
  ctx.fill();
  paintSea(ctx, t, 310, '#3d6486', 'rgba(220,240,255,0.6)');
  ctx.fillStyle = '#4a586e';
  ctx.fillRect(120, 150, 54, 220);
  ctx.fillStyle = '#e8e4da';
  ctx.fillRect(120, 196, 54, 34);
  ctx.fillRect(120, 264, 54, 34);
  ctx.fillStyle = '#33455e';
  ctx.fillRect(108, 118, 78, 34);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(132, 126, 30, 18);
  ctx.fillStyle = 'rgba(255,214,110,0.28)';
  ctx.beginPath();
  ctx.moveTo(147, 135);
  ctx.lineTo(760, 250);
  ctx.lineTo(760, 300);
  ctx.closePath();
  ctx.fill();
  const bob = Math.sin(t * 1.4) * 5;
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(520, 392 + bob);
  ctx.quadraticCurveTo(720, 438 + bob, 940, 392 + bob);
  ctx.lineTo(900, 352 + bob);
  ctx.lineTo(560, 352 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.fillRect(620, 292 + bob, 190, 62);
  ctx.fillStyle = '#33455e';
  ctx.fillRect(620, 292 + bob, 190, 14);
  ctx.fillStyle = '#ffd678';
  for (let i = 0; i < 4; i++) ctx.fillRect(638 + i * 44, 316 + bob, 26, 22);
  ctx.strokeStyle = '#2c364c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(856, 352 + bob);
  ctx.lineTo(856, 252 + bob);
  ctx.stroke();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.moveTo(856, 252 + bob);
  ctx.lineTo(896, 262 + bob);
  ctx.lineTo(856, 274 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MAIL BOAT', 730, 386 + bob);
  ctx.textAlign = 'left';
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(880, 300 + bob, 22 + i * 20 + Math.sin(t * 2) * 3, -0.7, 0.7);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(0, 470, 1280, 90);
  ctx.strokeStyle = '#453322';
  ctx.lineWidth = 3;
  for (let x = 0; x < 1280; x += 84) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3826';
  for (let i = 0; i < 6; i++) ctx.fillRect(90 + i * 210, 500, 18, 60);
  drawGull(ctx, 300 + Math.sin(t * 0.7) * 26, 150, t, false);
  drawGull(ctx, 420 + Math.cos(t * 0.5) * 20, 110, t + 2, false);
}
