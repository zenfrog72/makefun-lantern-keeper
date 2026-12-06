// People and the gull, drawn by silhouette first: Wren in a yellow oilskin,
// Old Tam bearded and hunched with his lantern, and one very proud gull.

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWrenLegs(ctx, x, feetY, walkPhase, moving) {
  const swing = moving ? Math.sin(walkPhase) * 12 : 0;
  ctx.strokeStyle = '#2b3448';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, feetY - 52);
  ctx.lineTo(x - 6 + swing, feetY - 4);
  ctx.moveTo(x + 8, feetY - 52);
  ctx.lineTo(x + 10 - swing, feetY - 4);
  ctx.stroke();
  ctx.fillStyle = '#1c2233';
  ctx.fillRect(x - 16 + swing, feetY - 8, 22, 8);
  ctx.fillRect(x + 2 - swing, feetY - 8, 22, 8);
}

function drawWrenCoat(ctx, x, feetY, facing, pose, t) {
  const bob = pose === 'walk' ? Math.abs(Math.sin(t * 9)) * 3 : Math.sin(t * 2) * 1.5;
  const topY = feetY - 170 + bob;
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(x - 26, feetY - 48);
  ctx.lineTo(x - 20, topY + 34);
  ctx.quadraticCurveTo(x, topY + 18, x + 20, topY + 34);
  ctx.lineTo(x + 26, feetY - 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d99a06';
  ctx.fillRect(x - 26, feetY - 62, 52, 7);
  ctx.strokeStyle = '#b97e04';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, topY + 36);
  ctx.lineTo(x, feetY - 50);
  ctx.stroke();
  return topY;
}

function drawWrenHead(ctx, x, topY, facing) {
  ctx.fillStyle = '#f2c094';
  ctx.beginPath();
  ctx.arc(x, topY + 16, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(x, topY + 14, 21, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(x - 22, topY + 12, 44, 6);
  ctx.fillStyle = '#24304a';
  const eyeX = x + facing * 6;
  ctx.beginPath();
  ctx.arc(eyeX, topY + 14, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawWrenArms(ctx, x, topY, facing, pose, t) {
  ctx.strokeStyle = '#e0a206';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const shoulderY = topY + 42;
  ctx.beginPath();
  if (pose === 'crank') {
    const a = t * 6;
    ctx.moveTo(x + 6, shoulderY);
    ctx.lineTo(x + 34 + Math.cos(a) * 10, shoulderY + 22 + Math.sin(a) * 12);
    ctx.moveTo(x - 6, shoulderY);
    ctx.lineTo(x - 24, shoulderY + 34);
  } else if (pose === 'pour') {
    ctx.moveTo(x + 6, shoulderY);
    ctx.lineTo(x + 44, shoulderY - 6);
    ctx.moveTo(x - 6, shoulderY);
    ctx.lineTo(x - 20, shoulderY + 36);
  } else if (pose === 'wave') {
    ctx.moveTo(x + 6, shoulderY);
    ctx.lineTo(x + 30, shoulderY - 34 + Math.sin(t * 5) * 6);
    ctx.moveTo(x - 6, shoulderY);
    ctx.lineTo(x - 22, shoulderY + 36);
  } else if (pose === 'talk') {
    ctx.moveTo(x + 6, shoulderY);
    ctx.lineTo(x + facing * 30, shoulderY + 18);
    ctx.moveTo(x - 6, shoulderY);
    ctx.lineTo(x - facing * 18, shoulderY + 36);
  } else {
    const sway = pose === 'walk' ? Math.sin(t * 9) * 8 : 0;
    ctx.moveTo(x + 6, shoulderY);
    ctx.lineTo(x + 20 + sway, shoulderY + 38);
    ctx.moveTo(x - 6, shoulderY);
    ctx.lineTo(x - 20 - sway, shoulderY + 38);
  }
  ctx.stroke();
}

export function drawWren(ctx, x, feetY, facing, pose, t, walkPhase) {
  ctx.fillStyle = 'rgba(10,16,30,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, feetY + 4, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  drawWrenLegs(ctx, x, feetY, walkPhase || 0, pose === 'walk');
  const topY = drawWrenCoat(ctx, x, feetY, facing, pose, t);
  drawWrenArms(ctx, x, topY, facing, pose, t);
  drawWrenHead(ctx, x, topY, facing);
  if (pose === 'pour') {
    ctx.save();
    ctx.translate(x + 52, topY + 28);
    ctx.rotate(0.9);
    ctx.fillStyle = '#3f7d5a';
    roundRectPath(ctx, -12, -16, 24, 32, 4);
    ctx.fill();
    ctx.fillStyle = '#2c5a40';
    ctx.fillRect(-4, -24, 8, 10);
    ctx.restore();
    ctx.strokeStyle = 'rgba(245,200,80,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 64, topY + 38);
    ctx.quadraticCurveTo(x + 82, topY + 26, x + 86, topY + 8);
    ctx.stroke();
  }
}

export function drawTam(ctx, x, feetY, t) {
  ctx.fillStyle = 'rgba(10,16,30,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, feetY + 4, 36, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#33302e';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6, feetY - 58);
  ctx.lineTo(x - 10, feetY - 4);
  ctx.moveTo(x + 10, feetY - 58);
  ctx.lineTo(x + 14, feetY - 4);
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(x - 30, feetY - 52);
  ctx.lineTo(x - 24, feetY - 152);
  ctx.quadraticCurveTo(x + 4, feetY - 170, x + 26, feetY - 146);
  ctx.lineTo(x + 30, feetY - 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x - 20, feetY - 138);
  ctx.lineTo(x - 38, feetY - 92);
  ctx.moveTo(x + 22, feetY - 136);
  ctx.lineTo(x + 40, feetY - 98);
  ctx.stroke();
  const headY = feetY - 174;
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(x + 2, headY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x - 12, headY + 6);
  ctx.quadraticCurveTo(x + 2, headY + 34, x + 16, headY + 6);
  ctx.quadraticCurveTo(x + 2, headY + 14, x - 12, headY + 6);
  ctx.fill();
  ctx.fillStyle = '#3a332c';
  ctx.fillRect(x - 18, headY - 20, 38, 10);
  ctx.fillRect(x - 12, headY - 30, 26, 12);
  const lx = x + 46;
  const ly = feetY - 84 + Math.sin(t * 2.2) * 2;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
  glow.addColorStop(0, 'rgba(255,214,120,0.55)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2b30';
  roundRectPath(ctx, lx - 10, ly - 14, 20, 28, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd678';
  ctx.fillRect(lx - 6, ly - 8, 12, 16);
}

export function drawGull(ctx, x, y, t, carryingFish) {
  const flap = Math.sin(t * 10) * 14;
  ctx.strokeStyle = '#f4f6f8';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 34, y - 18 - flap, x - 62, y - 8 - flap);
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 34, y - 18 - flap, x + 62, y - 8 - flap);
  ctx.stroke();
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 24, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 22, y - 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 2);
  ctx.lineTo(x + 44, y + 1);
  ctx.lineTo(x + 30, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24304a';
  ctx.beginPath();
  ctx.arc(x + 24, y - 4, 2, 0, Math.PI * 2);
  ctx.fill();
  if (carryingFish) {
    ctx.fillStyle = '#7fb3c8';
    ctx.beginPath();
    ctx.ellipse(x + 6, y + 20, 16, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 20);
    ctx.lineTo(x - 18, y + 12);
    ctx.lineTo(x - 18, y + 28);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawSittingGull(ctx, x, y, t) {
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.ellipse(x, y, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 20, y - 12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(x + 29, y - 12);
  ctx.lineTo(x + 45, y - 9);
  ctx.lineTo(x + 29, y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24304a';
  ctx.beginPath();
  ctx.arc(x + 22, y - 14, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d7dee6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 2);
  ctx.quadraticCurveTo(x, y - 12, x + 16, y - 2);
  ctx.stroke();
}
