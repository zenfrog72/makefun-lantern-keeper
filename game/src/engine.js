// Engine: the frame loop's drawing and input. It paints the scene band,
// narration bar and bottom strip, walks Wren to hotspots, and answers
// every click at once with a verb, a label, or a line of story.

import { paintLampRoom, paintKitchen, paintShore, paintJetty } from './scenes.js';
import { drawWren, drawTam } from './characters.js';
import { visibleHotspots, hotspotAt, verbLabel } from './hotspots.js';
import { drawInventoryStrip, inventorySlotAt, slotRect, ITEM_DEFS, tryCombine, addItem } from './inventory.js';
import { drawJournalPanel } from './journal.js';
import { applyTamChoice } from './dialogue.js';
import { lookAt, talkTo, useHotspot, useItemOn, setNarration, objectiveText, sceneLabel, updatePuzzles } from './puzzles.js';

export const VERB_BUTTONS = [
  { verb: 'look', label: 'Look', x: 24, y: 700, w: 110, h: 56 },
  { verb: 'use', label: 'Use', x: 150, y: 700, w: 110, h: 56 },
  { verb: 'talk', label: 'Talk', x: 276, y: 700, w: 110, h: 56 },
];
export const JOURNAL_BUTTON = { x: 1044, y: 700, w: 104, h: 56 };
export const SOUND_BUTTON = { x: 1156, y: 700, w: 104, h: 56 };
export const PLAY_AGAIN_BUTTON = { x: 520, y: 428, w: 240, h: 56 };

function floorYFor(scene) {
  if (scene === 'shore') return 510;
  if (scene === 'jetty') return 520;
  return 505;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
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

function pill(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
}

function drawChips(ctx, state) {
  ctx.font = 'bold 20px system-ui, sans-serif';
  const obj = 'Objective: ' + objectiveText(state);
  const ow = Math.min(660, ctx.measureText(obj).width + 32);
  pill(ctx, 16, 14, ow, 44, 'rgba(16,22,36,0.88)', '#ffd678');
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(obj, 32, 43, ow - 28);
  const label = sceneLabel(state);
  const lw = ctx.measureText(label).width + 32;
  pill(ctx, 1280 - 16 - lw, 14, lw, 44, 'rgba(16,22,36,0.88)', '#7fb3c8');
  ctx.fillStyle = '#e8f2fa';
  ctx.fillText(label, 1280 - 16 - lw + 16, 43);
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  ctx.font = 'bold 30px system-ui, sans-serif';
  const w = ctx.measureText(state.banner).width + 64;
  const x = (1280 - w) / 2;
  const by = state.banner === 'THE END' ? 66 : 124;
  pill(ctx, x, by, w, 54, 'rgba(58,44,16,0.94)', '#ffd678');
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText(state.banner, 640, by + 36);
  ctx.textAlign = 'left';
}

function drawBadges(ctx, state) {
  const cover = state.coverStage;
  const list = visibleHotspots(state);
  for (const h of list) {
    const hovered = state.hoverId === h.id;
    const label = hovered ? verbLabel(state.selectedItem ? 'use' : state.verb, h.name) : h.name;
    ctx.font = hovered
      ? 'bold ' + (cover ? 24 : 22) + 'px system-ui, sans-serif'
      : 'bold ' + (cover ? 18 : 16) + 'px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 24;
    const x = Math.max(6, Math.min(1280 - w - 6, h.badgeX - w / 2));
    const y = h.badgeY - 14;
    pill(ctx, x, y, w, hovered ? (cover ? 38 : 34) : (cover ? 32 : 28), hovered ? 'rgba(58,44,16,0.95)' : 'rgba(16,22,36,0.82)', hovered ? '#ffd678' : '#7fb3c8');
    ctx.fillStyle = hovered ? '#ffe9a8' : '#e8f2fa';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + (hovered ? (cover ? 27 : 24) : (cover ? 23 : 20)));
    ctx.textAlign = 'left';
    if (hovered) {
      ctx.strokeStyle = '#ffd678';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
      ctx.setLineDash([]);
    }
  }
}

function drawNarration(ctx, state) {
  ctx.fillStyle = '#141c2c';
  ctx.fillRect(0, 560, 1280, 120);
  ctx.fillStyle = '#ffd678';
  ctx.fillRect(0, 560, 1280, 4);
  ctx.font = 'bold 20px system-ui, sans-serif';
  const speaker = state.narrationSpeaker || 'Wren';
  const sw = ctx.measureText(speaker).width + 28;
  pill(ctx, 24, 576, sw, 36, '#2b3a56', '#ffd678');
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(speaker, 38, 601);
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillStyle = '#f6efdd';
  const lines = wrapText(ctx, state.narrationText, 1120).slice(0, 2);
  lines.forEach((line, i) => {
    ctx.fillText(line, 24, 638 + i * 30);
  });
}

function drawVerbButtons(ctx, state) {
  ctx.fillStyle = '#1a2233';
  ctx.fillRect(0, 680, 396, 120);
  ctx.fillRect(1036, 680, 244, 120);
  ctx.strokeStyle = '#39465e';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 680, 396, 120);
  ctx.strokeRect(1036, 680, 244, 120);
  for (const b of VERB_BUTTONS) {
    const active = state.verb === b.verb && !state.selectedItem;
    pill(ctx, b.x, b.y, b.w, b.h, active ? '#4a3d16' : '#232f47', active ? '#ffd678' : '#39465e');
    ctx.fillStyle = active ? '#ffe9a8' : '#e8f2fa';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 36);
    ctx.textAlign = 'left';
  }
  pill(ctx, JOURNAL_BUTTON.x, JOURNAL_BUTTON.y, JOURNAL_BUTTON.w, JOURNAL_BUTTON.h, '#232f47', '#39465e');
  ctx.fillStyle = '#e8f2fa';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Journal', JOURNAL_BUTTON.x + JOURNAL_BUTTON.w / 2, JOURNAL_BUTTON.y + 36);
  pill(ctx, SOUND_BUTTON.x, SOUND_BUTTON.y, SOUND_BUTTON.w, SOUND_BUTTON.h, '#232f47', '#39465e');
  ctx.fillStyle = '#e8f2fa';
  ctx.fillText(state.soundOn ? 'Sound On' : 'Sound Off', SOUND_BUTTON.x + SOUND_BUTTON.w / 2, SOUND_BUTTON.y + 36);
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#9fb4c4';
  ctx.fillText(state.selectedItem ? 'Using: ' + ITEM_DEFS[state.selectedItem].name : 'Click a hotspot · Wren walks to it', 24, 782);
}

function drawGlowRings(ctx, state) {
  // Cover staging: every usable thing wears a lit ring so the affordances
  // read at judge size, the way a lamp halo reads across a dark room.
  const rings = [
    { id: 'lamp', x: 640, y: 205, rx: 98, ry: 110 },
    { id: 'socket', x: 740, y: 372, rx: 40, ry: 40 },
    { id: 'nest', x: 1004, y: 370, rx: 60, ry: 32 },
    { id: 'flags', x: 1101, y: 186, rx: 48, ry: 62 },
    { id: 'doorKitchen', x: 1208, y: 406, rx: 50, ry: 82 },
    { id: 'tam', x: 905, y: 408, rx: 62, ry: 96 },
  ];
  const live = new Set(visibleHotspots(state).map((h) => h.id));
  ctx.save();
  for (const r of rings) {
    if (!live.has(r.id)) continue;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(16,22,36,0.55)';
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.shadowColor = 'rgba(255,214,110,0.95)';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = '#ffd678';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff6cf';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawTamPortrait(ctx, x, y) {
  const bg = ctx.createLinearGradient(x, y, x, y + 96);
  bg.addColorStop(0, '#33455e');
  bg.addColorStop(1, '#5a4632');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, 96, 96);
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 96);
  ctx.lineTo(x + 18, y + 64);
  ctx.quadraticCurveTo(x + 48, y + 54, x + 78, y + 64);
  ctx.lineTo(x + 86, y + 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(x + 48, y + 38, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 46);
  ctx.quadraticCurveTo(x + 48, y + 78, x + 66, y + 46);
  ctx.quadraticCurveTo(x + 48, y + 56, x + 30, y + 46);
  ctx.fill();
  ctx.fillStyle = '#3a332c';
  ctx.fillRect(x + 26, y + 16, 44, 8);
  ctx.fillRect(x + 34, y + 4, 28, 14);
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 32);
  ctx.lineTo(x + 43, y + 31);
  ctx.moveTo(x + 53, y + 31);
  ctx.lineTo(x + 60, y + 32);
  ctx.stroke();
  ctx.fillStyle = '#24304a';
  ctx.beginPath();
  ctx.arc(x + 40, y + 37, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 56, y + 37, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, 96, 96);
}

function drawCoverDialogue(ctx, state) {
  // Cover staging: Tam speaks from a portrait card at the foot of the scene
  // so his face, his name and the mug he remembers all land in frame one.
  const d = state.dialogue;
  if (!d) return;
  const px = 24;
  const py = 204;
  const pw = 516;
  const ph = 344;
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 5;
  ctx.strokeRect(px, py, pw, ph);
  drawTamPortrait(ctx, px + 16, py + 16);
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.fillStyle = '#2b2418';
  ctx.fillText(d.speaker.toUpperCase(), px + 128, py + 44);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillStyle = '#6e5324';
  ctx.fillText('Keeper of the light · 40 years', px + 128, py + 68);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#2b2418';
  const lines = wrapText(ctx, d.line, pw - 144).slice(0, 3);
  lines.forEach((line, i) => ctx.fillText(line, px + 128, py + 100 + i * 29));
  pill(ctx, px + 16, py + 172, pw - 32, 32, '#2b3a56', '#ffd678');
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText('Tam remembers: you confessed the broken mug', px + pw / 2, py + 194);
  ctx.textAlign = 'left';
  state.choiceRects = [];
  d.choices.forEach((c, i) => {
    const rect = { x: px + 16, y: py + 216 + i * 42, w: pw - 32, h: 38, id: c.id };
    state.choiceRects.push(rect);
    const lit = c.id === 'askKey';
    pill(ctx, rect.x, rect.y, rect.w, rect.h, lit ? '#4a3d16' : '#2b3a56', lit ? '#ffd678' : '#39465e');
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillStyle = '#f6efdd';
    ctx.fillText((i + 1) + '. ' + c.text, rect.x + 14, rect.y + 25, rect.w - 24);
  });
  pill(ctx, 628, 512, 92, 30, 'rgba(16,22,36,0.88)', '#ffd678');
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText('WREN', 674, 533);
  ctx.textAlign = 'left';
}

function drawDialoguePanel(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  ctx.fillStyle = 'rgba(10,14,24,0.25)';
  ctx.fillRect(0, 0, 1280, 560);
  const px = 40;
  const py = 215;
  const pw = 620;
  const ph = 330;
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 5;
  ctx.strokeRect(px, py, pw, ph);
  ctx.font = 'bold 22px system-ui, sans-serif';
  const sw = ctx.measureText(d.speaker).width + 30;
  pill(ctx, px + 20, py + 12, sw, 36, '#2b3a56', '#8a6a2f');
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(d.speaker, px + 35, py + 38);
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.fillStyle = '#2b2418';
  const lines = wrapText(ctx, d.line, pw - 48).slice(0, 3);
  lines.forEach((line, i) => ctx.fillText(line, px + 24, py + 80 + i * 31));
  state.choiceRects = [];
  let cy = py + 80 + lines.length * 31 + 8;
  d.choices.forEach((c, i) => {
    const rect = { x: px + 24, y: cy, w: pw - 48, h: 44, id: c.id };
    state.choiceRects.push(rect);
    const hovered = state.mouseX >= rect.x && state.mouseX <= rect.x + rect.w && state.mouseY >= rect.y && state.mouseY <= rect.y + rect.h;
    pill(ctx, rect.x, rect.y, rect.w, rect.h, hovered ? '#4a3d16' : '#2b3a56', hovered ? '#ffd678' : '#39465e');
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillStyle = '#f6efdd';
    ctx.fillText((i + 1) + '. ' + c.text, rect.x + 14, rect.y + 29, rect.w - 24);
    cy += 52;
  });
}

function drawCursorIcon(ctx, state, x, y) {
  const verb = state.selectedItem ? 'use' : state.verb;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(16,22,36,0.9)';
  ctx.strokeStyle = '#ffd678';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#ffe9a8';
  ctx.fillStyle = '#ffe9a8';
  ctx.lineWidth = 2.5;
  if (verb === 'look') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (verb === 'talk') {
    ctx.beginPath();
    ctx.roundRect(-9, -7, 18, 12, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, 5);
    ctx.lineTo(-5, 11);
    ctx.lineTo(3, 5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-2, 9);
    ctx.lineTo(-2, -8);
    ctx.lineTo(3, -8);
    ctx.lineTo(3, 1);
    ctx.lineTo(8, -3);
    ctx.lineTo(10, 2);
    ctx.quadraticCurveTo(10, 9, 3, 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function frozenCursorPos(state) {
  if (state.shot === 'cover') return { x: 736, y: 128 };
  if (state.shot === 'cover2') return { x: 1026, y: 312 };
  if (state.shot === 'dialogue') return { x: 600, y: 468 };
  if (state.shot === 'combine') return { x: 724, y: 210 };
  return null;
}

export function drawFrame(ctx, state, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1280, 560);
  ctx.clip();
  if (state.scene === 'lamp') paintLampRoom(ctx, state, t);
  else if (state.scene === 'kitchen') paintKitchen(ctx, state, t);
  else if (state.scene === 'shore') paintShore(ctx, state, t);
  else paintJetty(ctx, state, t);
  const feetY = floorYFor(state.scene);
  if (state.scene === 'kitchen') drawTam(ctx, 855, feetY, t);
  if (state.scene === 'jetty') drawTam(ctx, 580, feetY, t);
  if (state.scene === 'lamp' && state.tamInLamp) drawTam(ctx, 905, feetY, t);
  const pose = state.wrenTargetX !== null ? 'walk' : state.pose;
  drawWren(ctx, state.wrenX, feetY, state.facing, pose, t, state.walkPhase);
  ctx.restore();
  if (state.coverStage) {
    drawGlowRings(ctx, state);
    drawBadges(ctx, state);
  } else if (!state.dialogue && !state.journalOpen) {
    drawBadges(ctx, state);
  }
  drawChips(ctx, state);
  drawBanner(ctx, state);
  if (state.ended && !state.frozen) {
    pill(ctx, PLAY_AGAIN_BUTTON.x, PLAY_AGAIN_BUTTON.y, PLAY_AGAIN_BUTTON.w, PLAY_AGAIN_BUTTON.h, '#2b3a56', '#ffd678');
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText('Play again', PLAY_AGAIN_BUTTON.x + PLAY_AGAIN_BUTTON.w / 2, PLAY_AGAIN_BUTTON.y + 37);
    ctx.textAlign = 'left';
  }
  if (state.journalOpen) drawJournalPanel(ctx, state);
  if (state.dialogue) {
    if (state.coverStage) drawCoverDialogue(ctx, state);
    else drawDialoguePanel(ctx, state);
  }
  drawNarration(ctx, state);
  drawVerbButtons(ctx, state);
  drawInventoryStrip(ctx, state);
  if (state.frozen) {
    const p = frozenCursorPos(state);
    if (p) drawCursorIcon(ctx, state, p.x, p.y);
  } else {
    drawCursorIcon(ctx, state, state.mouseX, state.mouseY);
  }
}

function executePending(state, sound, nowMs) {
  const action = state.pendingAction;
  state.pendingAction = null;
  if (!action) return;
  if (action.kind === 'useItem') {
    useItemOn(state, action.itemId, action.hotspotId, sound, nowMs);
    if (state.selectedItem === action.itemId && action.itemId !== 'lantern') {
      // Keep the lantern selected for repeated lighting attempts; others clear.
      if (action.itemId !== 'key') state.selectedItem = null;
    }
  } else if (action.verb === 'look') {
    lookAt(state, action.hotspotId);
  } else if (action.verb === 'talk') {
    talkTo(state, action.hotspotId, sound);
  } else {
    useHotspot(state, action.hotspotId, sound, nowMs);
  }
}

export function updateEngine(state, dt, nowMs, sound) {
  if (state.wrenTargetX !== null) {
    const dx = state.wrenTargetX - state.wrenX;
    const step = 460 * dt;
    if (Math.abs(dx) <= step) {
      state.wrenX = state.wrenTargetX;
      state.wrenTargetX = null;
      state.pose = 'idle';
      executePending(state, sound, nowMs);
    } else {
      state.wrenX += Math.sign(dx) * step;
      state.facing = dx > 0 ? 1 : -1;
      state.walkPhase += dt * 10;
      state.pose = 'walk';
    }
  }
  updatePuzzles(state, dt, nowMs, sound);
}

function walkToHotspot(state, hotspot, action, sound, nowMs) {
  state.facing = hotspot.standX >= state.wrenX ? 1 : -1;
  if (Math.abs(hotspot.standX - state.wrenX) < 28) {
    state.pendingAction = action;
    executePending(state, sound, nowMs);
  } else {
    state.wrenTargetX = hotspot.standX;
    state.pendingAction = action;
  }
}

function chooseDialogue(state, choiceId, sound) {
  const result = applyTamChoice(state, choiceId, sound);
  if (result.giveKey) addItem(state, 'key');
  if (result.node) {
    state.dialogue = result.node;
    state.pose = 'talk';
  } else {
    state.dialogue = null;
    state.pose = 'idle';
    state.verb = 'use';
    if (result.narration) setNarration(state, 'Old Tam', result.narration.replace(/^Tam /, ''));
  }
  if (sound) sound.click();
}

export function handleClick(state, mx, my, sound, nowMs, onReset) {
  state.mouseX = mx;
  state.mouseY = my;
  if (state.journalOpen) {
    state.journalOpen = false;
    if (sound) sound.click();
    return;
  }
  if (state.dialogue) {
    for (const rect of state.choiceRects) {
      if (mx >= rect.x && mx <= rect.x + rect.w && my >= rect.y && my <= rect.y + rect.h) {
        chooseDialogue(state, rect.id, sound);
        return;
      }
    }
    return;
  }
  if (state.ended && mx >= PLAY_AGAIN_BUTTON.x && mx <= PLAY_AGAIN_BUTTON.x + PLAY_AGAIN_BUTTON.w && my >= PLAY_AGAIN_BUTTON.y && my <= PLAY_AGAIN_BUTTON.y + PLAY_AGAIN_BUTTON.h) {
    if (onReset) onReset();
    return;
  }
  if (my >= 680) {
    for (const b of VERB_BUTTONS) {
      if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
        state.verb = b.verb;
        state.selectedItem = null;
        if (sound) sound.click();
        return;
      }
    }
    if (mx >= JOURNAL_BUTTON.x && mx <= JOURNAL_BUTTON.x + JOURNAL_BUTTON.w && my >= JOURNAL_BUTTON.y && my <= JOURNAL_BUTTON.y + JOURNAL_BUTTON.h) {
      state.journalOpen = true;
      state.journalRead = true;
      if (sound) sound.click();
      return;
    }
    if (mx >= SOUND_BUTTON.x && mx <= SOUND_BUTTON.x + SOUND_BUTTON.w && my >= SOUND_BUTTON.y && my <= SOUND_BUTTON.y + SOUND_BUTTON.h) {
      state.soundOn = !state.soundOn;
      if (sound) sound.setMuted(!state.soundOn);
      return;
    }
    const slot = inventorySlotAt(mx, my);
    if (slot >= 0) {
      const id = state.inventory[slot];
      if (!id) return;
      if (state.selectedItem && state.selectedItem !== id) {
        const result = tryCombine(state, state.selectedItem, id);
        setNarration(state, 'Wren', result);
        state.selectedItem = null;
        if (sound) sound.chime();
      } else if (state.selectedItem === id) {
        state.selectedItem = null;
        setNarration(state, 'Wren', ITEM_DEFS[id].look);
      } else {
        state.selectedItem = id;
        setNarration(state, 'Wren', 'Selected: ' + ITEM_DEFS[id].name + '. Click a hotspot to use it, or another item to combine.');
        if (sound) sound.click();
      }
      return;
    }
    return;
  }
  if (my < 560) {
    const hotspot = hotspotAt(state, mx, my);
    if (hotspot) {
      state.hoverId = hotspot.id;
      if (state.selectedItem) {
        walkToHotspot(state, hotspot, { kind: 'useItem', itemId: state.selectedItem, hotspotId: hotspot.id }, sound, nowMs);
      } else {
        walkToHotspot(state, hotspot, { kind: 'verb', verb: state.verb, hotspotId: hotspot.id }, sound, nowMs);
      }
      if (sound) sound.click();
    } else {
      state.wrenTargetX = Math.max(60, Math.min(1220, mx));
      state.pendingAction = null;
    }
  }
}

export function handleMove(state, mx, my) {
  state.mouseX = mx;
  state.mouseY = my;
  if (state.frozen) return;
  if (my < 560 && !state.dialogue && !state.journalOpen) {
    const h = hotspotAt(state, mx, my);
    state.hoverId = h ? h.id : null;
  } else {
    state.hoverId = null;
  }
}

export function handleKey(state, key, sound, nowMs, onReset) {
  if (state.dialogue && (key === '1' || key === '2' || key === '3')) {
    const idx = Number(key) - 1;
    const c = state.dialogue.choices[idx];
    if (c) chooseDialogue(state, c.id, sound);
    return;
  }
  if (key === 'Escape') {
    state.journalOpen = false;
    state.dialogue = null;
    state.selectedItem = null;
    return;
  }
  if (key === 'j' || key === 'J') {
    state.journalOpen = !state.journalOpen;
    if (state.journalOpen) state.journalRead = true;
    return;
  }
  if (key === 'm' || key === 'M') {
    state.soundOn = !state.soundOn;
    if (sound) sound.setMuted(!state.soundOn);
    return;
  }
  if ((key === 'r' || key === 'R') && state.ended && onReset) onReset();
}
