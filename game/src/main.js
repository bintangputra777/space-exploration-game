// PARALLAX: The Unwritten Sky — boot, input (mouse + keyboard), render loop.
// The map dominates; resources stay visible; discoveries stay readable;
// the main actions sit at the bottom.

import { NODES, nodeById } from './data.js';
import { clearSave, isVisible, loadGame, newGame, saveGame } from './state.js';
import { buyUpgrade, emergencyRecovery, investigate, neighbors, refuel, scan, travel } from './actions.js';
import { MAP_H, MAP_W, drawBanner, drawChart, drawLocal, localSitePos } from './render.js';
import { renderActions, renderCard, renderEnd, renderLog, renderMedals, renderResources, renderToasts, renderUpgrades } from './ui.js';
import { fx, isMuted, toggleMute } from './sound.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');
canvas.width = MAP_W;
canvas.height = MAP_H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot ? applyShot(newGame(), shot) : (loadGame() || newGame());
let bannerUntil = state.banner ? Date.now() + 5200 : 0;

function refresh() {
  renderResources(state);
  renderCard(state, handlers);
  renderActions(state, handlers);
  renderLog(state);
  renderUpgrades(state, handlers);
  renderMedals(state);
  renderEnd(state);
  renderToasts(state);
  document.getElementById('mute-btn').textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on';
}

function afterAction() {
  if (state.banner) bannerUntil = Date.now() + 5200;
  refresh();
}

const handlers = {
  travel() { if (travel(state, state.selected, fx)) afterAction(); else refresh(); },
  scan() { if (scan(state, fx)) afterAction(); else refresh(); },
  investigate() { if (investigate(state, state.selected, fx)) afterAction(); else refresh(); },
  refuel() { refuel(state, fx); refresh(); },
  recover() { emergencyRecovery(state, fx); refresh(); },
  buy(id) { buyUpgrade(state, id, fx); refresh(); },
  local() { state.view = 'local'; state.selected = nodeById(state.shipAt).sites[0]?.id; fx.click(); refresh(); },
  chart() { state.view = 'chart'; state.selected = state.shipAt; fx.click(); refresh(); },
  upgrades() { openPanel('panel-upgrades'); },
  log() { openPanel('panel-log'); },
  medals() { openPanel('panel-medals'); },
  help() { openPanel('panel-help'); },
  again() { clearSave(); state = newGame(); bannerUntil = 0; saveGame(state); refresh(); },
};

function openPanel(id) {
  for (const p of document.querySelectorAll('.panel')) p.hidden = p.id !== id;
  fx.click();
  refresh();
}
function closePanels() {
  for (const p of document.querySelectorAll('.panel')) p.hidden = true;
}
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closePanels));

function canvasPos(evt) {
  const r = canvas.getBoundingClientRect();
  return { x: ((evt.clientX - r.left) / r.width) * MAP_W, y: ((evt.clientY - r.top) / r.height) * MAP_H };
}

canvas.addEventListener('click', (evt) => {
  const p = canvasPos(evt);
  if (state.view === 'chart') {
    let best = null;
    let bestD = 42;
    for (const node of NODES) {
      if (!isVisible(state, node)) continue;
      const d = Math.hypot(node.x - p.x, node.y - p.y);
      if (d < bestD) { bestD = d; best = node; }
    }
    if (best) {
      state.selected = best.id;
      fx.click();
      if (best.id === state.shipAt) handlers.local();
      else refresh();
    }
  } else {
    const node = nodeById(state.shipAt);
    let best = null;
    let bestD = 46;
    node.sites.forEach((site, i) => {
      const sp = localSitePos(node, i, node.sites.length);
      const d = Math.hypot(sp.x - p.x, sp.y - p.y);
      if (d < bestD) { bestD = d; best = site; }
    });
    if (best) {
      state.selected = best.id;
      fx.click();
      if (best.kind === 'find' && !state.investigated[best.id]) handlers.investigate();
      else refresh();
    }
  }
});

canvas.addEventListener('dblclick', () => {
  if (state.view === 'chart' && state.selected !== state.shipAt) handlers.travel();
});

function cycleSelection(dir) {
  if (state.view === 'chart') {
    const ids = [state.shipAt, ...neighbors(state, state.shipAt)];
    const i = ids.indexOf(state.selected);
    state.selected = ids[(i + dir + ids.length) % ids.length];
  } else {
    const sites = nodeById(state.shipAt).sites;
    const i = sites.findIndex((s) => s.id === state.selected);
    state.selected = sites[(i + dir + sites.length) % sites.length].id;
  }
  fx.click();
  refresh();
}

window.addEventListener('keydown', (evt) => {
  if (evt.key === 'Escape') {
    if ([...document.querySelectorAll('.panel')].some((p) => !p.hidden)) closePanels();
    else if (state.view === 'local') handlers.chart();
    return;
  }
  if (evt.key === 'ArrowRight' || evt.key === 'ArrowDown') { cycleSelection(1); evt.preventDefault(); }
  else if (evt.key === 'ArrowLeft' || evt.key === 'ArrowUp') { cycleSelection(-1); evt.preventDefault(); }
  else if (evt.key === 'Enter') {
    if (state.view === 'chart') { state.selected === state.shipAt ? handlers.local() : handlers.travel(); }
    else handlers.investigate();
  } else if (evt.key.toLowerCase() === 's') handlers.scan();
  else if (evt.key.toLowerCase() === 'i') handlers.investigate();
  else if (evt.key.toLowerCase() === 'l') openPanel('panel-log');
  else if (evt.key.toLowerCase() === 'm') { toggleMute(); refresh(); }
});

document.getElementById('mute-btn').addEventListener('click', () => { toggleMute(); refresh(); });
document.getElementById('reset-btn').addEventListener('click', () => handlers.again());
document.getElementById('end-again').addEventListener('click', () => handlers.again());
document.getElementById('end-atlas').addEventListener('click', () => { state.view = 'chart'; refresh(); });

function frame(t) {
  if (state.view === 'chart') drawChart(ctx, state, t);
  else drawLocal(ctx, state, t);
  if (state.banner && Date.now() < bannerUntil) drawBanner(ctx, state);
  else if (state.banner && Date.now() >= bannerUntil && !shot) state.banner = null;
  if (shot) drawBanner(ctx, state);
  renderToasts(state);
  requestAnimationFrame(frame);
}

refresh();
requestAnimationFrame(frame);

// Test hook: lets automated play-tests drive the real game logic.
window.__parallax = { get state() { return state; }, handlers, refresh };
