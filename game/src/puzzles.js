// The story-logic puzzle chain and the whole game state: gull-guarded crank,
// fish distraction, oil behind a locked door, lantern light, signal code.

import { addItem, hasItem, removeItem, ITEM_DEFS } from './inventory.js';
import { tamOpeningNode, dawnEndingLine } from './dialogue.js';
import { journalSignalLine } from './journal.js';

export function createState() {
  return {
    scene: 'lamp',
    verb: 'use',
    inventory: [],
    selectedItem: null,
    wrenX: 640,
    wrenTargetX: null,
    facing: 1,
    pose: 'idle',
    poseUntil: 0,
    walkPhase: 0,
    pendingAction: null,
    narrationSpeaker: 'Wren',
    narrationText: 'The lamp is dark and the mail boat is due at midnight. First, find why the clockwork stopped.',
    dialogue: null,
    choiceRects: [],
    journalOpen: false,
    banner: null,
    hoverId: null,
    mouseX: 640,
    mouseY: 300,
    mugConfessed: false,
    mugHidden: false,
    mugResolved: false,
    fishTaken: false,
    fishStolen: false,
    fishPermission: false,
    crankTaken: false,
    crankFitted: false,
    crankWound: false,
    hasKey: false,
    boathouseOpen: false,
    climbedIn: false,
    oilTaken: false,
    oilPoured: false,
    lanternTaken: false,
    ropeTaken: false,
    featherTaken: false,
    inkTaken: false,
    journalRead: false,
    logWritten: false,
    lampLit: false,
    signalActive: false,
    signalFlashes: [],
    signalLast: 0,
    signalFlash: 0,
    signalSent: false,
    ended: false,
    endingLine: '',
    gullGone: false,
    gullLeaving: false,
    gullLeaveT: 0,
    frozen: false,
    frozenT: 0,
    shot: null,
    coverStage: false,
    tamInLamp: false,
    soundOn: true,
  };
}

export function clockFor(state) {
  if (state.ended) return '05:40';
  if (state.lampLit) return '23:40';
  if (state.oilTaken) return '23:15';
  if (state.crankTaken) return '22:05';
  return '21:10';
}

export function sceneLabel(state) {
  const names = { lamp: 'Lamp Room', kitchen: 'Cottage Kitchen', shore: 'Rocky Shore', jetty: 'Jetty at Dawn' };
  return names[state.scene] + ' · ' + clockFor(state);
}

export function objectiveText(state) {
  if (state.ended) return 'The mail boat is safe.';
  if (state.signalActive) return 'Signal: 3 flashes — pause — 2';
  if (state.lampLit) return 'Signal the mail boat: 3 — pause — 2';
  if (state.oilPoured && state.crankWound) return 'Light the lamp with the storm lantern';
  if (state.oilPoured && !state.crankWound) return 'Wind the crank, then light the lamp';
  if (state.crankFitted && !state.crankWound) return 'Wind the crank, then add the oil';
  if (state.crankTaken) return 'Fit the crank to the lamp';
  if (state.gullGone) return 'Take the crank from the nest';
  if (hasItem(state, 'fish')) return 'Distract the gull with the fish';
  if (state.oilTaken) return 'Pour the oil into the lamp';
  return 'Relight the lamp before the mail boat comes';
}

export function setNarration(state, speaker, text) {
  state.narrationSpeaker = speaker;
  state.narrationText = text;
}

function travel(state, scene, wrenX, facing, text) {
  state.scene = scene;
  state.wrenX = wrenX;
  state.wrenTargetX = null;
  state.facing = facing;
  state.pendingAction = null;
  setNarration(state, 'Wren', text);
}

function startSignal(state, fx) {
  state.signalActive = true;
  state.signalFlashes = [];
  state.signalLast = 0;
  if (fx) fx.lampHum();
  setNarration(state, 'Wren', 'Now the signal. Click the lamp shutter: three flashes, a pause, then two.');
}

export function lookAt(state, hotspotId) {
  const lines = {
    lamp: state.lampLit
      ? 'The lamp turns, throwing its beam over the storm sea. The shutter waits for the signal.'
      : 'The great lamp is dark. The clockwork has stopped and the reservoir may be dry.',
    socket: state.crankFitted
      ? (state.crankWound ? 'The crank is wound tight. The clockwork ticks, ready.' : 'The crank sits in its socket, waiting to be wound.')
      : 'An empty brass socket. The crank handle should be here.',
    nest: state.gullGone
      ? (state.crankTaken ? 'The empty nest. A white feather remains among the twigs.' : 'The gull is gone! The brass crank handle glints in the nest.')
      : 'A gull guards its nest on the rail. Something brass glints under it — the crank handle!',
    flags: state.journalRead
      ? 'Signal flags, stiff with salt. The journal code: three flashes, pause, two.'
      : 'Signal flags, stiff with salt. Tam\u2019s journal would know the code.',
    doorKitchen: 'The gallery door. Stairs spiral down to the cottage kitchen.',
    tam: state.mugConfessed
      ? 'Old Tam, keeper for forty years. He heard your confession and it settled something.'
      : 'Old Tam, keeper for forty years. His blue mug is missing from the shelf, and he knows it.',
    mug: 'Tam\u2019s blue mug, in two pieces on the flags. You knocked it off the shelf this morning.',
    fish: 'Tam\u2019s supper fish, still warm on the plate. A gull would trade a kingdom for this.',
    journal: 'The keeper\u2019s journal. Tam\u2019s hand: \u201cThree flashes, pause, two — the safe channel.\u201d',
    ink: 'Blue-black ink for the keeper\u2019s log.',
    stove: state.mugHidden
      ? 'The stove ticks with heat. Behind it, blue pieces glint where you hid them.'
      : 'The stove ticks with heat. Tam keeps the kettle on through every storm.',
    doorShore: 'The shore door. Wind worries at the latch.',
    doorLamp: 'Stairs up to the lamp room and the gallery.',
    boathouse: state.boathouseOpen
      ? 'The boathouse stands open. Lamp oil waits by the door.'
      : 'The boathouse door is locked fast. Oil for the lamp is kept inside.',
    vent: 'A roof vent, wide enough for a keeper\u2019s apprentice. Too high to reach without a rope.',
    oilcan: 'A full can of lamp oil, heavy with paraffin.',
    rope: 'A coil of tarred shore rope by the rowboat.',
    lanternPost: 'A storm lantern on its post, burning steady against the wind.',
    rowboat: 'The beached rowboat, bailed and ready. The tide turns at 23:50.',
    mailboat: 'The mail boat rides safe in the channel, horn answering the light.',
  };
  setNarration(state, 'Wren', lines[hotspotId] || 'Nothing special. The storm does the talking.');
}

export function talkTo(state, hotspotId, fx) {
  if (hotspotId === 'doorKitchen' || hotspotId === 'doorLamp' || hotspotId === 'doorShore') {
    useHotspot(state, hotspotId, fx, 0);
    return;
  }
  if (hotspotId === 'tam') {
    state.dialogue = tamOpeningNode(state);
    state.pose = 'talk';
    setNarration(state, 'Wren', 'Tam is listening. Choose what to say.');
    if (fx) fx.click();
    return;
  }
  const lines = {
    lamp: '\u201cHold on, boat. I\u2019m coming.\u201d',
    nest: state.gullGone ? '\u201cThank you for the crank, gull.\u201d' : '\u201cEasy, gull. I just need the crank.\u201d',
    flags: '\u201cThree, pause, two. Three, pause, two.\u201d',
    stove: '\u201cWarm hands, steady work.\u201d',
    rowboat: '\u201cNot tonight, old girl. The light does the rescuing.\u201d',
    mailboat: '\u201cSafe water, boat. Safe water.\u201d',
  };
  setNarration(state, 'Wren', lines[hotspotId] || '\u201cRight. Back to work.\u201d');
}

export function useHotspot(state, hotspotId, fx, nowMs) {
  state.banner = null;
  if (hotspotId === 'doorKitchen' && state.scene === 'lamp') {
    travel(state, 'kitchen', 1120, -1, 'Down the spiral stairs to the warm kitchen. Tam will be by the stove.');
    return;
  }
  if (hotspotId === 'doorLamp') {
    travel(state, 'lamp', 1120, -1, 'Up to the lamp room. The storm presses against the glass.');
    return;
  }
  if (hotspotId === 'doorShore') {
    travel(state, 'shore', 130, 1, 'Out into the storm. The shore rocks shine with rain.');
    return;
  }
  if (hotspotId === 'doorKitchen' && state.scene === 'shore') {
    travel(state, 'kitchen', 150, 1, 'Back into the warm kitchen, dripping on the flags.');
    return;
  }
  if (hotspotId === 'lamp') {
    if (state.signalActive) { signalClick(state, nowMs, fx); return; }
    if (state.lampLit) { startSignal(state, fx); return; }
    if (!state.crankFitted) setNarration(state, 'Wren', 'The lamp will not turn without its crank handle. The gull nest held something brass…');
    else if (!state.crankWound) setNarration(state, 'Wren', 'The crank is fitted but not wound. Use the crank socket to wind the clockwork.');
    else if (!state.oilPoured) setNarration(state, 'Wren', 'The clockwork ticks, but the reservoir is dry. Lamp oil is kept in the boathouse.');
    else setNarration(state, 'Wren', 'Oil and clockwork ready. Light it from the storm lantern.');
    return;
  }
  if (hotspotId === 'socket') {
    if (state.signalActive) { signalClick(state, nowMs, fx); return; }
    if (state.crankFitted && !state.crankWound) {
      state.crankWound = true;
      state.pose = 'crank';
      state.poseUntil = nowMs + 1800;
      if (fx) fx.ratchet();
      setNarration(state, 'Wren', 'Ratchet, ratchet, ratchet — the clockwork winds tight and ticks.');
    } else if (state.crankFitted) {
      setNarration(state, 'Wren', 'Wound tight already. The lens carriage creeps, ready for light.');
    } else if (hasItem(state, 'crank')) {
      fitCrank(state, fx);
    } else {
      setNarration(state, 'Wren', 'An empty socket. The crank handle is missing — check the gull nest.');
    }
    return;
  }
  if (hotspotId === 'nest') {
    if (!state.gullGone && !state.gullLeaving) {
      if (fx) fx.gullCry();
      setNarration(state, 'Wren', 'The gull lunges, beak snapping! It will not leave the crank while it guards the nest. It wants a fish.');
    } else if (state.gullLeaving) {
      setNarration(state, 'Wren', 'The gull wheels away with the fish. One moment…');
    } else if (!state.crankTaken) {
      state.crankTaken = true;
      addItem(state, 'crank');
      if (fx) fx.chime();
      setNarration(state, 'Wren', 'Got it! The brass crank handle, warm from the nest. A white feather remains.');
    } else if (!state.featherTaken) {
      state.featherTaken = true;
      addItem(state, 'feather');
      setNarration(state, 'Wren', 'A clean gull feather. Trimmed with ink, it would write the log.');
    } else {
      setNarration(state, 'Wren', 'Only twigs and shell now. The gull will rebuild by spring.');
    }
    return;
  }
  if (hotspotId === 'flags') {
    if (state.lampLit && !state.signalSent) { startSignal(state, fx); return; }
    setNarration(state, 'Wren', state.journalRead ? journalSignalLine() : 'Signal flags. The journal in the kitchen holds the code.');
    return;
  }
  if (hotspotId === 'tam') {
    state.dialogue = tamOpeningNode(state);
    state.pose = 'talk';
    setNarration(state, 'Wren', 'Tam is listening. Choose what to say.');
    if (fx) fx.click();
    return;
  }
  if (hotspotId === 'mug') {
    state.mugHidden = true;
    state.mugResolved = true;
    if (fx) fx.click();
    setNarration(state, 'Wren', 'You slide the pieces behind the stove. Tam will notice eventually. The lamp comes first — doesn\u2019t it?');
    return;
  }
  if (hotspotId === 'fish') {
    state.fishTaken = true;
    addItem(state, 'fish');
    if (state.fishPermission) {
      setNarration(state, 'Wren', 'Tam waves you on. His supper fish, for the gull and the boat.');
    } else {
      state.fishStolen = true;
      setNarration(state, 'Wren', 'You take Tam\u2019s supper fish while his back is turned. He will remember this.');
    }
    return;
  }
  if (hotspotId === 'journal') {
    state.journalOpen = true;
    state.journalRead = true;
    if (fx) fx.click();
    setNarration(state, 'Wren', journalSignalLine());
    return;
  }
  if (hotspotId === 'ink') {
    if (state.inkTaken) {
      setNarration(state, 'Wren', 'The ink pot is already in your pocket.');
    } else {
      state.inkTaken = true;
      addItem(state, 'ink');
      setNarration(state, 'Wren', 'Ink pot pocketed. With a feather, you could write the log.');
    }
    return;
  }
  if (hotspotId === 'stove') {
    setNarration(state, 'Wren', state.mugHidden ? 'Warmth, and blue pieces glinting behind the stove where you hid them.' : 'You warm your hands. Steady hands wind a crank better.');
    return;
  }
  if (hotspotId === 'boathouse') {
    if (state.boathouseOpen) {
      setNarration(state, 'Wren', state.oilTaken ? 'The boathouse smells of tar and paraffin. The oil is already yours.' : 'The boathouse stands open. The oil can waits by the door.');
    } else if (state.hasKey) {
      state.boathouseOpen = true;
      if (fx) fx.chime();
      setNarration(state, 'Wren', 'Tam\u2019s brass key turns sweetly. The boathouse opens — lamp oil by the door.');
    } else {
      setNarration(state, 'Wren', 'Locked. Tam holds the key — or the roof vent and a rope could serve.');
    }
    return;
  }
  if (hotspotId === 'vent') {
    if (state.boathouseOpen) {
      setNarration(state, 'Wren', 'You are already in. The vent sighs in the wind.');
    } else if (hasItem(state, 'rope')) {
      climbVent(state, fx);
    } else {
      setNarration(state, 'Wren', 'Too high without a rope. The rowboat coil might reach.');
    }
    return;
  }
  if (hotspotId === 'oilcan') {
    state.oilTaken = true;
    addItem(state, 'oilcan');
    if (fx) fx.chime();
    setNarration(state, 'Wren', 'Lamp oil, heavy and full. Up to the lamp room with it.');
    return;
  }
  if (hotspotId === 'rope') {
    state.ropeTaken = true;
    addItem(state, 'rope');
    setNarration(state, 'Wren', 'Tarred rope, long and strong. It could reach the boathouse vent.');
    return;
  }
  if (hotspotId === 'lanternPost') {
    state.lanternTaken = true;
    addItem(state, 'lantern');
    if (fx) fx.lampHum();
    setNarration(state, 'Wren', 'The storm lantern, burning steady. It can light the great lamp.');
    return;
  }
  if (hotspotId === 'rowboat') {
    setNarration(state, 'Wren', 'You bail a cup of rain from the rowboat. The tide turns at 23:50 — the light must turn first.');
    return;
  }
  if (hotspotId === 'mailboat') {
    if (fx) fx.horn();
    setNarration(state, 'Wren', 'The mail boat answers with its horn, safe in the channel you signalled.');
    return;
  }
  lookAt(state, hotspotId);
}

function fitCrank(state, fx) {
  state.crankFitted = true;
  removeItem(state, 'crank');
  if (fx) fx.ratchet();
  setNarration(state, 'Wren', 'The crank handle seats into the socket with a brass click. Now wind it.');
}

function climbVent(state, fx) {
  state.boathouseOpen = true;
  state.climbedIn = true;
  removeItem(state, 'rope');
  if (fx) fx.chime();
  setNarration(state, 'Wren', 'You lash the rope to the vent frame and climb in through the roof. Lamp oil by the door!');
}

export function useItemOn(state, itemId, hotspotId, fx, nowMs) {
  state.banner = null;
  if (itemId === 'fish' && hotspotId === 'nest') {
    if (state.gullGone) {
      setNarration(state, 'Wren', 'The gull is gone. The fish can stay in your pocket.');
      return;
    }
    removeItem(state, 'fish');
    state.gullLeaving = true;
    state.gullLeaveT = 0;
    if (fx) fx.gullCry();
    setNarration(state, 'Wren', 'The gull snatches the fish and wheels away over the storm sea!');
    return;
  }
  if (itemId === 'fish' && hotspotId === 'tam') {
    removeItem(state, 'fish');
    state.fishTaken = false;
    state.fishStolen = false;
    setNarration(state, 'Old Tam', 'Back on the plate, is it? Then we\u2019ll say no more about supper, Wren.');
    return;
  }
  if (itemId === 'crank' && (hotspotId === 'socket' || hotspotId === 'lamp')) {
    fitCrank(state, fx);
    return;
  }
  if (itemId === 'oilcan' && hotspotId === 'lamp') {
    if (state.oilPoured) {
      setNarration(state, 'Wren', 'The reservoir is full already, brimming gold.');
      return;
    }
    state.oilPoured = true;
    state.pose = 'pour';
    state.poseUntil = nowMs + 2000;
    state.banner = 'Oil can \u2192 Lamp';
    if (fx) fx.pour();
    setNarration(state, 'Wren', 'You pour the oil slow and steady. ' + journalSignalLine());
    return;
  }
  if (itemId === 'lantern' && hotspotId === 'lamp') {
    if (!state.crankFitted) { setNarration(state, 'Wren', 'No crank, no turning light. The nest held something brass…'); return; }
    if (!state.crankWound) { setNarration(state, 'Wren', 'Wind the crank first, or the flame will sit still and useless.'); return; }
    if (!state.oilPoured) { setNarration(state, 'Wren', 'The reservoir is dry. Oil first — the boathouse keeps it.'); return; }
    state.lampLit = true;
    state.pose = 'crank';
    state.poseUntil = nowMs + 1600;
    if (fx) { fx.lampHum(); fx.chime(); }
    setNarration(state, 'Wren', 'The lamp catches! The beam sweeps the storm sea. Now signal the boat: three, pause, two.');
    return;
  }
  if (itemId === 'key' && hotspotId === 'boathouse') {
    if (state.boathouseOpen) { setNarration(state, 'Wren', 'Already open. The oil waits inside.'); return; }
    state.boathouseOpen = true;
    if (fx) fx.chime();
    setNarration(state, 'Wren', 'Tam\u2019s brass key turns sweetly. The boathouse opens — lamp oil by the door.');
    return;
  }
  if (itemId === 'rope' && (hotspotId === 'vent' || hotspotId === 'boathouse')) {
    if (state.boathouseOpen) { setNarration(state, 'Wren', 'Already in. No climbing needed.'); return; }
    climbVent(state, fx);
    return;
  }
  if (itemId === 'feather' && hotspotId === 'journal') {
    if (!hasItem(state, 'ink')) { setNarration(state, 'Wren', 'A feather quill needs ink. The ink pot sits by the journal.'); return; }
    if (state.logWritten) { setNarration(state, 'Wren', 'The log already carries tonight\u2019s entry.'); return; }
    state.logWritten = true;
    if (fx) fx.chime();
    setNarration(state, 'Wren', 'You trim the feather and write the log: lamp, gull, storm — all recorded.');
    return;
  }
  if (itemId === 'lantern' && hotspotId === 'boathouse') {
    setNarration(state, 'Wren', state.boathouseOpen ? 'Lantern light spills over tar and rope. The oil can is by the door.' : 'The lantern shows a locked door and a roof vent above. A key, or a rope.');
    return;
  }
  const def = ITEM_DEFS[itemId];
  setNarration(state, 'Wren', 'The ' + (def ? def.name.toLowerCase() : 'item') + ' does not help here. Think about the story.');
}

export function signalClick(state, nowMs, fx) {
  if (!state.signalActive) return;
  const last = state.signalFlashes[state.signalFlashes.length - 1];
  if (last !== undefined && nowMs - last < 220) return;
  state.signalFlashes.push(nowMs);
  state.signalLast = nowMs;
  state.signalFlash = 1;
  if (fx) fx.click();
  setNarration(state, 'Wren', 'Flash! (' + state.signalFlashes.length + ' sent — three, pause, two)');
}

function groupFlashes(flashes) {
  const groups = [];
  let current = 0;
  for (let i = 0; i < flashes.length; i++) {
    if (i === 0 || flashes[i] - flashes[i - 1] <= 1400) current++;
    else { groups.push(current); current = 1; }
  }
  if (flashes.length) groups.push(current);
  return groups;
}

function signalSucceeds(flashes) {
  const groups = groupFlashes(flashes);
  if (groups.length === 2 && groups[0] === 3 && groups[1] === 2) return true;
  if (flashes.length === 5) {
    let bestGap = 0;
    let bestIndex = -1;
    for (let i = 1; i < flashes.length; i++) {
      const gap = flashes[i] - flashes[i - 1];
      if (gap > bestGap) { bestGap = gap; bestIndex = i; }
    }
    if (bestIndex === 3 && bestGap >= 900) return true;
  }
  return false;
}

export function evaluateSignal(state, fx) {
  const groups = groupFlashes(state.signalFlashes);
  if (signalSucceeds(state.signalFlashes)) {
    state.signalSent = true;
    state.signalActive = false;
    state.ended = true;
    state.endingLine = dawnEndingLine(state);
    state.scene = 'jetty';
    state.wrenX = 430;
    state.facing = 1;
    state.pose = 'wave';
    state.banner = 'THE END';
    if (fx) { fx.horn(); fx.chime(); }
    setNarration(state, 'Old Tam', state.endingLine);
  } else {
    const heard = groups.length ? groups.join(', then ') : 'nothing';
    state.signalFlashes = [];
    state.signalLast = 0;
    setNarration(state, 'Wren', 'The boat did not answer. It heard ' + heard + '. Journal: three flashes, pause, two. Try again.');
  }
}

export function updatePuzzles(state, dt, nowMs, fx) {
  if (state.gullLeaving) {
    state.gullLeaveT += dt / 2.2;
    if (state.gullLeaveT >= 1) {
      state.gullLeaving = false;
      state.gullGone = true;
      setNarration(state, 'Wren', 'The gull is gone over the waves! The brass crank glints in the empty nest.');
    }
  }
  if (state.signalFlash > 0) state.signalFlash = Math.max(0, state.signalFlash - dt * 2.4);
  if (state.signalActive && state.signalFlashes.length > 0) {
    const idle = nowMs - state.signalLast;
    if (signalSucceeds(state.signalFlashes) && idle > 1200) {
      evaluateSignal(state, fx);
    } else if (idle > 3400) {
      evaluateSignal(state, fx);
    }
  }
  if (state.poseUntil && nowMs > state.poseUntil && state.pose !== 'walk') {
    state.pose = state.dialogue ? 'talk' : 'idle';
    state.poseUntil = 0;
  }
}

export function stageShot(state, shotName) {
  state.frozen = true;
  state.shot = shotName;
  state.dialogue = null;
  state.journalOpen = false;
  state.banner = null;
  state.selectedItem = null;
  if (shotName === 'cover') {
    state.scene = 'lamp';
    state.frozenT = 1.1;
    state.wrenX = 688;
    state.facing = 1;
    state.pose = 'crank';
    state.crankTaken = true;
    state.crankFitted = true;
    state.crankWound = true;
    state.oilTaken = true;
    state.oilPoured = true;
    state.lanternTaken = true;
    state.featherTaken = true;
    state.fishTaken = true;
    state.fishPermission = true;
    state.lampLit = true;
    state.gullLeaving = true;
    state.gullLeaveT = 0.45;
    state.signalFlash = 0.6;
    state.inventory = ['oilcan', 'lantern', 'feather'];
    state.verb = 'use';
    state.hoverId = 'lamp';
    setNarration(state, 'Wren', 'There — the beam\u2019s turning! Hold on, boat, hold on.');
  } else if (shotName === 'cover2') {
    // Cover restage: the lamp is lit and turning, Tam has climbed the tower
    // stairs to see the beam, and his memory of the mug confession is spoken
    // in the frame itself, with the key it earned sitting in the inventory.
    state.scene = 'lamp';
    state.frozenT = 1.1;
    state.wrenX = 674;
    state.facing = 1;
    state.pose = 'crank';
    state.coverStage = true;
    state.tamInLamp = true;
    state.mugConfessed = true;
    state.mugResolved = true;
    state.fishTaken = true;
    state.fishPermission = true;
    state.crankTaken = true;
    state.crankFitted = true;
    state.crankWound = true;
    state.hasKey = true;
    state.boathouseOpen = true;
    state.oilTaken = true;
    state.oilPoured = true;
    state.lanternTaken = true;
    state.featherTaken = true;
    state.journalRead = true;
    state.logWritten = true;
    state.lampLit = true;
    state.gullGone = true;
    state.signalFlash = 0.6;
    state.inventory = ['key', 'oilcan', 'lantern', 'feather'];
    state.verb = 'talk';
    state.hoverId = 'tam';
    state.dialogue = {
      speaker: 'Old Tam',
      line: 'You owned up about the mug, Wren. That counts for more than the mug did.',
      choices: [
        { id: 'askFish', text: 'Thank you, Tam. May I take the fish for the gull?' },
        { id: 'askKey', text: 'I need the boathouse key for lamp oil.' },
        { id: 'askCrank', text: 'The crank\u2019s in the gull nest. Any ideas?' },
      ],
    };
    setNarration(state, 'Wren', 'Tam climbed the tower stairs to watch the beam turn.');
  } else if (shotName === 'dialogue') {
    state.scene = 'kitchen';
    state.frozenT = 1.8;
    state.wrenX = 700;
    state.facing = 1;
    state.pose = 'talk';
    state.mugConfessed = true;
    state.mugResolved = true;
    state.fishTaken = true;
    state.fishPermission = true;
    state.ropeTaken = true;
    state.inventory = ['fish', 'rope'];
    state.verb = 'talk';
    state.hoverId = 'tam';
    state.dialogue = {
      speaker: 'Old Tam',
      line: 'You owned up about the mug, Wren. That counts for more than the mug did.',
      choices: [
        { id: 'askFish', text: 'I have the fish for the gull, Tam.' },
        { id: 'askKey', text: 'I need the boathouse key for lamp oil.' },
        { id: 'askCrank', text: 'The crank\u2019s in the gull nest. Any ideas?' },
      ],
    };
    setNarration(state, 'Wren', 'Tam remembers the mug. Choose what to say next.');
  } else if (shotName === 'combine') {
    state.scene = 'lamp';
    state.frozenT = 3.1;
    state.wrenX = 560;
    state.facing = 1;
    state.pose = 'pour';
    state.crankTaken = true;
    state.crankFitted = true;
    state.oilTaken = true;
    state.oilPoured = true;
    state.lanternTaken = true;
    state.featherTaken = true;
    state.gullGone = true;
    state.inventory = ['oilcan', 'lantern', 'feather'];
    state.selectedItem = 'oilcan';
    state.verb = 'use';
    state.hoverId = 'lamp';
    state.banner = 'Oil can \u2192 Lamp';
    setNarration(state, 'Journal', 'Fill the reservoir before winding fully — three flashes, pause, two.');
  } else if (shotName === 'dawn') {
    state.scene = 'jetty';
    state.frozenT = 2.2;
    state.wrenX = 430;
    state.facing = 1;
    state.pose = 'wave';
    state.mugConfessed = true;
    state.lampLit = true;
    state.signalSent = true;
    state.ended = true;
    state.endingLine = dawnEndingLine(state);
    state.lanternTaken = true;
    state.featherTaken = true;
    state.inventory = ['lantern', 'feather'];
    state.banner = 'THE END';
    setNarration(state, 'Old Tam', state.endingLine);
  }
}
