// The always-visible inventory strip: eight slots, painted item icons,
// and the combine rules that turn two objects into one story step.

export const ITEM_DEFS = {
  oilcan: { name: 'Oil can', look: 'Lamp oil, heavy and full. It smells of paraffin and storm nights.' },
  crank: { name: 'Crank handle', look: 'Brass, warm from the nest. It fits the lamp clockwork socket.' },
  key: { name: 'Brass key', look: 'The boathouse key. Tam pressed it into your hand himself.' },
  lantern: { name: 'Storm lantern', look: 'A hooded lantern that burns steady even in a gale.' },
  rope: { name: 'Rope', look: 'Tarred shore rope, long enough to reach the boathouse vent.' },
  fish: { name: 'Fish', look: "Tam's supper fish. A gull would trade a kingdom for this." },
  feather: { name: 'Gull feather', look: 'A clean white feather. Trimmed, it would make a fine quill.' },
  ink: { name: 'Ink pot', look: 'Blue-black ink for the keeper\u2019s log.' },
};

export const SLOT_COUNT = 8;
export const SLOT_X = 404;
export const SLOT_Y = 690;
export const SLOT_W = 72;
export const SLOT_H = 96;
export const SLOT_GAP = 6;

export function slotRect(index) {
  return { x: SLOT_X + index * (SLOT_W + SLOT_GAP), y: SLOT_Y, w: SLOT_W, h: SLOT_H };
}

export function inventorySlotAt(mx, my) {
  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return i;
  }
  return -1;
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'oilcan') {
    ctx.fillStyle = '#3f7d5a';
    ctx.fillRect(-13, -8, 26, 32);
    ctx.fillStyle = '#2c5a40';
    ctx.fillRect(-4, -18, 8, 12);
    ctx.fillStyle = '#ffd678';
    ctx.fillRect(-9, 2, 18, 12);
  } else if (id === 'crank') {
    ctx.strokeStyle = '#e8c85e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.lineTo(6, -8);
    ctx.lineTo(16, 2);
    ctx.stroke();
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.arc(18, 4, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#e8c85e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-10, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 9);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 12);
    ctx.stroke();
  } else if (id === 'lantern') {
    ctx.fillStyle = '#2b2b30';
    ctx.fillRect(-13, -16, 26, 36);
    ctx.fillStyle = '#ffd678';
    ctx.fillRect(-8, -9, 16, 22);
    ctx.strokeStyle = '#2b2b30';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -20, 7, Math.PI, 0);
    ctx.stroke();
  } else if (id === 'rope') {
    ctx.strokeStyle = '#c9b083';
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 8 - i * 7, 18 - i * 3, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (id === 'fish') {
    ctx.fillStyle = '#7fb3c8';
    ctx.beginPath();
    ctx.ellipse(2, 0, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-26, -9);
    ctx.lineTo(-26, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#24304a';
    ctx.beginPath();
    ctx.arc(12, -2, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'feather') {
    ctx.strokeStyle = '#f4f6f8';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 14);
    ctx.quadraticCurveTo(2, -8, 16, -16);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-4 + i * 5, 4 - i * 5);
      ctx.lineTo(6 + i * 4, -2 - i * 4);
      ctx.stroke();
    }
  } else if (id === 'ink') {
    ctx.fillStyle = '#24304a';
    ctx.fillRect(-12, -6, 24, 24);
    ctx.fillStyle = '#101623';
    ctx.fillRect(-6, -14, 12, 9);
    ctx.fillStyle = '#7fb3c8';
    ctx.fillRect(-8, 2, 16, 6);
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#1a2233';
  ctx.fillRect(396, 682, 640, 110);
  ctx.strokeStyle = '#39465e';
  ctx.lineWidth = 2;
  ctx.strokeRect(396, 682, 640, 110);
  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const id = state.inventory[i];
    const selected = id && state.selectedItem === id;
    ctx.fillStyle = selected ? '#4a3d16' : '#232f47';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? '#ffd678' : '#39465e';
    ctx.lineWidth = selected ? 4 : 2;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    if (id) {
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 34);
      ctx.fillStyle = '#f2ead8';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const label = ITEM_DEFS[id].name;
      ctx.fillText(label, r.x + r.w / 2, r.y + 82, r.w - 6);
      ctx.textAlign = 'left';
    }
  }
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!state.inventory.includes(id) && state.inventory.length < SLOT_COUNT) {
    state.inventory.push(id);
  }
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function tryCombine(state, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'feather+ink') {
    if (state.logWritten) return 'The log already carries tonight\u2019s entry in your new quill hand.';
    state.logWritten = true;
    return 'You trim the feather into a quill and write the night\u2019s log: lamp, gull, storm — all recorded.';
  }
  if (pair === 'fish+rope') return 'The fish slides off the rope. The gull wants it plain and flapping.';
  if (pair === 'crank+oilcan') return 'Oil on the crank would only make it slip. The oil belongs in the lamp.';
  if (pair === 'key+rope') return 'No need to tie the key on. Tam trusts you with it in hand.';
  return 'Those two do not belong together. Think about the story, not the strip.';
}
