// The keeper's journal: a readable clue log that grows as Wren learns.
// The signal code lives here, so the puzzle is solved from the story.

export function journalClues(state) {
  const clues = [];
  clues.push('Last night before the light goes automatic. Mail boat due past the rocks at midnight.');
  clues.push('Signal for the safe channel: three flashes, a pause, then two. The boat answers with its horn.');
  clues.push('Tide turns at 23:50. Rocks on the east side bite after that.');
  if (state.crankTaken || state.crankFitted) clues.push('Crank recovered from the gull nest. Wind the clockwork steady, not fast.');
  if (state.oilTaken || state.oilPoured) clues.push('Lamp oil: fill the reservoir before winding fully, then light from the storm lantern.');
  if (state.logWritten) clues.push('Log entry written with the gull-feather quill: lamp, gull, storm — all recorded.');
  if (state.lampLit) clues.push('Lamp lit and turning. Send the signal from the gallery shutter.');
  return clues;
}

export function journalSignalLine() {
  return 'Journal: \u201cThree flashes, pause, two — the safe channel. The boat answers with its horn.\u201d';
}

export function drawJournalPanel(ctx, state) {
  ctx.fillStyle = 'rgba(10,14,24,0.72)';
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(240, 70, 800, 420);
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 5;
  ctx.strokeRect(240, 70, 800, 420);
  ctx.fillStyle = '#3a2c10';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('KEEPER\u2019S JOURNAL', 280, 118);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillStyle = '#6e5324';
  ctx.fillText('Click anywhere to close · clues grow as you learn', 280, 148);
  const clues = journalClues(state);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#2b2418';
  let y = 192;
  for (const clue of clues) {
    const words = clue.split(' ');
    let line = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > 700 && line) {
        ctx.fillText(line, 286, y);
        y += 26;
        line = word;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 286, y);
    y += 36;
    if (y > 460) break;
  }
}
