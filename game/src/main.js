// Boot: wire the canvas, input, sound and frame loop together, stage the
// screenshot poses when asked, and expose a small state window for testing.

import { createState, stageShot, objectiveText } from './puzzles.js';
import { createSoundBank } from './audio.js';
import { drawFrame, updateEngine, handleClick, handleMove, handleKey } from './engine.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 1280;
  const y = ((event.clientY - rect.top) / rect.height) * 800;
  return { x, y };
}

function snapshot(state) {
  return {
    scene: state.scene,
    verb: state.verb,
    inventory: [...state.inventory],
    selectedItem: state.selectedItem,
    wrenX: Math.round(state.wrenX),
    busy: state.wrenTargetX !== null || state.pendingAction !== null,
    narrationSpeaker: state.narrationSpeaker,
    narrationText: state.narrationText,
    banner: state.banner,
    objective: objectiveText(state),
    dialogue: state.dialogue
      ? { speaker: state.dialogue.speaker, line: state.dialogue.line, choices: state.dialogue.choices.map((c) => c.text) }
      : null,
    choiceRects: state.choiceRects.map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h, id: r.id })),
    journalOpen: state.journalOpen,
    ended: state.ended,
    endingLine: state.endingLine,
    flags: {
      mugConfessed: state.mugConfessed,
      mugHidden: state.mugHidden,
      fishTaken: state.fishTaken,
      fishStolen: state.fishStolen,
      fishPermission: state.fishPermission,
      crankTaken: state.crankTaken,
      crankFitted: state.crankFitted,
      crankWound: state.crankWound,
      hasKey: state.hasKey,
      boathouseOpen: state.boathouseOpen,
      climbedIn: state.climbedIn,
      oilTaken: state.oilTaken,
      oilPoured: state.oilPoured,
      lampLit: state.lampLit,
      signalActive: state.signalActive,
      signalSent: state.signalSent,
      gullGone: state.gullGone,
      logWritten: state.logWritten,
    },
  };
}

function bootGame() {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const state = createState();
  const sound = createSoundBank();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) stageShot(state, shot);
  function resetGame() {
    const fresh = createState();
    Object.assign(state, fresh);
  }
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    handleMove(state, p.x, p.y);
  });
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    handleClick(state, p.x, p.y, sound, performance.now(), resetGame);
  });
  window.addEventListener('keydown', (event) => {
    handleKey(state, event.key, sound, performance.now(), resetGame);
  });
  window.lanternKeeper = {
    getState: () => snapshot(state),
    version: 'lantern-keeper-1',
  };
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!state.frozen) updateEngine(state, dt, now, sound);
    const t = state.frozen ? state.frozenT : now / 1000;
    drawFrame(ctx, state, t);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
}

bootGame();
