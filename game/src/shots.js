// Deterministic screenshot scenes (?shot=begin|discover|rings|atlas).
// Each scene stages a real game state through the same state shape the game
// itself uses, so screenshots are honest renders of the shipped code.

import { measureBearing } from './triangulation.js';

export function applyShot(state, name) {
  if (name === 'begin') {
    state.shipAt = 'keplers-wake';
    state.selected = 'listener-ix';
    state.view = 'chart';
    state.fuel = 9;
    state.research = 10;
    state.visited = { 'relay-zero': true, 'keplers-wake': true };
    state.investigated = { 'listening-post': true };
    state.bearings = [measureBearing('keplers-wake', 'orpheus', false)];
    state.scans = 1;
    state.jumps = 1;
    state.log = [{ no: '001', title: 'The Impossible Signal', place: 'Relay Zero',
      text: 'Relay Zero\u2019s array hears a repeating pulse from empty space \u2014 a bearing with no star behind it. The dockmaster has logged it for eleven years. Nobody came to look. We will.' }];
  }
  if (name === 'discover') {
    state.shipAt = 'listener-ix';
    state.selected = 'orpheus';
    state.view = 'chart';
    state.fuel = 6;
    state.research = 32;
    state.alloy = 5;
    state.visited = { 'relay-zero': true, 'keplers-wake': true, 'listener-ix': true };
    state.investigated = { 'listening-post': true, 'ice-shelf': true, 'dish-array': true };
    state.bearings = [measureBearing('keplers-wake', 'orpheus', false), measureBearing('listener-ix', 'orpheus', false)];
    state.revealed = { orpheus: true };
    state.artifacts = 1;
    state.medals = { 'first-contact': true };
    state.scans = 2;
    state.jumps = 2;
    state.banner = { title: 'WORLD DISCOVERED', sub: 'Orpheus — triangulated from two bearings. The atlas grows.' };
    state.log = [
      { no: '001', title: 'The Impossible Signal', place: 'Relay Zero', text: 'A repeating pulse from empty space \u2014 a bearing with no star behind it.' },
      { no: '007', title: 'It Was Listening Back', place: 'Listener IX', text: 'Every dish points at the same empty patch of sky \u2014 the source of the impossible signal.' },
    ];
  }
  if (name === 'rings') {
    state.shipAt = 'orpheus';
    state.selected = 'ring-beacon';
    state.view = 'local';
    state.fuel = 9;
    state.research = 72;
    state.alloy = 7;
    state.visited = { 'relay-zero': true, 'keplers-wake': true, 'listener-ix': true, orpheus: true };
    state.investigated = { 'listening-post': true, 'ice-shelf': true, 'dish-array': true, 'ring-beacon': true };
    state.revealed = { orpheus: true };
    state.artifacts = 2;
    state.medals = { 'first-contact': true };
    state.scans = 2;
    state.jumps = 3;
    state.toasts = [{ text: 'Beacon Beneath the Rings: +40 Research · +5 Fuel · Major artifact recovered', kind: 'discover', at: Date.now() }];
    state.log = [
      { no: '001', title: 'The Impossible Signal', place: 'Relay Zero', text: 'A repeating pulse from empty space \u2014 a bearing with no star behind it.' },
      { no: '002', title: 'Beneath the Rings', place: 'Orpheus', text: 'The beacon is older than every chart we carry, and it pulses in the same rhythm as Relay Zero\u2019s impossible signal. Orpheus was not lost. It was struck from the atlas \u2014 deliberately.' },
    ];
  }
  if (name === 'atlas') {
    state.shipAt = 'terminus';
    state.selected = 'terminus';
    state.view = 'chart';
    state.fuel = 11;
    state.fuelCap = 18;
    state.research = 140;
    state.alloy = 9;
    state.visited = {
      'relay-zero': true, 'keplers-wake': true, 'listener-ix': true, orpheus: true,
      emberfall: true, 'broken-crown': true, ashlight: true, 'vesper-6': true,
      nacre: true, 'hollow-sun': true, archivist: true, terminus: true,
    };
    state.revealed = { orpheus: true, 'vesper-6': true, terminus: true };
    state.upgrades = { 'ion-drive': true, 'fuel-cells': true, 'deep-array': true, thermal: true, salvage: true, decoder: true };
    state.artifacts = 7;
    state.medals = { 'first-contact': true, cartographer: true, 'fuel-whisperer': true, 'relic-hunter': true, 'ghost-signal': true, 'beyond-map': true };
    state.bearings = [];
    state.scans = 7;
    state.jumps = 16;
    state.investigated = { 'the-gate': true, 'great-record': true, 'glass-garden': true, 'ring-beacon': true };
    state.ended = false;
    state.toasts = [{ text: '6 / 6 medals earned · 6 upgrades installed · Terminus Gate open', kind: 'medal', at: Date.now() }];
    state.banner = { title: 'ATLAS COMPLETE', sub: '12 / 12 destinations · 3 systems · the Terminus Gate opens' };
    state.log = [
      { no: '004', title: 'The Last Cartographer', place: 'The Archivist', text: 'She erased the atlas to save it \u2014 and left the signals so the right crew could draw it again.' },
      { no: '025', title: 'The Unwritten Sky, Written', place: 'Terminus', text: 'The gate reads our atlas \u2014 every world we found by angle and patience \u2014 and opens.' },
    ];
  }
  return state;
}
