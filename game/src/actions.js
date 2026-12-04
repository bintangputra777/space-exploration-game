// Player actions: travel, scan (triangulation), investigate sites, refuel,
// buy upgrades, and the anti-soft-lock emergency recovery.

import { EDGES, UPGRADES, nodeById, signalFor } from './data.js';
import { evaluateFix, jumpCost, measureBearing } from './triangulation.js';
import { addLog, checkMedals, isVisible, saveGame, toast } from './state.js';

export function neighbors(state, nodeId) {
  const out = [];
  for (const [a, b] of EDGES) {
    if (a === nodeId && isVisible(state, nodeById(b))) out.push(b);
    if (b === nodeId && isVisible(state, nodeById(a))) out.push(a);
  }
  return out;
}

export function travelCost(state, toId) {
  return jumpCost(state.shipAt, toId, !!state.upgrades['ion-drive']);
}

export function canTravel(state, toId) {
  if (state.ended) return { ok: false, why: 'The expedition is complete.' };
  if (!neighbors(state, state.shipAt).includes(toId)) return { ok: false, why: 'No charted lane to that destination.' };
  const dest = nodeById(toId);
  if (dest.needsDecoder && !state.upgrades['decoder']) {
    return { ok: false, why: 'The gate transmission is unreadable. Install the Meridian Decoder first.' };
  }
  const cost = travelCost(state, toId);
  if (state.fuel < cost) return { ok: false, why: `Not enough fuel: jump needs ${cost}, tank holds ${state.fuel}.` };
  return { ok: true, cost };
}

export function travel(state, toId, fx) {
  const check = canTravel(state, toId);
  if (!check.ok) { toast(state, check.why, 'warn'); return false; }
  state.fuel -= check.cost;
  state.shipAt = toId;
  state.selected = nodeById(toId).sites[0]?.id ?? toId;
  state.view = 'local';
  state.jumps += 1;
  const node = nodeById(toId);
  const firstVisit = !state.visited[toId];
  state.visited[toId] = true;
  if (state.systemClean[node.system] === undefined) state.systemClean[node.system] = true;
  fx?.travel();
  toast(state, `Arrived: ${node.name} (−${check.cost} fuel)`, 'info');
  if (node.volcanic && firstVisit && !state.upgrades['thermal']) {
    const penalty = Math.min(1, state.fuel);
    state.fuel -= penalty;
    toast(state, `Volcanic landing burned ${penalty} extra fuel. Thermal Plating would prevent this.`, 'warn');
  }
  checkMedals(state);
  saveGame(state);
  return true;
}

export function canScan(state) {
  const sig = signalFor(state.shipAt);
  if (!sig) return { ok: false, why: 'No mystery signal reaches this vantage. Try an observation point.' };
  if (state.revealed[sig.target]) return { ok: false, why: `${nodeById(sig.target).name} is already on the atlas.` };
  if (state.fuel < 1) return { ok: false, why: 'Scanning needs 1 fuel.' };
  return { ok: true, signal: sig };
}

export function scan(state, fx) {
  const check = canScan(state);
  if (!check.ok) { toast(state, check.why, 'warn'); return false; }
  const sig = check.signal;
  state.fuel -= 1;
  state.scans += 1;
  const narrow = !!state.upgrades['deep-array'];
  const already = state.bearings.some((b) => b.from === state.shipAt && b.target === sig.target);
  if (!already) state.bearings.push(measureBearing(state.shipAt, sig.target, narrow));
  fx?.scan();
  const result = evaluateFix(state.bearings, sig.target);
  const target = nodeById(sig.target);
  if (result.revealed) {
    state.revealed[sig.target] = true;
    state.banner = { title: 'WORLD DISCOVERED', sub: `${target.name} — triangulated at ${result.confidence}% confidence` };
    toast(state, `${target.name} revealed by parallax triangulation (${result.confidence}% fix).`, 'discover');
    fx?.discover();
  } else if (result.bearings.length >= 2 && result.fix) {
    toast(state, `Bearings cross near empty space (${result.confidence}% fix). Take a bearing from a third vantage or narrow the cones with a Deep-Spectrum Array.`, 'warn');
  } else {
    toast(state, `${sig.label}: bearing recorded from ${nodeById(state.shipAt).name}. Move to another observation point and scan again to triangulate.`, 'info');
  }
  checkMedals(state);
  saveGame(state);
  return true;
}

export function investigate(state, siteId, fx) {
  const node = nodeById(state.shipAt);
  const site = node.sites.find((s) => s.id === siteId);
  if (!site || site.kind !== 'find') return false;
  if (state.investigated[siteId]) { toast(state, `${site.name} is already charted in the log.`, 'info'); return false; }
  state.investigated[siteId] = true;
  const gains = [];
  if (site.fuel) { state.fuel = Math.min(state.fuelCap, state.fuel + site.fuel); gains.push(`+${site.fuel} Fuel`); }
  if (site.research) { state.research += site.research; gains.push(`+${site.research} Research`); }
  if (site.alloy) {
    const bonus = state.upgrades['salvage'] && /debris|wreck|slag|crown/i.test(site.name + site.id) ? 2 : 0;
    state.alloy += site.alloy + bonus;
    gains.push(`+${site.alloy + bonus} Alloy${bonus ? ' (drone +2)' : ''}`);
  }
  if (site.artifact) { state.artifacts += 1; gains.push('Major artifact recovered'); }
  if (site.log) addLog(state, site.log, node.name);
  toast(state, `${site.name}: ${gains.join(' · ') || 'charted'}`, 'discover');
  fx?.find();
  if (node.id === 'terminus' && siteId === 'the-gate') {
    state.ended = true;
    state.banner = { title: 'ATLAS COMPLETE', sub: 'The Terminus Gate opens. The unwritten sky is written.' };
    fx?.discover();
  }
  checkMedals(state);
  saveGame(state);
  return true;
}

export function refuel(state, fx) {
  const node = nodeById(state.shipAt);
  const isRelay = node.kind === 'relay';
  const isStation = node.kind === 'station';
  if (!isRelay && !isStation) { toast(state, 'Refuelling needs a relay or a station with stores (Relay Zero, Listener IX, Ashlight, Hollow Sun).', 'warn'); return false; }
  if (state.fuel >= state.fuelCap) { toast(state, 'Tank is already full.', 'info'); return false; }
  const price = isRelay ? 0 : 8;
  if (state.research < price) { toast(state, `Station refuel costs ${price} Research.`, 'warn'); return false; }
  state.research -= price;
  state.fuel = state.fuelCap;
  state.refuels += 1;
  toast(state, price ? `Station refuel to ${state.fuelCap} (−${price} Research).` : `Refuelled to ${state.fuelCap}.`, 'info');
  fx?.find();
  saveGame(state);
  return true;
}

export function buyUpgrade(state, upgradeId, fx) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up) return false;
  if (state.upgrades[upgradeId]) { toast(state, `${up.name} is already installed.`, 'info'); return false; }
  if (state.research < up.research || state.alloy < up.alloy) {
    toast(state, `${up.name} needs ${up.research} Research + ${up.alloy} Alloy.`, 'warn');
    return false;
  }
  state.research -= up.research;
  state.alloy -= up.alloy;
  state.upgrades[upgradeId] = true;
  if (upgradeId === 'fuel-cells') { state.fuelCap = 18; state.fuel += 6; }
  if (upgradeId === 'deep-array') {
    // Re-measure existing bearings with the narrower array.
    state.bearings = state.bearings.map((b) => measureBearing(b.from, b.target, true));
    for (const b of state.bearings) {
      const r = evaluateFix(state.bearings, b.target);
      if (r.revealed && !state.revealed[b.target]) {
        state.revealed[b.target] = true;
        toast(state, `Deep-Spectrum Array fixed ${nodeById(b.target).name} from stored bearings!`, 'discover');
      }
    }
  }
  toast(state, `Installed: ${up.name} — ${up.effect}`, 'discover');
  fx?.upgrade();
  checkMedals(state);
  saveGame(state);
  return true;
}

// Anti-soft-lock: when the ship cannot afford any jump and cannot scan,
// a recovery tug tows it to Relay Zero. Research penalty, and the current
// system loses Fuel Whisperer eligibility.
export function stranded(state) {
  if (state.shipAt === 'relay-zero') return false;
  const anyJump = neighbors(state, state.shipAt).some((id) => canTravel(state, id).ok);
  const canScanNow = canScan(state).ok;
  return !anyJump && !canScanNow;
}

export function emergencyRecovery(state, fx) {
  const here = nodeById(state.shipAt);
  const penalty = Math.min(15, state.research);
  state.research -= penalty;
  state.systemClean[here.system] = false;
  state.recoveries += 1;
  state.shipAt = 'relay-zero';
  state.selected = 'relay-zero';
  state.view = 'chart';
  state.fuel = Math.max(state.fuel, 4);
  toast(state, `Recovery tug towed the Wayfarer to Relay Zero. Penalty: −${penalty} Research; Fuel Whisperer lost for this system.`, 'warn');
  fx?.warn();
  saveGame(state);
  return true;
}
