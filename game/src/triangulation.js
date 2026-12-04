// Parallax triangulation: the signature mechanic of PARALLAX.
// A hidden world broadcasts a signal. From an observation point the ship's
// array measures a bearing (direction) toward it, drawn as a cone whose width
// is the measurement uncertainty. Two bearings from different vantage points
// intersect at a fix; when the fix lands close to the true source, the world
// is revealed on the atlas. The player makes the map instead of following it.

import { nodeById } from './data.js';

export function bearingBetween(from, to) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

// Deterministic small measurement error per (observer, target) pair, so a
// bearing is stable across re-scans but cones from two vantages still cross
// near — not exactly on — the source.
function bearingError(fromId, targetId, narrow) {
  let h = 0;
  const s = fromId + '>' + targetId;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
  const base = ((h % 13) - 6) * 0.012; // ±0.072 rad
  return narrow ? base * 0.35 : base;
}

export function measureBearing(fromId, targetId, narrow) {
  const from = nodeById(fromId);
  const to = nodeById(targetId);
  const angle = bearingBetween(from, to) + bearingError(fromId, targetId, narrow);
  return { from: fromId, target: targetId, angle, halfAngle: narrow ? 0.055 : 0.16 };
}

// Intersect two bearing centerlines. Returns {x, y, spread} where spread is
// the angle between the lines — a shallow crossing means a weak fix.
export function intersectBearings(b1, b2) {
  const p1 = nodeById(b1.from);
  const p2 = nodeById(b2.from);
  const d1 = { x: Math.cos(b1.angle), y: Math.sin(b1.angle) };
  const d2 = { x: Math.cos(b2.angle), y: Math.sin(b2.angle) };
  const denom = d1.x * d2.y - d1.y * d2.x;
  if (Math.abs(denom) < 1e-6) return null;
  const t = ((p2.x - p1.x) * d2.y - (p2.y - p1.y) * d2.x) / denom;
  if (t < 0) return null;
  const spread = Math.abs(Math.atan2(denom, d1.x * d2.x + d1.y * d2.y));
  return { x: p1.x + d1.x * t, y: p1.y + d1.y * t, spread };
}

// Evaluate all bearings recorded for a target. With 2+ bearings from distinct
// vantages, compute the best fix (the pair with the widest crossing angle).
// The world is revealed when the fix is within tolerance of the true source;
// tolerance scales with cone width so the Deep-Spectrum Array visibly helps.
export function evaluateFix(bearings, targetId) {
  const distinct = [];
  const seen = new Set();
  for (const b of bearings) {
    if (b.target !== targetId || seen.has(b.from)) continue;
    seen.add(b.from);
    distinct.push(b);
  }
  if (distinct.length < 2) return { bearings: distinct, fix: null, revealed: false, confidence: 0 };
  let best = null;
  for (let i = 0; i < distinct.length; i++) {
    for (let j = i + 1; j < distinct.length; j++) {
      const hit = intersectBearings(distinct[i], distinct[j]);
      if (hit && (!best || hit.spread > best.spread)) best = hit;
    }
  }
  if (!best) return { bearings: distinct, fix: null, revealed: false, confidence: 0 };
  const truth = nodeById(targetId);
  const dist = Math.hypot(best.x - truth.x, best.y - truth.y);
  const narrow = distinct.some((b) => b.halfAngle < 0.1);
  const tolerance = narrow ? 90 : 70;
  const confidence = Math.max(0, Math.min(100, Math.round(100 - (dist / tolerance) * 45 + (distinct.length - 2) * 8)));
  return { bearings: distinct, fix: best, revealed: dist <= tolerance, confidence, distance: dist };
}

export function jumpCost(aId, bId, hasIonDrive) {
  const a = nodeById(aId);
  const b = nodeById(bId);
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  let cost = d < 260 ? 2 : d < 420 ? 3 : 4;
  if (b.hazardFuel) cost += b.hazardFuel;
  if (hasIonDrive) cost = Math.max(1, cost - 1);
  return cost;
}
