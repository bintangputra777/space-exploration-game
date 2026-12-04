// PARALLAX: The Unwritten Sky — world data.
// Three systems, twelve charted destinations, six survey points, three hidden
// worlds that only appear when the player triangulates their signals.

export const SYSTEMS = [
  { id: 'helix', name: 'The Helix Reach', tint: '#5ee1ff', blurb: 'Survey lanes, relay traffic, and one signal that should not exist.' },
  { id: 'cinder', name: 'The Cinder Expanse', tint: '#ffb35e', blurb: 'Volcanic worlds and a broken ring of stone around a dead star.' },
  { id: 'meridian', name: 'The Silent Meridian', tint: '#c99aff', blurb: 'No traffic. No beacons. Something erased this sky on purpose.' },
];

// Node kinds: relay (refuel + upgrades), world (landable), station, hazard,
// survey (observation point), hidden (revealed by triangulation).
// x/y are map coordinates in a 1000x640 star-chart space.
export const NODES = [
  // ---- System I: The Helix Reach ----
  { id: 'relay-zero', system: 'helix', kind: 'relay', name: 'Relay Zero', x: 110, y: 480, hue: '#ffd76e',
    tag: 'Refuel · Upgrades', desc: 'The last lit relay on the chart. Fuel, parts, and a dockmaster who has heard the signal too.',
    sites: [
      { id: 'dock', name: 'Fuel Dock', kind: 'service', desc: 'Top up the Wayfarer. Refuelling is free at a relay.' },
      { id: 'workshop', name: 'Upgrade Workshop', kind: 'service', desc: 'Spend Research and Alloy on ship systems.' },
      { id: 'listening-post', name: 'Dockmaster\u2019s Listening Post', kind: 'find', research: 10, artifact: false,
        log: { no: '001', title: 'The Impossible Signal', text: 'Relay Zero\u2019s array hears a repeating pulse from empty space \u2014 a bearing with no star behind it. The dockmaster has logged it for eleven years. Nobody came to look. We will.' } },
    ] },
  { id: 'keplers-wake', system: 'helix', kind: 'world', name: 'Kepler\u2019s Wake', x: 230, y: 320, hue: '#9fd8ff',
    tag: 'Ice world · Observation point', desc: 'A frozen ocean world trailing a comet-bright wake of ice crystals. A fine place to take a bearing.',
    sites: [
      { id: 'ice-shelf', name: 'Ice Shelf Deposits', kind: 'find', fuel: 3, research: 8,
        log: { no: '005', title: 'Water Older Than the Chart', text: 'The ice here is older than Relay Zero\u2019s oldest star map. Someone surveyed this system long before us \u2014 and left it blank.' } },
      { id: 'wake-buoy', name: 'Wake Buoy K-3', kind: 'find', alloy: 2, research: 6,
        log: { no: '006', title: 'A Buoy With No Owner', text: 'The buoy still blinks in a survey code retired a century ago. Its last entry is a single word: UNWRITTEN.' } },
    ] },
  { id: 'listener-ix', system: 'helix', kind: 'station', name: 'Listener IX', x: 300, y: 500, hue: '#b7c9ff',
    tag: 'Derelict antenna · Observation point', desc: 'A nine-dish listening array, abandoned mid-sentence. Its dishes still track something.',
    sites: [
      { id: 'dish-array', name: 'The Nine Dishes', kind: 'find', research: 14, artifact: true,
        log: { no: '007', title: 'It Was Listening Back', text: 'Listener IX was not abandoned. Its crew log ends mid-word, and every dish points at the same empty patch of sky \u2014 the source of the impossible signal.' } },
      { id: 'crew-quarters', name: 'Crew Quarters', kind: 'find', alloy: 3,
        log: { no: '008', title: 'Nine Empty Chairs', text: 'Nine bunks, nine mugs, nine charts \u2014 each chart carefully blank where a world should be. They were erased by hand.' } },
    ] },
  { id: 'drift-buoy', system: 'helix', kind: 'survey', name: 'Drift Buoy K-3', x: 140, y: 170, hue: '#7fe7c4',
    tag: 'Survey point', desc: 'A drifting survey buoy. A third vantage for stubborn signals.',
    sites: [
      { id: 'buoy-cache', name: 'Buoy Cache', kind: 'find', fuel: 2,
        log: { no: '009', title: 'Spare Fuel, No Note', text: 'Someone left fuel here for whoever followed the signal. A courtesy \u2014 or a warning that we would need it.' } },
    ] },
  { id: 'orpheus', system: 'helix', kind: 'hidden', name: 'Orpheus', x: 330, y: 210, hue: '#ffe28a', hidden: true,
    tag: 'Hidden ringed planet', desc: 'A ringed giant with an artificial beacon under its rings. It was never missing. It was hidden.',
    sites: [
      { id: 'ring-beacon', name: 'Beacon Beneath the Rings', kind: 'find', research: 40, fuel: 5, artifact: true,
        log: { no: '002', title: 'Beneath the Rings', text: 'The beacon is older than every chart we carry, and it pulses in the same rhythm as Relay Zero\u2019s impossible signal. Orpheus was not lost. It was struck from the atlas \u2014 deliberately.' } },
      { id: 'ring-ice', name: 'Ring Ice Harvest', kind: 'find', fuel: 4, alloy: 2,
        log: { no: '010', title: 'Clean Ice, Old Scars', text: 'Mining cuts in the ring ice, centuries old, then abandoned mid-shift. Whoever hid Orpheus left in a hurry.' } },
    ] },

  // ---- System II: The Cinder Expanse ----
  { id: 'emberfall', system: 'cinder', kind: 'world', name: 'Emberfall', x: 430, y: 340, hue: '#ff9d6e',
    tag: 'Volcanic world · Observation point', desc: 'Minerals glitter under volcanic fields. Landing burns fuel without thermal plating.',
    volcanic: true,
    sites: [
      { id: 'slag-fields', name: 'Slag Fields', kind: 'find', alloy: 5, research: 10,
        log: { no: '011', title: 'Glass Rain', text: 'Emberfall\u2019s volcanoes rain black glass. Under it: refined alloy ingots, stacked neatly, stamped with a cartographer\u2019s seal.' } },
      { id: 'ash-observatory', name: 'Ash Observatory', kind: 'find', research: 16, artifact: true,
        log: { no: '012', title: 'The Observatory That Faced Away', text: 'Every telescope here points away from the same patch of sky \u2014 as if the astronomers were ordered not to look. The signal comes from exactly there.' } },
    ] },
  { id: 'broken-crown', system: 'cinder', kind: 'hazard', name: 'The Broken Crown', x: 520, y: 180, hue: '#ffb35e',
    tag: 'Asteroid field · Rare alloy', desc: 'A shattered ring world. Crossing costs extra fuel; the debris hides rare alloy.',
    hazardFuel: 2,
    sites: [
      { id: 'crown-debris', name: 'Crown Debris Field', kind: 'find', alloy: 6, research: 8,
        log: { no: '013', title: 'A World, Broken on Purpose', text: 'The Crown was not shattered by impact. The fracture lines are machined. Someone broke a world to make a wall.' } },
      { id: 'pilgrim-wreck', name: 'Pilgrim Wreck', kind: 'find', alloy: 3, research: 12,
        log: { no: '014', title: 'The Pilgrims Knew', text: 'The wreck\u2019s pilgrims were fleeing toward the hidden signal, not away from it. Their charts show a garden world the atlas denies.' } },
    ] },
  { id: 'ashlight', system: 'cinder', kind: 'station', name: 'Ashlight Station', x: 600, y: 430, hue: '#ffd0a0',
    tag: 'Derelict station · Observation point', desc: 'A station that still broadcasts a distress call \u2014 recorded two hundred years ago.',
    sites: [
      { id: 'distress-loop', name: 'The Distress Loop', kind: 'find', research: 18, artifact: true,
        log: { no: '015', title: 'Two Hundred Years of Mayday', text: 'The distress call is a recording, set to loop by the last crew before they left \u2014 a lighthouse for anyone hunting the hidden worlds. The signal triangulates from here.' } },
      { id: 'station-stores', name: 'Station Stores', kind: 'find', fuel: 4, alloy: 2,
        log: { no: '016', title: 'Stores for the Next Crew', text: 'Fuel and parts, sealed and labelled: FOR WHOEVER READS THE SKY CORRECTLY.' } },
    ] },
  { id: 'slag-reef', system: 'cinder', kind: 'survey', name: 'Slag Reef', x: 460, y: 540, hue: '#7fe7c4',
    tag: 'Survey point', desc: 'A quiet reef of fused slag. A clean vantage over the Expanse.',
    sites: [
      { id: 'reef-cache', name: 'Reef Cache', kind: 'find', alloy: 3,
        log: { no: '017', title: 'A Cartographer\u2019s Cache', text: 'Survey stakes, spare alloy, and a note in a dead language our translator renders as: TRUST THE ANGLES.' } },
    ] },
  { id: 'vesper-6', system: 'cinder', kind: 'hidden', name: 'Vesper-6', x: 640, y: 260, hue: '#a8ffd8', hidden: true,
    tag: 'Hidden planet · Crystalline life', desc: 'A garden of glass: crystalline organisms that sing when the signal passes.',
    sites: [
      { id: 'glass-garden', name: 'A Garden of Glass', kind: 'find', research: 60, artifact: true,
        log: { no: '003', title: 'A Garden of Glass', text: 'The crystal organisms resonate with the hidden signal \u2014 they are receivers, grown or built to listen. Vesper-6 was hidden because it hears everything.' } },
      { id: 'crystal-shore', name: 'Crystal Shore', kind: 'find', alloy: 4, research: 15,
        log: { no: '018', title: 'Shore of Singing Stone', text: 'The shore crystals repeat the signal back, delayed by exactly one heartbeat. A relay made of living stone.' } },
    ] },

  // ---- System III: The Silent Meridian ----
  { id: 'nacre', system: 'meridian', kind: 'world', name: 'Nacre', x: 730, y: 300, hue: '#9fd0ff',
    tag: 'Ocean world · Observation point', desc: 'An ocean world with geometric structures standing in the shallows.',
    sites: [
      { id: 'shallows', name: 'Geometric Shallows', kind: 'find', research: 25, artifact: true,
        log: { no: '019', title: 'Geometry in the Shallows', text: 'The structures are survey markers \u2014 enormous, precise, and pointing along the Meridian. They are not ruins. They are punctuation.' } },
      { id: 'tide-vault', name: 'Tide Vault', kind: 'find', alloy: 4, fuel: 3,
        log: { no: '020', title: 'The Tide Vault', text: 'At low tide the vault opens: fuel cells and alloy, stored by the same careful hand that erased the charts.' } },
    ] },
  { id: 'hollow-sun', system: 'meridian', kind: 'station', name: 'Hollow Sun', x: 800, y: 470, hue: '#e8b4ff',
    tag: 'Artificial star · Observation point', desc: 'A star with a shell around it. The shell is a machine. The machine is waiting.',
    sites: [
      { id: 'shell-gantry', name: 'Shell Gantry', kind: 'find', research: 30, artifact: true,
        log: { no: '021', title: 'The Star That Was Built', text: 'Hollow Sun is an artificial star \u2014 a lighthouse built to be seen from one direction only: from the gate it guards. Its beam is the final signal.' } },
      { id: 'gantry-stores', name: 'Gantry Stores', kind: 'find', fuel: 5, alloy: 3,
        log: { no: '022', title: 'Stores of the Lighthouse Keepers', text: 'The keepers left supplies for the crew that would one day read the sky correctly. That crew, apparently, is us.' } },
    ] },
  { id: 'echo-shoal', system: 'meridian', kind: 'survey', name: 'Echo Shoal', x: 760, y: 150, hue: '#7fe7c4',
    tag: 'Survey point', desc: 'A shoal of dark matter that echoes every signal twice.',
    sites: [
      { id: 'shoal-echo', name: 'The Double Echo', kind: 'find', research: 12,
        log: { no: '023', title: 'Every Signal Twice', text: 'The shoal repeats each signal once, delayed. Two echoes, two bearings \u2014 the Meridian itself teaches triangulation.' } },
    ] },
  { id: 'archivist', system: 'meridian', kind: 'world', name: 'The Archivist', x: 880, y: 220, hue: '#ffd76e',
    tag: 'Ancient record', desc: 'A vault-world holding the record of why the worlds were hidden.',
    sites: [
      { id: 'great-record', name: 'The Great Record', kind: 'find', research: 100, artifact: true,
        log: { no: '004', title: 'The Last Cartographer', text: 'The record names her: the Last Cartographer, who hid the listening worlds from a fleet that hunted by star chart. She erased the atlas to save it \u2014 and left the signals so the right crew could draw it again.' } },
      { id: 'vault-annex', name: 'Vault Annex', kind: 'find', alloy: 5, research: 20,
        log: { no: '024', title: 'Tools of the Erasure', text: 'Chart-scrapers, seal stamps, and a decoder key \u2014 the Meridian Decoder\u2019s missing half was always here, waiting to be earned.' } },
    ] },
  { id: 'terminus', system: 'meridian', kind: 'hidden', name: 'Terminus', x: 920, y: 400, hue: '#ffffff', hidden: true, needsDecoder: true,
    tag: 'Hidden final gate', desc: 'The gate the Cartographer hid last. It opens for a complete atlas \u2014 and a decoded signal.',
    sites: [
      { id: 'the-gate', name: 'The Terminus Gate', kind: 'find', research: 50, artifact: true,
        log: { no: '025', title: 'The Unwritten Sky, Written', text: 'The gate reads our atlas \u2014 every world we found by angle and patience \u2014 and opens. Beyond it: the listening worlds, safe, and a sky that is finally ours to write.' } },
    ] },
];

export const EDGES = [
  // Helix Reach
  ['relay-zero', 'keplers-wake'], ['relay-zero', 'drift-buoy'], ['keplers-wake', 'listener-ix'],
  ['keplers-wake', 'drift-buoy'], ['listener-ix', 'orpheus'], ['keplers-wake', 'orpheus'],
  ['drift-buoy', 'orpheus'], ['listener-ix', 'emberfall'],
  // Cinder Expanse
  ['emberfall', 'broken-crown'], ['emberfall', 'slag-reef'], ['broken-crown', 'ashlight'],
  ['slag-reef', 'ashlight'], ['emberfall', 'ashlight'], ['ashlight', 'vesper-6'],
  ['broken-crown', 'vesper-6'], ['slag-reef', 'vesper-6'], ['ashlight', 'nacre'],
  // Silent Meridian
  ['nacre', 'hollow-sun'], ['nacre', 'echo-shoal'], ['echo-shoal', 'archivist'],
  ['hollow-sun', 'archivist'], ['nacre', 'archivist'], ['hollow-sun', 'terminus'],
  ['archivist', 'terminus'], ['echo-shoal', 'terminus'],
];

// Hidden worlds and the observation points whose bearings can reveal them.
export const SIGNALS = [
  { target: 'orpheus', from: ['keplers-wake', 'listener-ix', 'drift-buoy'], label: 'Impossible Signal' },
  { target: 'vesper-6', from: ['emberfall', 'ashlight', 'slag-reef'], label: 'Garden Signal' },
  { target: 'terminus', from: ['nacre', 'hollow-sun', 'echo-shoal'], label: 'Gate Signal' },
];

export const UPGRADES = [
  { id: 'ion-drive', name: 'Ion Drive Mk. II', research: 40, alloy: 3, effect: 'Every jump costs 1 less fuel (minimum 1).', icon: '◈' },
  { id: 'fuel-cells', name: 'Extended Fuel Cells', research: 30, alloy: 4, effect: 'Fuel capacity 12 → 18.', icon: '⬢' },
  { id: 'deep-array', name: 'Deep-Spectrum Array', research: 60, alloy: 5, effect: 'Scan cones narrow sharply; bearings fix faster.', icon: '◎' },
  { id: 'thermal', name: 'Thermal Plating', research: 45, alloy: 4, effect: 'Removes the volcanic landing penalty at Emberfall.', icon: '⬣' },
  { id: 'salvage', name: 'Salvage Drone', research: 35, alloy: 3, effect: '+2 Alloy from every debris and wreck site.', icon: '✦' },
  { id: 'decoder', name: 'Meridian Decoder', research: 100, alloy: 8, effect: 'Decodes the Terminus gate transmission. Required to enter Terminus.', icon: '⬟' },
];

export const MEDALS = [
  { id: 'first-contact', name: 'First Contact', desc: 'Reveal your first hidden world.', icon: '✧' },
  { id: 'cartographer', name: 'Cartographer', desc: 'Chart all 12 destinations.', icon: '✦' },
  { id: 'fuel-whisperer', name: 'Fuel Whisperer', desc: 'Complete a system with no emergency recovery.', icon: '◍' },
  { id: 'relic-hunter', name: 'Relic Hunter', desc: 'Recover 5 major artifacts.', icon: '⬢' },
  { id: 'ghost-signal', name: 'Ghost Signal', desc: 'Reveal every hidden world.', icon: '◎' },
  { id: 'beyond-map', name: 'Beyond the Map', desc: 'Reach Terminus and open the gate.', icon: '⬟' },
];

export const DESTINATIONS = NODES.filter((n) => ['relay', 'world', 'station', 'hazard', 'hidden'].includes(n.kind));
export const nodeById = (id) => NODES.find((n) => n.id === id);
export const signalFor = (nodeId) => SIGNALS.find((s) => s.from.includes(nodeId));
export const signalTarget = (targetId) => SIGNALS.find((s) => s.target === targetId);
