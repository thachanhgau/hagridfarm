// Canonical spatial layout, reserved zones, obstacle lookup, and update-overlap audit for Khu Vườn Hagrid.
// Every fixed landmark, update-added sanctuary/station, built plot/pen, placed bought decoration, earned default,
// keepsake statue, and dynamic world entity resolves its ground rect through this single module so decorating and
// future game updates never place one object on top of another.
import {isDefaultDecorHidden,decorationPlacements,defaultDecorFootprint,defaultDecorSpot,pondHome,pondFootprint,pondBedRects,pondBedCount,POND_NOOK,POND_FACING} from './default-decor.mjs?v=27.1.26';
import {SHORE_THICKETS} from './pond-woodland.mjs?v=27.1.26';
import {decorFootprint,sceneryGroundRect} from './garden-object-metrics.mjs?v=27.1.26';
import {GARDEN_STAGES,GREENHOUSE_BAY,PUMPKIN_YARD,inEdgeStrip,inPondLand,inPumpkinYard,stageContains,keepsakeAnchorRow} from './garden-growth.mjs?v=27.1.26';
import {decorFacingFor,decorFootprintRect,decorLabelFor,decorSpot,rectsOverlap,snapDecorSpot} from './decor-runtime.mjs?v=27.1.26';
import {gardenPaths} from './garden-landscape.mjs?v=27.1.26';
import {activeMap,L_POND_PATHS} from './garden-maps.mjs?v=27.1.26';
import {plotPhysicalBounds,GRID_STEP} from './garden-grid.mjs?v=27.1.26';
import {WIZARD_LAYOUT} from './wizard-scenery.mjs?v=27.1.26';
import {fixedGround} from './fixed-grounds.mjs?v=27.1.26';
import {keepsakeObstacles,rectIntersects} from './decor-placement-geometry.mjs?v=27.1.26';

export const FENCE_CLEARANCE = 0.9;
export const SMALL_FENCE_CLEARANCE = 0.4;
export const PATH_CLEARANCE = 0.5;
export const walksThrough = id => /(?:^|_)(?:gate|arch)(?:_|$)|_veil$/.test(String(id));
export const POND_PATHS = Object.freeze([[[7.5, -0.5], [7.5, -5.5]], [[20.5, -0.5], [20.5, -3.5]]]);

// Layer 1 immutable landmarks & update-reserved zones. Any future update that adds a landmark, seasonal prop,
// or sanctuary gateway MUST register its ground footprint here so placement, server validation and spatial-integrity
// tests all protect it automatically.
export const HEARTH_GROUND = Object.freeze(decorFootprintRect(16, 1.3, [2, 2]));
export const FEAST_GROUND = Object.freeze(decorFootprintRect(12, 0.4, [2, 2]));
export const SNOWMAN_GROUND = Object.freeze({c0: 18.5, c1: 19.5, r0: 0.5, r1: 1.5});
export const PUMPKIN_YARD_GROUND = Object.freeze({c0: PUMPKIN_YARD.col, c1: PUMPKIN_YARD.right, r0: PUMPKIN_YARD.rowTop, r1: PUMPKIN_YARD.rowBottom});
export const PUMPKIN_ARCH_GROUND = Object.freeze({c0: -5.5, c1: -4.5, r0: 6.0, r1: 8.5});

export const RESERVED_ZONES = Object.freeze([
  Object.freeze({id: 'zone:hearth', layer: 1, kind: 'seasonal', label: 'Lò sưởi Giáng sinh', reason: 'Chỗ này là lò sưởi Giáng sinh.', rect: HEARTH_GROUND}),
  Object.freeze({id: 'zone:feast', layer: 1, kind: 'seasonal', label: 'Bàn tiệc Đêm Noel', reason: 'Chỗ này là bàn tiệc Đêm Noel.', rect: FEAST_GROUND}),
  Object.freeze({id: 'zone:snowman', layer: 1, kind: 'seasonal', label: 'Người Tuyết Giáng sinh', reason: 'Chỗ này là Người Tuyết Giáng sinh.', rect: SNOWMAN_GROUND}),
  Object.freeze({id: 'zone:pumpkin-yard', layer: 1, kind: 'sanctuary', label: 'Vườn Bí Rợ', reason: 'Chỗ này là Vườn Bí Rợ.', rect: PUMPKIN_YARD_GROUND}),
  Object.freeze({id: 'zone:pumpkin-arch', layer: 1, kind: 'landmark', label: 'Cổng Vườn Bí Rợ', reason: 'Chỗ này vướng cảnh vật (Cổng Vườn Bí Rợ).', rect: PUMPKIN_ARCH_GROUND}),
]);

const onMapZones = new Map();
/** The reserved zones of the garden on screen: «Chữ L» stands its Noel props elsewhere and keeps one field free. */
export function reservedZones(map = globalThis.FARM_SCENE) {
  const M = activeMap(map);
  if (!M.future) return RESERVED_ZONES;
  if (!onMapZones.has(M)) {
    const [sc, sr] = M.snowman, at = {
      'zone:hearth': decorFootprintRect(...M.hearth, [2, 2]), 'zone:feast': decorFootprintRect(...M.feast, [2, 2]),
      'zone:snowman': {c0: sc - 0.5, c1: sc + 0.5, r0: sr - 0.5, r1: sr + 0.5},
    };
    onMapZones.set(M, Object.freeze([...RESERVED_ZONES.map(z => (at[z.id] ? Object.freeze({...z, rect: Object.freeze(at[z.id])}) : z)),
      Object.freeze({id: 'zone:future', layer: 1, kind: 'landmark', label: 'Đất để dành', reason: 'Chỗ này để dành cho công trình sau.', rect: M.future})]));
  }
  return onMapZones.get(M);
}
export const zoneRect = (id, map) => reservedZones(map).find(z => z.id === id)?.rect ?? null;

const [[BAY_C0], [, BAY_R0], [BAY_C1]] = GREENHOUSE_BAY;
export const bayOpen = decorations => Boolean(decorations?.storedBuildings?.includes?.('greenhouse'));
export const inBay = (c, r) => c >= BAY_C0 && c <= BAY_C1 && r >= BAY_R0 && r <= -0.5;
export const openLand = (stage, c, r, decorations) => stageContains(stage, c, r) || (bayOpen(decorations) && inBay(c, r));
const grow = (r, n) => ({c0: r.c0 - n, c1: r.c1 + n, r0: r.r0 - n, r1: r.r1 + n});

export function segmentRectDistance([a, b], [c, d], r) {
  let best = Infinity;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, x = a + (c - a) * t, y = b + (d - b) * t;
    best = Math.min(best, Math.hypot(Math.max(r.c0 - x, 0, x - r.c1), Math.max(r.r0 - y, 0, y - r.r1)));
  }
  return best;
}

export function groundRect(kind, g, map) {
  if (kind === 'plot') {
    const b = plotPhysicalBounds(g, map);
    return {c0: b.col, c1: b.col + b.width, r0: b.row, r1: b.row + b.height};
  }
  return {c0: g.col, c1: g.col + g.width, r0: g.row, r1: g.row + g.height};
}

const WIZARD_LABELS = Object.freeze({
  gardener: {sceneryId: 'gardener_friend', label: 'Bác Hagrid'},
  fang: {sceneryId: 'fang', label: 'Fang'},
  owl: {sceneryId: 'owl_post', label: 'Bưu cục Cú'},
  greenhouse: {sceneryId: 'herbology_greenhouse', label: 'Nhà kính Thảo dược'},
});

const placedItemId = raw => (typeof raw === 'object' && raw !== null ? (raw.itemId ?? raw.id) : raw);

/** Collect every active obstacle rect on the garden grid, tagged with layer, id, label and Vietnamese reason. */
export function collectSpatialObstacles({map, stage, state, decorations, skipId = null, assetOf = null, dynamicObstacles = null}) {
  const out = [];
  const queued = new Set((state?.construction ?? []).map(j => j.id));
  const built = new Set((state?.built ?? []).map(b => (typeof b === 'object' && b ? b.id : b)));
  const stored = new Set(decorations?.storedBuildings ?? []);

  // Layer 1: pond sanctuary obstacles when pond is dug.
  if (stage?.pond) {
    const builtList = [...built];
    const size = pondFootprint(builtList);
    if (size) {
      out.push({id: 'pond:lake', layer: 1, kind: 'pond', label: 'Hồ Bờ Bắc', reason: 'Chỗ này là hồ.', rect: grow(decorFootprintRect(...pondHome(null, builtList), size, POND_FACING), 1)});
    }
    // The contest garden draws no «Ruộng nước» (owner 01/12/2026), so that land is free; server: pondBeds:false.
    const contestGarden = globalThis.document?.documentElement?.classList?.contains('contest-garden');
    if (!contestGarden) pondBedRects(null, builtList, pondBedCount(builtList)).forEach((rect, i) => {
      out.push({id: `pond:bed:${i}`, layer: 1, kind: 'pond-bed', label: 'Ruộng nước', reason: 'Chỗ này là ruộng nước.', rect});
    });
    out.push({id: 'pond:nook', layer: 1, kind: 'landmark', label: 'Góc nghỉ Bờ hồ', reason: 'Chỗ này vướng cảnh vật (Góc nghỉ Bờ hồ).', rect: POND_NOOK.ground});
    SHORE_THICKETS.forEach(([c, r], i) => {
      out.push({id: `pond:thicket:${i}`, layer: 1, kind: 'landmark', label: 'Bụi cây Bờ hồ', reason: 'Chỗ này vướng cảnh vật.', rect: fixedGround('pond-thicket', c, r)});
    });
  }

  // Layer 2: built or queued plots & pens (excluding stored buildings).
  (map?.plots ?? []).forEach((plot, i) => {
    const id = 'plot_' + (i + 1);
    if (stored.has(id) || !(i < (state?.plots?.length ?? 3) || queued.has(id))) return;
    out.push({id, layer: 2, kind: 'plot', label: `Thửa ${i + 1}`, reason: `Chỗ này là nền thửa đất (Thửa ${i + 1}).`, rect: groundRect('plot', plot, map)});
  });
  (map?.pens ?? []).forEach(pen => {
    if (stored.has(pen.id) || !(built.has(pen.id) || queued.has(pen.id))) return;
    const penName = pen.id.startsWith('pen_ext_') ? `Chuồng mở rộng ${pen.id.slice(8)}` : `Chuồng ${pen.id.slice(4)}`;
    out.push({id: pen.id, layer: 2, kind: 'pen', label: penName, reason: `Chỗ này là nền chuồng (${penName}).`, rect: groundRect('pen', pen, map)});
  });

  // Layer 3a: earned garden decorations (at moved or home spot).
  const earned = decorationPlacements(map, decorations, state?.decorationRotations).filter(d => d.id !== skipId && state?.decorations?.includes(d.id) && !isDefaultDecorHidden(decorations, d.id));
  for (const d of earned) {
    out.push({id: d.id, layer: 3, kind: 'earned-decor', label: d.label, reason: `Đã có đồ trang trí của vườn ở đây (${d.label}).`, rect: decorFootprintRect(...d.at, d.footprint, d.facing)});
  }

  // Layer 3b + Layer 1 access aisle: keepsakes.
  const keepsakes = keepsakeObstacles(state, stage ?? GARDEN_STAGES.at(-1), null, keepsakeAnchorRow, decorations, skipId);
  keepsakes.placements.forEach((p, idx) => {
    out.push({id: `keepsake:${p.species}`, layer: 3, kind: 'keepsake', label: `Đài kỷ vật ${p.species}`, reason: 'Chân đài kỷ vật đang ở đây.', rect: keepsakes.ground[idx]});
  });
  keepsakes.access.forEach((rect, idx) => {
    out.push({id: `keepsake:aisle:${idx}`, layer: 1, kind: 'aisle', label: 'Lối tham quan kỷ vật', reason: 'Chừa lối tham quan kỷ vật.', rect});
  });

  // Layer 1: fixed scene objects (hut, decorative pond when not replaced/hidden).
  const scenery = (map?.objects ?? [])
    .filter(o => 'scene:' + o.id !== skipId && !isDefaultDecorHidden(decorations, 'scene:' + o.id) && !(o.id === 'pond' && built.has('pond_1')))
    .map(o => ({...o, at: defaultDecorSpot(decorations, 'scene:' + o.id) ?? [o.col, o.row]}));
  for (const o of scenery) {
    const isPond = o.id === 'pond';
    const rect = isPond ? decorFootprintRect(...o.at, defaultDecorFootprint('scene:pond')) : sceneryGroundRect(o.id, ...o.at);
    const label = isPond ? 'Ao trang trí' : o.id === 'hut' ? 'Lều Hagrid' : o.id;
    out.push({id: `scene:${o.id}`, layer: isPond ? 3 : 1, kind: isPond ? 'default-decor' : 'scenery', label, reason: `Chỗ này vướng cảnh vật (${label}).`, rect});
  }

  // Layer 1: canonical reserved zones (hearth, feast, pumpkin yard & archway).
  for (const z of reservedZones(map)) out.push(z);

  // Layer 1: Wizard landmarks (Hagrid, Fang, Owl Post, Greenhouse unless stored).
  for (const w of Object.values(WIZARD_LAYOUT)) {
    if (stored.has(w.id)) continue;
    const meta = WIZARD_LABELS[w.id];
    if (!meta) continue;
    out.push({id: `wizard:${w.id}`, layer: 1, kind: 'building', label: meta.label, reason: `Chỗ này vướng công trình (${meta.label}).`, rect: sceneryGroundRect(meta.sceneryId, w.col, w.row)});
  }

  // Layer 3c: placed bought store decorations.
  for (const raw of decorations?.placements ?? []) {
    const other = placedItemId(raw);
    if (!other || other === skipId) continue;
    const at = decorSpot(decorations, other);
    if (!at) continue;
    const label = decorLabelFor(assetOf?.(other) || other);
    out.push({id: other, layer: 3, kind: 'store-decor', label, reason: `Chồng lên món trang trí khác (${label}).`, rect: decorFootprintRect(at[0], at[1], decorFootprint(other), decorFacingFor(decorations, other))});
  }

  // Layer 4: active weekly works & guest visitors (optional — never lets player drop a decor directly onto them).
  if (Array.isArray(dynamicObstacles)) {
    for (const d of dynamicObstacles) if (d?.rect && d.id !== skipId) out.push(d);
  }
  return out;
}

/**
 * Evaluate whether `itemId` with `footprint`/`facing` may stand at `(col, row)`.
 * Returns `{ ok: true, rect }` or `{ ok: false, rect, reason, obstacle }` with the exact colliding obstacle rect.
 */
export function evaluateDecorSpot(col, row, {map, stage, state, decorations, itemId, facing = 'default', footprint = decorFootprint(itemId), assetOf = null, dynamicObstacles = null}) {
  const big = footprint.every(n => n > 1);
  const rect = decorFootprintRect(col, row, footprint, facing);
  const inset = 0.05, margin = big ? FENCE_CLEARANCE : SMALL_FENCE_CLEARANCE;
  if (stage) {
    for (const c of [rect.c0 - margin + inset, (rect.c0 + rect.c1) / 2, rect.c1 + margin - inset]) {
      for (const r of [rect.r0 - margin + inset, (rect.r0 + rect.r1) / 2, rect.r1 + margin - inset]) {
        if (!openLand(stage, c, r, decorations) || inEdgeStrip(c, r) || inPumpkinYard(c, r)) {
          return {
            ok: false,
            rect,
            obstacle: null,
            reason: big ? 'Món lớn cần cách rào và đất chưa mở ít nhất 1 ô.' : 'Khu đất này chưa mở hoặc quá sát rào.',
          };
        }
      }
    }
  }
  if (stage?.pond) {
    const sides = new Set();
    for (const c of [rect.c0 - margin + inset, rect.c1 + margin - inset]) {
      for (const r of [rect.r0 - margin + inset, rect.r1 + margin - inset]) sides.add(inPondLand(c, r));
    }
    if (sides.size > 1) return {ok: false, rect, obstacle: null, reason: 'Không đặt vắt ngang rào Bờ hồ.'};
    if (sides.has(true) && big && !walksThrough(itemId)) {
      if ((map?.layoutMap === 'l' ? L_POND_PATHS : POND_PATHS).some(([a, b]) => segmentRectDistance(a, b, rect) < PATH_CLEARANCE)) {
        return {ok: false, rect, obstacle: null, reason: 'Món lớn không được chắn lối đi.'};
      }
    }
  }
  const obstacles = collectSpatialObstacles({map, stage, state, decorations, skipId: itemId, assetOf, dynamicObstacles});
  for (const ob of obstacles) {
    if (rectIntersects(rect, ob.rect)) {
      return {ok: false, rect, obstacle: ob, reason: ob.reason};
    }
  }
  if (big && !walksThrough(itemId)) {
    for (const path of gardenPaths(map, stage?.bottom)) {
      for (let i = 1; i < path.length; i++) {
        if (segmentRectDistance(path[i - 1], path[i], rect) < PATH_CLEARANCE) {
          return {ok: false, rect, obstacle: null, reason: 'Món lớn không được chắn lối đi.'};
        }
      }
    }
  }
  return {ok: true, rect, obstacle: null, reason: ''};
}

/** Return EVERY placed bought decoration AND visible moved default decoration overlapping `rect`. */
export function blockingDecorOnGround(rect, decorations, {state = null, assetOf = null} = {}) {
  const blockers = [];
  if (!rect || !decorations) return blockers;
  for (const raw of decorations.placements ?? []) {
    const id = placedItemId(raw);
    const at = id && decorSpot(decorations, id);
    if (!at) continue;
    const facing = decorFacingFor(decorations, id);
    const r = decorFootprintRect(at[0], at[1], decorFootprint(id), facing);
    if (rectsOverlap(rect, r)) {
      blockers.push({id, isDefault: false, at, facing, label: decorLabelFor(assetOf?.(id) || id), rect: r});
    }
  }
  const hidden = new Set(decorations.hiddenDefaults ?? []);
  const builtPond = Boolean((state?.built ?? []).some(b => (typeof b === 'object' ? b?.id : b) === 'pond_1'));
  for (const [id, at] of Object.entries(decorations.defaultPositions ?? {})) {
    if (!Array.isArray(at) || at.length !== 2 || hidden.has(id)) continue;
    if (id === 'scene:pond' && builtPond) continue;
    const facing = state?.decorationRotations?.[id] === 'right' ? 'right' : 'default';
    const r = decorFootprintRect(at[0], at[1], defaultDecorFootprint(id), facing);
    if (rectsOverlap(rect, r)) {
      const label = id === 'scene:pond' ? 'Ao trang trí' : id.startsWith('keepsake:') ? `Đài kỷ vật ${id.slice(9)}` : decorLabelFor(id);
      blockers.push({id, isDefault: true, at, facing, label, rect: r});
    }
  }
  return blockers;
}

/** Find the nearest valid free `[col, row]` spot + facing for an item around `anchor`. */
export function findNearestFreeSpot({anchor = [12, 10], map, stage, state, decorations, itemId, footprint = decorFootprint(itemId), preferFacing = 'default', allowRotate = true, assetOf = null, dynamicObstacles = null}) {
  if (!stage) return null;
  const facings = allowRotate ? [preferFacing, preferFacing === 'right' ? 'default' : 'right'] : [preferFacing];
  let best = null, bestDist = Infinity;
  const minRow = stage.pond ? -13.5 : bayOpen(decorations) ? BAY_R0 : -1;
  for (const facing of facings) {
    const penalty = facing === preferFacing ? 0 : 0.75;
    for (let row = minRow; row <= stage.bottom; row += GRID_STEP) {
      for (let col = -5; col <= stage.right; col += GRID_STEP) {
        const snapped = snapDecorSpot([col, row], footprint, facing);
        if (snapped[0] !== col || snapped[1] !== row) continue;
        if (!openLand(stage, col, row, decorations)) continue;
        const dist = Math.hypot(col - anchor[0], row - anchor[1]) + penalty;
        if (dist >= bestDist) continue;
        const res = evaluateDecorSpot(col, row, {map, stage, state, decorations, itemId, facing, footprint, assetOf, dynamicObstacles});
        if (res.ok) { bestDist = dist; best = {at: [col, row], facing, rect: res.rect}; }
      }
    }
  }
  return best;
}

/**
 * Audit every currently placed bought decoration & visible moved default decoration against the full spatial map.
 * Catches legacy overlaps AND any overlap introduced when a game update adds a new zone/landmark or a plot/pen
 * appears under an older decoration.
 */
export function auditGardenOverlaps({map, stage, state, decorations, assetOf = null}) {
  const conflicts = [];
  if (!map || !stage || !decorations) return conflicts;
  const seen = new Set();
  for (const raw of decorations.placements ?? []) {
    const id = placedItemId(raw);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const at = decorSpot(decorations, id);
    if (!at) continue;
    const facing = decorFacingFor(decorations, id);
    const footprint = decorFootprint(id);
    const res = evaluateDecorSpot(at[0], at[1], {map, stage, state, decorations, itemId: id, facing, footprint, assetOf});
    if (!res.ok) {
      conflicts.push({
        id,
        isDefault: false,
        label: decorLabelFor(assetOf?.(id) || id),
        at,
        facing,
        footprint,
        reason: res.reason,
        blockedById: res.obstacle?.id ?? null,
        blockedByLabel: res.obstacle?.label ?? null,
      });
    }
  }
  const hidden = new Set(decorations.hiddenDefaults ?? []);
  const builtPond = Boolean((state?.built ?? []).some(b => (typeof b === 'object' ? b?.id : b) === 'pond_1'));
  for (const [id, at] of Object.entries(decorations.defaultPositions ?? {})) {
    if (!Array.isArray(at) || at.length !== 2 || hidden.has(id)) continue;
    if (id === 'scene:pond' && builtPond) continue;
    const facing = state?.decorationRotations?.[id] === 'right' ? 'right' : 'default';
    const footprint = defaultDecorFootprint(id);
    const res = evaluateDecorSpot(at[0], at[1], {map, stage, state, decorations, itemId: id, facing, footprint, assetOf});
    if (!res.ok) {
      const label = id === 'scene:pond' ? 'Ao trang trí' : id.startsWith('keepsake:') ? `Đài kỷ vật ${id.slice(9)}` : decorLabelFor(id);
      conflicts.push({
        id,
        isDefault: true,
        label,
        at,
        facing,
        footprint,
        reason: res.reason,
        blockedById: res.obstacle?.id ?? null,
        blockedByLabel: res.obstacle?.label ?? null,
      });
    }
  }
  return conflicts;
}

/**
 * Plan a deterministic, collision-free batch resolution for `conflicts` (each item gets relocated to the nearest
 * free spot if one exists, or safely stashed to Kho if no room remains). Two relocated items never collide.
 */
export function planOverlapResolution({conflicts, map, stage, state, decorations, mode = 'relocate', assetOf = null}) {
  const sim = structuredClone(decorations ?? {});
  sim.placements = Array.isArray(sim.placements) ? [...sim.placements] : [];
  sim.positions = sim.positions ? {...sim.positions} : {};
  sim.rotations = sim.rotations ? {...sim.rotations} : {};
  sim.defaultPositions = sim.defaultPositions ? {...sim.defaultPositions} : {};
  sim.hiddenDefaults = Array.isArray(sim.hiddenDefaults) ? [...sim.hiddenDefaults] : [];

  // Temporarily clear every conflicting item from the simulated board so shifts never deadlock.
  for (const c of conflicts) {
    if (c.isDefault) {
      if (!sim.hiddenDefaults.includes(c.id)) sim.hiddenDefaults.push(c.id);
    } else {
      const idx = sim.placements.findIndex(r => placedItemId(r) === c.id);
      if (idx >= 0) sim.placements[idx] = null;
      delete sim.positions[c.id];
    }
  }

  const moves = [];
  for (const c of conflicts) {
    if (mode === 'stash') {
      moves.push({itemId: c.id, isDefault: c.isDefault, to: null, label: c.label});
      continue;
    }
    const found = findNearestFreeSpot({
      anchor: c.at,
      map,
      stage,
      state,
      decorations: sim,
      itemId: c.id,
      footprint: c.footprint,
      preferFacing: c.facing,
      allowRotate: !c.isDefault, // the server keeps a garden default's facing apart from its moves
      assetOf,
    });
    if (found) {
      if (c.isDefault) {
        sim.defaultPositions[c.id] = [...found.at];
        sim.hiddenDefaults = sim.hiddenDefaults.filter(x => x !== c.id);
      } else {
        let idx = sim.placements.indexOf(null);
        if (idx < 0) { sim.placements.push(null); idx = sim.placements.length - 1; }
        sim.placements[idx] = c.id;
        sim.positions[c.id] = [...found.at];
        sim.rotations[c.id] = found.facing;
      }
      moves.push({itemId: c.id, isDefault: c.isDefault, to: found.at, facing: found.facing, label: c.label});
    } else {
      moves.push({itemId: c.id, isDefault: c.isDefault, to: null, label: c.label});
    }
  }
  return moves;
}
