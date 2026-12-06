// Old Tam remembers. Two flags — the broken mug and the supper fish —
// change his lines word for word, gate the boathouse key, and colour dawn.

function node(line, choices) {
  return { speaker: 'Old Tam', line, choices };
}

function choice(id, text) {
  return { id, text };
}

export function tamTrustGood(state) {
  return state.mugConfessed && !state.fishStolen;
}

export function tamOpeningNode(state) {
  if (state.lampLit && !state.signalSent) {
    return node('The beam\u2019s turning, Wren! Send the signal — three flashes, pause, two. I\u2019ll watch from the jetty.', [
      choice('close', 'On my way, Tam.'),
      choice('signalHelp', 'Remind me of the signal.'),
      choice('mugAgain', 'About your mug, Tam…'),
    ]);
  }
  if (state.mugConfessed && !state.fishTaken && !state.fishPermission) {
    return node('You owned up about the mug, Wren. That counts for more than the mug did.', [
      choice('askFish', 'Thank you, Tam. May I take the fish for the gull?'),
      choice('askKey', 'I need the boathouse key for lamp oil.'),
      choice('askCrank', 'The crank\u2019s in the gull nest. Any ideas?'),
    ]);
  }
  if (state.mugHidden && !state.mugConfessed) {
    return node('My blue mug\u2019s gone from the shelf, Wren. And the lamp\u2019s out. Talk to me straight.', [
      choice('confessLate', 'I hid the pieces, Tam. I\u2019m sorry.'),
      choice('askKey', 'I need the boathouse key for lamp oil.'),
      choice('lampNews', 'The lamp clockwork stopped. I need the crank.'),
    ]);
  }
  if (state.fishStolen) {
    return node('My supper\u2019s gone off the plate, Wren. A gull fed is a keeper hungry. What else?', [
      choice('askKey', 'I need the boathouse key for lamp oil.'),
      choice('confess', 'I broke your blue mug, Tam. I\u2019m sorry.'),
      choice('close', 'The boat matters most tonight.'),
    ]);
  }
  if (state.mugConfessed) {
    return node('Lamp first, Wren. What do you need?', [
      choice('askKey', 'I need the boathouse key for lamp oil.'),
      choice('askCrank', 'The crank\u2019s in the gull nest. Any ideas?'),
      choice('close', 'I\u2019ll get to it, Tam.'),
    ]);
  }
  return node('Wren. The lamp\u2019s out and the storm\u2019s rising. What\u2019s first?', [
    choice('confess', 'I broke your blue mug, Tam. I\u2019m sorry.'),
    choice('lampNews', 'The lamp clockwork stopped. I need the crank.'),
    choice('askGull', 'Is there anything to distract a gull?'),
  ]);
}

export function applyTamChoice(state, id, fx) {
  if (id === 'close') return { close: true, narration: 'Tam nods toward the storm. \u201cMind the rocks, Wren.\u201d' };
  if (id === 'confess' || id === 'confessLate') {
    const late = id === 'confessLate' || state.mugHidden;
    state.mugConfessed = true;
    state.mugResolved = true;
    if (fx) fx.chime();
    if (late) {
      return { node: node('Hiding it stung, Wren. Telling me helps. That counts for more than the mug did.', [
        choice('askFish', 'May I take the fish for the gull?'),
        choice('askKey', 'I need the boathouse key for lamp oil.'),
        choice('close', 'I\u2019ll get to it, Tam.'),
      ]) };
    }
    return { node: node('You owned up about the mug, Wren. That counts for more than the mug did.', [
      choice('askFish', 'Thank you, Tam. May I take the fish for the gull?'),
      choice('askKey', 'I need the boathouse key for lamp oil.'),
      choice('askCrank', 'The crank\u2019s in the gull nest. Any ideas?'),
    ]) };
  }
  if (id === 'askFish') {
    if (state.fishTaken) {
      return { node: node(state.fishStolen ? 'You already took my supper, Wren. Feed the gull and mind the boat.' : 'The fish is yours for the gull, Wren. Go.', [
        choice('askKey', 'I need the boathouse key for lamp oil.'),
        choice('close', 'I\u2019ll get to it, Tam.'),
      ]) };
    }
    if (state.mugConfessed) {
      state.fishPermission = true;
      return { node: node('Take the fish for the gull. The boat matters more than my supper.', [
        choice('askKey', 'I need the boathouse key for lamp oil.'),
        choice('close', 'Thank you, Tam.'),
      ]) };
    }
    return { node: node('That\u2019s my supper, Wren. Tell me straight about my mug first, then ask.', [
      choice('confess', 'I broke your blue mug, Tam. I\u2019m sorry.'),
      choice('close', 'I\u2019ll get to it, Tam.'),
    ]) };
  }
  if (id === 'askKey') {
    if (state.hasKey) {
      return { node: node('You\u2019ve got the key, Wren. Oil\u2019s by the boathouse door.', [
        choice('close', 'I\u2019ll get to it, Tam.'),
      ]) };
    }
    if (state.mugConfessed && !state.fishStolen) {
      state.hasKey = true;
      if (fx) fx.chime();
      return { giveKey: true, node: node('You owned up about the mug. Take the key. Oil\u2019s by the boathouse door.', [
        choice('close', 'Thank you, Tam.'),
      ]) };
    }
    if (state.fishStolen) {
      return { node: node('First my supper, now my key? No, Wren. There\u2019s rope by the rowboat if you\u2019re set on climbing.', [
        choice('confess', 'I broke your blue mug, Tam. I\u2019m sorry.'),
        choice('close', 'I\u2019ll find a way, Tam.'),
      ]) };
    }
    return { node: node('My mug\u2019s missing and you want my key? Tell me straight first.', [
      choice('confess', 'I broke your blue mug, Tam. I\u2019m sorry.'),
      choice('close', 'I\u2019ll get to it, Tam.'),
    ]) };
  }
  if (id === 'askCrank' || id === 'askGull') {
    return { node: node('A gull guards the nest? It\u2019ll leave for a fish. Mine\u2019s on the table — but ask me straight, Wren.', [
      choice('confess', 'I broke your blue mug, Tam. I\u2019m sorry.'),
      choice('askFish', 'May I take the fish for the gull?'),
      choice('close', 'I\u2019ll get to it, Tam.'),
    ]) };
  }
  if (id === 'lampNews') {
    return { node: node('Clockwork stopped? Then the crank\u2019s missing. Check the gallery — gulls steal shiny things.', [
      choice('confess', 'I broke your blue mug, Tam. I\u2019m sorry.'),
      choice('askGull', 'Is there anything to distract a gull?'),
      choice('close', 'I\u2019ll get to it, Tam.'),
    ]) };
  }
  if (id === 'signalHelp') {
    return { node: node('Three flashes, a pause, then two. The journal has it written plain.', [
      choice('close', 'Three, pause, two. Got it.'),
    ]) };
  }
  if (id === 'mugAgain') {
    return { node: node(state.mugConfessed ? 'Settled, Wren. The mug\u2019s mended in the telling.' : 'Still waiting to hear it straight, Wren.', [
      choice('confess', 'I broke your blue mug, Tam. I\u2019m sorry.'),
      choice('close', 'I\u2019ll get to it, Tam.'),
    ]) };
  }
  return { close: true, narration: 'Tam turns back to the stove.' };
}

export function dawnEndingLine(state) {
  if (state.mugConfessed && !state.fishStolen) {
    return 'You told me true and kept the light, Wren. The boat\u2019s safe — and so\u2019s my apprentice.';
  }
  if (state.mugConfessed && state.fishStolen) {
    return 'You owned up about the mug… and my supper fed the gull. Fair trade. The boat\u2019s safe.';
  }
  if (state.mugHidden || state.fishStolen) {
    return 'The boat\u2019s safe, Wren. Now — about my mug. And my supper.';
  }
  return 'The boat\u2019s safe, Wren. The light did its last shift well.';
}
