// DOM panels for PARALLAX: resources (always visible), destination card,
// action bar, discovery log, upgrades, medals, and the atlas summary.

import { DESTINATIONS, MEDALS, UPGRADES, nodeById, signalFor } from './data.js';
import { canScan, canTravel, neighbors, stranded, travelCost } from './actions.js';
import { chartedCount, currentNode } from './state.js';
import { evaluateFix } from './triangulation.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function renderResources(state) {
  const fuelPct = Math.round((state.fuel / state.fuelCap) * 100);
  $('res-fuel').textContent = `${state.fuel} / ${state.fuelCap}`;
  $('res-fuel-bar').style.width = fuelPct + '%';
  $('res-fuel-bar').style.background = state.fuel <= 3 ? '#ff7a6e' : '#5ee1ff';
  $('res-research').textContent = state.research;
  $('res-alloy').textContent = state.alloy;
  $('res-atlas').textContent = `${chartedCount(state)} / ${DESTINATIONS.length} charted`;
  $('res-artifacts').textContent = state.artifacts;
  const here = currentNode(state);
  $('ship-pos').textContent = `The Wayfarer — ${here.name}`;
}

export function renderToasts(state) {
  const now = Date.now();
  state.toasts = state.toasts.filter((t) => now - t.at < 6500);
  $('toasts').innerHTML = state.toasts
    .map((t) => `<div class="toast ${t.kind}">${esc(t.text)}</div>`)
    .join('');
}

function signalStatus(state) {
  const sig = signalFor(state.shipAt);
  if (!sig || state.revealed[sig.target]) return '';
  const mine = state.bearings.filter((b) => b.target === sig.target);
  const vantages = [...new Set(mine.map((b) => b.from))];
  const r = evaluateFix(state.bearings, sig.target);
  const fixText = r.fix ? `Fix ${r.confidence}% — ${r.revealed ? 'revealed' : 'not yet on the atlas'}.` : 'One bearing alone cannot fix a world.';
  return `<div class="signal-box">
    <div class="signal-title">◉ ${esc(sig.label)} detected</div>
    <div>Bearings recorded: ${vantages.length} (${vantages.map((v) => esc(nodeById(v).name)).join(', ') || 'none'}). ${fixText}</div>
    <div class="hint">Scan here (1 fuel), then jump to another observation point and scan again. Two crossing cones reveal the hidden world.</div>
  </div>`;
}

export function renderCard(state, handlers) {
  const card = $('card');
  if (state.view === 'local') {
    const node = currentNode(state);
    const site = node.sites.find((s) => s.id === state.selected);
    if (site) {
      const done = state.investigated[site.id];
      const rewards = [site.research ? `+${site.research} Research` : '', site.fuel ? `+${site.fuel} Fuel` : '', site.alloy ? `+${site.alloy} Alloy` : '', site.artifact ? 'Major artifact' : ''].filter(Boolean).join(' · ');
      const siteText = site.desc || (done && site.log ? site.log.text : 'Something here is worth a closer look. Investigate it to add the next chapter to the discovery log.');
      card.innerHTML = `<h2>${esc(site.name)}</h2><div class="tag">${esc(node.name)}</div>
        <p>${esc(siteText)}</p>
        ${site.kind === 'find' ? `<div class="rewards">${done ? 'Already charted in the discovery log.' : esc(rewards)}</div>` : ''}
        ${site.log && done ? `<div class="log-quote">Log ${esc(site.log.no)} — ${esc(site.log.title)}</div>` : ''}`;
      return;
    }
    card.innerHTML = `<h2>${esc(node.name)}</h2><div class="tag">${esc(node.tag)}</div><p>${esc(node.desc)}</p>
      <div class="hint">Pick a site on the local map, then Investigate. Press Esc or “Star chart” to return to navigation.</div>${signalStatus(state)}`;
    return;
  }
  let node = nodeById(state.selected) || currentNode(state);
  if (node.hidden && !state.revealed[node.id]) node = currentNode(state);
  const here = state.shipAt === node.id;
  const lanes = neighbors(state, state.shipAt);
  let travelInfo = '';
  if (here) travelInfo = '<div class="rewards">The Wayfarer is here. Open the local map to investigate its sites.</div>';
  else if (lanes.includes(node.id)) {
    const c = canTravel(state, node.id);
    travelInfo = `<div class="rewards">Jump cost: ${travelCost(state, node.id)} fuel${node.hazardFuel ? ` (includes +${node.hazardFuel} hazard)` : ''}${state.upgrades['ion-drive'] ? ' · Ion Drive applied' : ''}. ${c.ok ? 'Ready.' : esc(c.why)}</div>`;
  } else travelInfo = '<div class="rewards">No direct lane from the Wayfarer. Chart a route through neighbouring systems.</div>';
  const sitesDone = node.sites.filter((s) => s.kind === 'find' && state.investigated[s.id]).length;
  const sitesTotal = node.sites.filter((s) => s.kind === 'find').length;
  card.innerHTML = `<h2>${esc(node.name)}${node.hidden ? ' <span class="hidden-badge">triangulated</span>' : ''}</h2>
    <div class="tag">${esc(node.tag)}</div><p>${esc(node.desc)}</p>${travelInfo}
    <div class="hint">Sites charted here: ${sitesDone} / ${sitesTotal}. ${state.visited[node.id] ? 'Visited.' : 'Not yet visited.'}</div>
    ${signalStatus(state)}`;
}

export function renderActions(state, handlers) {
  const bar = $('actions');
  const btn = (id, label, cls = '', disabled = false) =>
    `<button class="act ${cls}" data-act="${id}" ${disabled ? 'disabled' : ''}>${label}</button>`;
  let html = '';
  if (state.ended) {
    html = btn('again', '↺ New expedition', 'primary') + btn('chart', 'View final atlas');
  } else if (state.view === 'chart') {
    let sel = state.selected;
    const selNode = nodeById(sel);
    if (!selNode || (selNode.hidden && !state.revealed[sel])) sel = state.shipAt;
    const isHere = sel === state.shipAt;
    const c = isHere ? { ok: false } : canTravel(state, sel);
    html += isHere
      ? btn('local', '⌖ Open local map (Enter)', 'primary')
      : btn('travel', `➤ Jump to ${esc(nodeById(sel)?.name || '')} — ${travelCost(state, sel)} fuel (Enter)`, 'primary', !c.ok);
    const sc = canScan(state);
    html += btn('scan', '◎ Scan signal — 1 fuel (S)', '', !sc.ok);
    html += btn('local', '⌖ Local map');
  } else {
    const node = currentNode(state);
    const site = node.sites.find((s) => s.id === state.selected);
    if (site?.kind === 'find') html += btn('investigate', `✦ Investigate ${esc(site.name)} (I)`, 'primary', !!state.investigated[site.id]);
    if (site?.id === 'dock') html += btn('refuel', '⛽ Refuel to full (free)', 'primary');
    if (node.kind === 'station') html += btn('refuel', '⛽ Station refuel — 8 Research');
    if (site?.id === 'workshop') html += btn('upgrades', '⚙ Open upgrade workshop', 'primary');
    const sc = canScan(state);
    html += btn('scan', '◎ Scan signal — 1 fuel (S)', '', !sc.ok);
    html += btn('chart', '✦ Star chart (Esc)');
  }
  if (stranded(state) && !state.ended) html += btn('recover', '🆘 Emergency recovery (−15 Research)', 'danger');
  html += btn('log', '☰ Discovery log');
  html += btn('medals', '🏅 Medals & upgrades');
  html += btn('help', '? How to play');
  bar.innerHTML = html;
  bar.querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => handlers[el.dataset.act]?.());
  });
}

export function renderLog(state) {
  const el = $('log-list');
  if (!state.log.length) {
    el.innerHTML = '<div class="log-empty">No discoveries yet. Investigate sites to write the atlas — the log tells one connected story.</div>';
    return;
  }
  el.innerHTML = [...state.log].reverse().map((l) => `
    <article class="log-entry">
      <div class="log-head"><span class="log-no">LOG ${esc(l.no)}</span><span class="log-place">${esc(l.place)}</span></div>
      <h3>${esc(l.title)}</h3><p>${esc(l.text)}</p>
    </article>`).join('');
}

export function renderUpgrades(state, handlers) {
  const html = UPGRADES.map((u) => {
    const owned = state.upgrades[u.id];
    const afford = state.research >= u.research && state.alloy >= u.alloy;
    return `<div class="upgrade ${owned ? 'owned' : ''}">
      <div class="up-icon">${u.icon}</div>
      <div class="up-body"><strong>${esc(u.name)}</strong><span>${esc(u.effect)}</span>
      <span class="up-cost">${owned ? 'Installed' : `${u.research} Research · ${u.alloy} Alloy`}</span></div>
      ${owned ? '' : `<button class="act small" data-up="${u.id}" ${afford ? '' : 'disabled'}>Install</button>`}
    </div>`;
  }).join('');
  for (const id of ['upgrade-list', 'upgrade-list-2']) {
    const el = $(id);
    if (!el) continue;
    el.innerHTML = html;
    el.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', () => handlers.buy(b.dataset.up)));
  }
}

export function renderMedals(state) {
  $('medal-list').innerHTML = MEDALS.map((m) => `
    <div class="medal ${state.medals[m.id] ? 'earned' : ''}">
      <span class="medal-icon">${m.icon}</span>
      <div><strong>${esc(m.name)}</strong><span>${esc(m.desc)}</span></div>
      <span class="medal-state">${state.medals[m.id] ? 'earned' : 'locked'}</span>
    </div>`).join('');
}

export function renderEnd(state) {
  const el = $('end-panel');
  if (!state.ended) { el.hidden = true; return; }
  const mins = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  el.hidden = false;
  $('end-stats').innerHTML = `
    <div><strong>${chartedCount(state)} / ${DESTINATIONS.length}</strong><span>destinations charted</span></div>
    <div><strong>${state.log.length}</strong><span>log entries</span></div>
    <div><strong>${state.artifacts}</strong><span>artifacts</span></div>
    <div><strong>${state.jumps}</strong><span>jumps · ${state.scans} scans</span></div>
    <div><strong>${Object.keys(state.medals).length} / ${MEDALS.length}</strong><span>medals</span></div>
    <div><strong>${mins} min</strong><span>expedition time</span></div>`;
}
