// Game state for PARALLAX: resources, atlas progress, bearings, medals,
// discovery log, and localStorage persistence.

import { DESTINATIONS, MEDALS, NODES, nodeById } from './data.js';

const SAVE_KEY = 'parallax-unwritten-sky-v1';

export function newGame() {
  return {
    shipAt: 'relay-zero',
    view: 'chart', // 'chart' (star map) or 'local' (planet-site map)
    selected: 'keplers-wake',
    fuel: 12,
    fuelCap: 12,
    research: 0,
    alloy: 0,
    visited: { 'relay-zero': true },
    investigated: {}, // siteId -> true
    bearings: [], // {from, target, angle, halfAngle}
    revealed: {}, // hidden nodeId -> true
    upgrades: {}, // upgradeId -> true
    artifacts: 0,
    recoveries: 0,
    refuels: 0,
    systemClean: {}, // systemId -> true while no recovery happened there
    medals: {}, // medalId -> true
    log: [], // {no, title, text, place}
    toasts: [],
    banner: null, // {title, sub} big discovery banner
    ended: false,
    jumps: 0,
    scans: 0,
    startedAt: Date.now(),
  };
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !s.shipAt) return null;
    return Object.assign(newGame(), s, { toasts: [], banner: null });
  } catch {
    return null;
  }
}

export function saveGame(state) {
  try {
    const { toasts, banner, ...persist } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify(persist));
  } catch { /* storage unavailable: play session-only */ }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}

export function isVisible(state, node) {
  return !node.hidden || !!state.revealed[node.id];
}

export function chartedCount(state) {
  return DESTINATIONS.filter((n) => state.visited[n.id]).length;
}

export function systemComplete(state, systemId) {
  return DESTINATIONS.filter((n) => n.system === systemId).every((n) => state.visited[n.id]);
}

export function toast(state, text, kind = 'info') {
  state.toasts.push({ text, kind, at: Date.now() });
  if (state.toasts.length > 4) state.toasts.shift();
}

export function addLog(state, entry, place) {
  if (state.log.some((l) => l.no === entry.no)) return false;
  state.log.push({ no: entry.no, title: entry.title, text: entry.text, place });
  state.log.sort((a, b) => a.no.localeCompare(b.no));
  return true;
}

export function checkMedals(state) {
  const earned = [];
  const grant = (id) => {
    if (!state.medals[id]) { state.medals[id] = true; earned.push(MEDALS.find((m) => m.id === id)); }
  };
  const hiddenRevealed = NODES.filter((n) => n.hidden && state.revealed[n.id]).length;
  if (hiddenRevealed >= 1) grant('first-contact');
  if (hiddenRevealed >= 3) grant('ghost-signal');
  if (chartedCount(state) >= DESTINATIONS.length) grant('cartographer');
  if (state.artifacts >= 5) grant('relic-hunter');
  for (const sys of ['helix', 'cinder', 'meridian']) {
    if (systemComplete(state, sys) && state.systemClean[sys] !== false) grant('fuel-whisperer');
  }
  if (state.ended) grant('beyond-map');
  for (const m of earned) toast(state, `Medal unlocked: ${m.name}`, 'medal');
  return earned;
}

export function currentNode(state) {
  return nodeById(state.shipAt);
}
