// Hotspot map for every scene: where each usable thing sits, where Wren
// stands to use it, and the short badge name the cursor answers with.

function spot(id, name, x, y, w, h, standX, badgeX, badgeY) {
  return { id, name, x, y, w, h, standX, badgeX, badgeY };
}

export function lampRoomHotspots() {
  return [
    spot('lamp', 'Lamp', 545, 95, 190, 230, 640, 640, 78),
    spot('socket', 'Crank socket', 688, 340, 110, 112, 700, 742, 330),
    spot('nest', 'Gull nest', 120, 310, 170, 100, 230, 205, 298),
    spot('flags', 'Signal flags', 1058, 105, 90, 170, 1050, 1105, 92),
    spot('doorKitchen', 'Stairs down', 1156, 292, 104, 228, 1180, 1208, 278),
  ];
}

export function kitchenHotspots() {
  return [
    spot('tam', 'Old Tam', 790, 330, 130, 190, 740, 855, 318),
    spot('fish', 'Supper fish', 480, 310, 120, 48, 540, 540, 298),
    spot('journal', 'Journal', 160, 298, 100, 42, 230, 210, 286),
    spot('ink', 'Ink pot', 270, 300, 36, 36, 300, 288, 288),
    spot('stove', 'Stove', 336, 252, 128, 218, 410, 400, 240),
    spot('mug', 'Broken mug', 305, 438, 95, 46, 345, 350, 426),
    spot('doorShore', 'Shore door', 20, 276, 100, 244, 90, 70, 262),
    spot('doorLamp', 'Stairs up', 1160, 276, 100, 244, 1180, 1210, 262),
  ];
}

export function shoreHotspots() {
  return [
    spot('boathouse', 'Boathouse door', 982, 322, 106, 198, 1030, 1035, 308),
    spot('vent', 'Roof vent', 892, 200, 66, 52, 920, 925, 188),
    spot('oilcan', 'Oil can', 1010, 430, 50, 70, 1040, 1035, 418),
    spot('lanternPost', 'Storm lantern', 618, 262, 48, 70, 600, 642, 250),
    spot('rowboat', 'Rowboat', 180, 392, 290, 100, 320, 325, 380),
    spot('rope', 'Rope coil', 205, 460, 95, 44, 255, 252, 448),
    spot('doorKitchen', 'Cottage', 10, 316, 84, 204, 80, 52, 302),
  ];
}

export function jettyHotspots() {
  return [
    spot('mailboat', 'Mail boat', 520, 250, 430, 190, 640, 730, 238),
  ];
}

export function hotspotsForScene(scene) {
  if (scene === 'lamp') return lampRoomHotspots();
  if (scene === 'kitchen') return kitchenHotspots();
  if (scene === 'shore') return shoreHotspots();
  return jettyHotspots();
}

export function visibleHotspots(state) {
  const all = hotspotsForScene(state.scene);
  if (state.coverStage && state.scene === 'lamp') {
    // Cover staging only: Tam stands in the lamp room and the gull nest sits
    // on the right-hand rail, clear of the dialogue card.
    const staged = all.map((h) => {
      if (h.id === 'nest') return spot('nest', 'Gull nest', 919, 310, 170, 100, 960, 1010, 270);
      if (h.id === 'socket') return spot('socket', 'Crank socket', 688, 340, 110, 112, 700, 742, 318);
      return h;
    });
    staged.push(spot('tam', 'Old Tam', 845, 320, 130, 190, 860, 905, 306));
    return staged;
  }
  return all.filter((h) => {
    if (h.id === 'oilcan') return state.boathouseOpen && !state.oilTaken;
    if (h.id === 'rope') return !state.ropeTaken;
    if (h.id === 'lanternPost') return !state.lanternTaken;
    if (h.id === 'fish') return !state.fishTaken;
    if (h.id === 'mug') return !state.mugHidden && !state.mugConfessed;
    return true;
  });
}

export function hotspotAt(state, mx, my) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) return h;
  }
  return null;
}

export function verbLabel(verb, hotspotName) {
  const v = verb === 'look' ? 'Look' : verb === 'talk' ? 'Talk' : 'Use';
  return v + ' · ' + hotspotName;
}
