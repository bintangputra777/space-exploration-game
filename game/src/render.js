// Canvas rendering for PARALLAX: the star chart (with parallax signal cones
// and triangulation fixes) and the local planet-site map.

import { EDGES, NODES, SYSTEMS, nodeById, signalFor } from './data.js';
import { evaluateFix } from './triangulation.js';
import { isVisible } from './state.js';

export const MAP_W = 1000;
export const MAP_H = 640;

const stars = [];
{
  let seed = 42;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 260; i++) stars.push({ x: rnd() * MAP_W, y: rnd() * MAP_H, r: rnd() * 1.4 + 0.3, a: 0.25 + rnd() * 0.75 });
}

function systemBounds(systemId) {
  const pts = NODES.filter((n) => n.system === systemId);
  const xs = pts.map((n) => n.x);
  const ys = pts.map((n) => n.y);
  return { x0: Math.min(...xs) - 45, y0: Math.min(...ys) - 58, x1: Math.max(...xs) + 45, y1: Math.max(...ys) + 58 };
}

function drawCone(ctx, b, t) {
  const from = nodeById(b.from);
  const target = nodeById(b.target);
  const len = Math.min(520, Math.hypot(target.x - from.x, target.y - from.y) + 70);
  const a0 = b.angle - b.halfAngle;
  const a1 = b.angle + b.halfAngle;
  const grad = ctx.createRadialGradient(from.x, from.y, 10, from.x, from.y, len);
  grad.addColorStop(0, 'rgba(94,225,255,0.30)');
  grad.addColorStop(1, 'rgba(94,225,255,0.02)');
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.arc(from.x, from.y, len, a0, a1);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(94,225,255,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(from.x + Math.cos(b.angle) * len, from.y + Math.sin(b.angle) * len);
  ctx.stroke();
  // sweeping pulse along the centerline
  const pulse = ((t / 900) % 1) * len;
  ctx.beginPath();
  ctx.arc(from.x + Math.cos(b.angle) * pulse, from.y + Math.sin(b.angle) * pulse, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(180,245,255,0.9)';
  ctx.fill();
}

function drawNode(ctx, state, node, t) {
  const visible = isVisible(state, node);
  const isShip = state.shipAt === node.id;
  const isSel = state.selected === node.id;
  const visited = state.visited[node.id];
  ctx.save();
  ctx.translate(node.x, node.y);
  if (!visible) {
    // Unrevealed hidden world: only a whisper of static where signals cross.
    const sigBearings = state.bearings.filter((b) => b.target === node.id);
    if (sigBearings.length >= 2) {
      const r = evaluateFix(state.bearings, node.id);
      if (r.fix) {
        ctx.strokeStyle = 'rgba(255,226,138,0.85)';
        ctx.lineWidth = 1.6;
        const s = 10 + Math.sin(t / 300) * 2;
        ctx.beginPath();
        ctx.moveTo(r.fix.x - node.x - s, r.fix.y - node.y);
        ctx.lineTo(r.fix.x - node.x + s, r.fix.y - node.y);
        ctx.moveTo(r.fix.x - node.x, r.fix.y - node.y - s);
        ctx.lineTo(r.fix.x - node.x, r.fix.y - node.y + s);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,226,138,0.9)';
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`fix ${r.confidence}%`, r.fix.x - node.x, r.fix.y - node.y - 16);
      }
    }
    ctx.restore();
    return;
  }
  const pulse = node.hidden && state.revealed[node.id] ? 1 + Math.sin(t / 350) * 0.12 : 1;
  const radius = (node.kind === 'survey' ? 7 : node.kind === 'relay' ? 13 : 11) * pulse;
  // glow
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 3.2);
  glow.addColorStop(0, node.hue + '55');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, radius * 3.2, 0, Math.PI * 2); ctx.fill();
  // body
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = visited ? node.hue : '#2a3550';
  ctx.fill();
  ctx.strokeStyle = node.hue;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (node.id === 'orpheus') {
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.9, radius * 0.55, -0.35, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,226,138,0.8)';
    ctx.stroke();
  }
  if (node.kind === 'relay') {
    ctx.beginPath(); ctx.arc(0, 0, radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#0a1020'; ctx.fill();
  }
  if (node.kind === 'hazard') {
    ctx.fillStyle = 'rgba(255,179,94,0.9)';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      ctx.beginPath(); ctx.arc(Math.cos(a) * radius * 1.5, Math.sin(a) * radius * 1.5, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (isSel) {
    ctx.beginPath(); ctx.arc(0, 0, radius + 8, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // label
  ctx.font = `${node.kind === 'survey' ? 10.5 : 12.5}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = visited ? '#eef3ff' : '#8fa3c8';
  ctx.fillText(node.name, 0, radius + 17);
  if (!visited && node.kind !== 'survey') {
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillStyle = '#6f82a8';
    ctx.fillText('uncharted', 0, radius + 30);
  }
  if (isShip) drawShip(ctx, t);
  ctx.restore();
}

function drawShip(ctx, t) {
  const bob = Math.sin(t / 420) * 2;
  ctx.save();
  ctx.translate(16, -20 + bob);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.moveTo(10, 0); ctx.lineTo(-7, 5); ctx.lineTo(-4, 0); ctx.lineTo(-7, -5);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#5ee1ff';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-7, 0); ctx.lineTo(-13 - Math.sin(t / 90) * 2, 0);
  ctx.strokeStyle = 'rgba(94,225,255,0.85)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

export function drawChart(ctx, state, t) {
  ctx.clearRect(0, 0, MAP_W, MAP_H);
  const bg = ctx.createLinearGradient(0, 0, 0, MAP_H);
  bg.addColorStop(0, '#060b1c');
  bg.addColorStop(1, '#03060f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (const s of stars) {
    ctx.globalAlpha = s.a * (0.75 + Math.sin(t / 700 + s.x) * 0.25);
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // system regions
  for (const sys of SYSTEMS) {
    const b = systemBounds(sys.id);
    ctx.strokeStyle = sys.tint + '33';
    ctx.fillStyle = sys.tint + '0d';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 26);
    ctx.fill(); ctx.stroke();
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillStyle = sys.tint;
    ctx.textAlign = 'left';
    ctx.fillText(sys.name.toUpperCase(), b.x0 + 14, b.y0 + 22);
  }
  // lanes
  for (const [a, b] of EDGES) {
    const na = nodeById(a);
    const nb = nodeById(b);
    if (!isVisible(state, na) || !isVisible(state, nb)) continue;
    const active = state.shipAt === a || state.shipAt === b;
    ctx.strokeStyle = active ? 'rgba(94,225,255,0.5)' : 'rgba(120,150,200,0.22)';
    ctx.lineWidth = active ? 1.6 : 1;
    ctx.setLineDash(active ? [] : [4, 5]);
    ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();
    ctx.setLineDash([]);
  }
  // signal cones (under nodes); revealed targets keep a fainter cone so the
  // crossing that found the world stays visible on the chart.
  for (const b of state.bearings) {
    ctx.save();
    if (state.revealed[b.target]) ctx.globalAlpha = 0.45;
    drawCone(ctx, b, t);
    ctx.restore();
  }
  // hint ring on the current vantage when a signal is scannable
  const sig = signalFor(state.shipAt);
  if (sig && !state.revealed[sig.target]) {
    const here = nodeById(state.shipAt);
    ctx.beginPath();
    ctx.arc(here.x, here.y, 24 + Math.sin(t / 300) * 3, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(94,225,255,0.65)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#9beaff';
    ctx.textAlign = 'center';
    ctx.fillText('signal here — SCAN', here.x, here.y - 34);
  }
  for (const node of NODES) drawNode(ctx, state, node, t);
}

export function localSitePos(node, index, total) {
  const cx = MAP_W / 2;
  const cy = MAP_H / 2 + 10;
  const angle = (index / Math.max(total, 1)) * Math.PI * 2 - Math.PI / 2;
  const rx = 300;
  const ry = 175;
  return { x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry, cx, cy };
}

export function drawLocal(ctx, state, t) {
  const node = nodeById(state.shipAt);
  ctx.clearRect(0, 0, MAP_W, MAP_H);
  const bg = ctx.createRadialGradient(MAP_W / 2, MAP_H / 2, 60, MAP_W / 2, MAP_H / 2, 560);
  bg.addColorStop(0, '#0a1428');
  bg.addColorStop(1, '#03060f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MAP_W, MAP_H);
  for (const s of stars) {
    ctx.globalAlpha = s.a * 0.5;
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const cx = MAP_W / 2;
  const cy = MAP_H / 2 + 10;
  // planet / station body
  const R = node.kind === 'relay' || node.kind === 'station' ? 62 : 92;
  const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.15, cx, cy, R);
  body.addColorStop(0, node.hue);
  body.addColorStop(0.7, '#1c2a4a');
  body.addColorStop(1, '#0a1020');
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = node.hue; ctx.lineWidth = 1.6; ctx.stroke();
  // surface detail: latitude bands and craters, clipped to the disc
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#ffffff';
  for (const off of [-0.45, -0.12, 0.22, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy + off * R, R, R * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#060b1c';
  for (const [dx, dy, r] of [[-0.35, -0.2, 0.13], [0.25, 0.3, 0.1], [0.05, -0.5, 0.07], [-0.15, 0.45, 0.08]]) {
    ctx.beginPath(); ctx.arc(cx + dx * R, cy + dy * R, r * R, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  if (node.id === 'orpheus') {
    ctx.beginPath();
    ctx.ellipse(cx, cy, R * 1.75, R * 0.5, -0.32, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,226,138,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, R * 1.45, R * 0.4, -0.32, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,226,138,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  }
  if (node.id === 'hollow-sun') {
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(232,180,255,0.5)'; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
  }
  // ship in orbit
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t / 2600);
  ctx.translate(R + 34, 0);
  ctx.rotate(Math.PI / 2);
  ctx.beginPath();
  ctx.moveTo(10, 0); ctx.lineTo(-7, 5); ctx.lineTo(-4, 0); ctx.lineTo(-7, -5);
  ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = '#5ee1ff'; ctx.stroke();
  ctx.restore();
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillStyle = '#eef3ff';
  ctx.textAlign = 'center';
  ctx.fillText(node.name, cx, 52);
  ctx.font = '12.5px system-ui, sans-serif';
  ctx.fillStyle = '#8fa3c8';
  ctx.fillText(node.tag, cx, 74);
  // sites
  node.sites.forEach((site, i) => {
    const p = localSitePos(node, i, node.sites.length);
    const done = state.investigated[site.id];
    const isSel = state.selected === site.id;
    ctx.strokeStyle = 'rgba(120,150,200,0.3)';
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#1d3a2a' : site.kind === 'service' ? '#2a2f1d' : '#14304a';
    ctx.fill();
    ctx.strokeStyle = done ? '#57d98a' : isSel ? '#ffffff' : '#5ee1ff';
    ctx.lineWidth = isSel ? 2.2 : 1.5;
    ctx.stroke();
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = done ? '#57d98a' : '#bfe9ff';
    ctx.fillText(done ? '✓' : site.kind === 'service' ? '⚙' : '✦', p.x, p.y + 4.5);
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = '#eef3ff';
    ctx.fillText(site.name, p.x, p.y + 32);
    ctx.font = '10.5px system-ui, sans-serif';
    ctx.fillStyle = '#8fa3c8';
    const reward = done ? 'charted' : site.kind === 'service' ? 'service' : [site.research ? `+${site.research} Research` : '', site.fuel ? `+${site.fuel} Fuel` : '', site.alloy ? `+${site.alloy} Alloy` : ''].filter(Boolean).join(' · ');
    ctx.fillText(reward, p.x, p.y + 47);
  });
}

export function drawBanner(ctx, state) {
  if (!state.banner) return;
  ctx.save();
  const w = 660;
  const x = (MAP_W - w) / 2;
  const y = 14;
  ctx.fillStyle = 'rgba(4,8,20,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 92, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,226,138,0.8)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffe28a';
  ctx.fillText(state.banner.title, MAP_W / 2, y + 42);
  ctx.font = '14.5px system-ui, sans-serif';
  ctx.fillStyle = '#eef3ff';
  ctx.fillText(state.banner.sub, MAP_W / 2, y + 70);
  ctx.restore();
}
