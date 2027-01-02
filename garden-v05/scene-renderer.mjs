import {creatureRest,drawSleepSigns} from './creature-sleep.mjs?v=27.1.43';
import {drawDecorIllumination,drawCreatureEmber} from './decor-lights.mjs?v=27.1.43';
import {clipToScenicStage,pondMeadowOutline,pondMeadowMap,pondMeadowTrees} from './pond-meadow.mjs?v=27.1.43';
import {HD_ART} from './hd-art-all.mjs?v=27.1.43';
import {createResolution,tagArt,ART_SOURCE,clientToWorld,visibleDraw} from './render-resolution.mjs?v=27.1.43';
import {QUALITY} from './graphics-quality.mjs?v=27.1.43';
export {clientToWorld} from './render-resolution.mjs?v=27.1.43';
import {pondWoodlandObjects} from './pond-woodland.mjs?v=27.1.43';
import {drawPlacementGrid} from './placement-grid.mjs?v=27.1.43';
import {isDefaultDecorHidden,decorationPlacements,defaultDecorSpot,defaultDecorFootprint,DECORATION_LAYOUT,pondHome,pondBedRects,POND_NOOK,POND_FACING} from './default-decor.mjs?v=27.1.43';
import {gardenObjectMetrics,decorFootprint,sceneryGroundRect} from './garden-object-metrics.mjs?v=27.1.43';
import {reservedZones} from './garden-spatial-registry.mjs?v=27.1.43';
import {bedOf,lKeepsakeAt,mapIdOf,sceneOnMap} from './garden-maps.mjs?v=27.1.43';
import {EXTENSION_PENS,FARM_LAYOUT,ISO_TILE,nativePixelScale,worldToGrid,tileWidth,tileHeight,iso,worldToCell,plotBounds,plotCellScale,plotCellPosition,plotPhysicalBounds} from './garden-grid.mjs?v=27.1.43';
export {FARM_LAYOUT,ISO_TILE,iso,worldToCell,plotCellScale,plotCellPosition,plotPhysicalBounds} from './garden-grid.mjs?v=27.1.43';
import {creatureView} from './creature-view.mjs?v=27.1.43';
import {COMPLETE_SCENERY,KEEPSAKE_ART} from './complete-object-art.mjs?v=27.1.43';
import {forestRectOutsideBoundary} from './forest-clearance.mjs?v=27.1.43';
import {imagePack,runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.43';
import {habitatResidents,habitatObjects} from './garden-creature-habitats.mjs?v=27.1.43';
import {resolveCreatureHomes,spotPoint} from './creature-homes.mjs?v=27.1.43';
import {drawGardenPathDetails,pathSegments} from './garden-path-details.mjs?v=27.1.43';
import {drawPenHabitat,penFencePieces,drawPenFence} from './garden-pen-details.mjs?v=27.1.43';
import {drawRaisedPlotBorder,drawCottageGround,drawPlotOutline} from './garden-cottage-details.mjs?v=27.1.43';
import {PUMPKIN_ARCH_EAVES,PUMPKIN_BED,PUMPKIN_SPRITE_Y_OFFSET,PUMPKIN_YARD_ART,PUMPKIN_YARD_SPOTS,drawPumpkinYardGround,drawPumpkinSparkles,pumpkinYardObjects} from './garden-pumpkin-yard.mjs?v=27.1.43';
import {ORCHARD_ARCH_EAVES,drawOrchardSanctuaryGround,orchardSanctuaryObjects,drawOrchardTreeFx} from './garden-orchard-sanctuary.mjs?v=27.1.43';
import {groundStore} from './ground-store.mjs?v=27.1.43';
import {festivalObjects,weatherizeCanvas,drawSeasonalFence,drawRoofWeather,drawArchWeather,drawHeroMotion} from './garden-seasonal-world.mjs?v=27.1.43';
import {drawV24Ground} from './garden-v24-scenery.mjs?v=27.1.43';
import {WATER_CROPS,WATERLINE_LIFT,isWaterPlot,drawWaterBed} from './water-crop-art.mjs?v=27.1.43';
import {FARM_SIGN_ART,exitSignFrame,canopyWallpaper,canopyInsideWorld,forestExitTrail,backdropExitTrail,overlapsTrail,drawExitTrail} from './forest-composition.mjs?v=27.1.43';
import {drawScenicTerrain,drawScenicBackdrop} from './scenic-terrain.mjs?v=27.1.43';
import {drawToyEffects} from './garden-toys.mjs?v=27.1.43';
import {decorObjects,decorFootprintRect,depthSort,footLift,orientedFootprint,railNeighbours,withDecorCopies} from './decor-runtime.mjs?v=27.1.43';
import {wizardObjects,wizardTargets} from './wizard-scenery.mjs?v=27.1.43';
import {elfObjects,norbertObject,standRect,CHEER_MS} from './garden-elves.mjs?v=27.1.43';
import {SPRING_NIGHT_TINT,backdropTints,drawAtmosphereOverlay,hagridSpeechFor,drawHagridSpeechBubble,drawCreatureBubble} from './garden-atmosphere.mjs?v=27.1.43';
import {drawEventOverlay,eventConfig} from './garden-events.mjs?v=27.1.43';
import {drawGardenFire,fireSpots} from './garden-fire.mjs?v=27.1.43';
import {drawNaturalMeadow} from './meadow-ground.mjs?v=27.1.43';
import {gardenPaths, insideFarm, createBoundaryFence, drawBoundaryFence, drawMeadowDetails} from './garden-landscape.mjs?v=27.1.43';
import {roamSpot,walkable} from './garden-roam.mjs?v=27.1.43';
import {EDGE_LAYOUT,EDGE_STRIP,treeStage,EDGE_STAGE,fitBounds,gardenStage,stageBoundary,fenceOpenings,stageContains,inPumpkinYard,stageWorldBounds,futureGroves,keepsakeAnchorRow} from './garden-growth.mjs?v=27.1.43';
import {earnedDecorArt,drawEarnedDecorSprite} from './earned-decor-sprites.mjs?v=27.1.43';
import {KEEPSAKE_DISPLAY_LAYOUT,KEEPSAKE_LEGACY_LAYOUT,keepsakeAnchor,keepsakeDisplayPlacements} from './decor-placement-geometry.mjs?v=27.1.43';
import {CREATURE, CROP, growth, nowFor, POND_SPECIES} from './progression-engine.mjs?v=27.1.43';
import {EDGE_SCENERY} from './edge-art.mjs?v=27.1.43';
import {submergedCreatureFrame} from './pond-creature-art.mjs?v=27.1.43';
import {MER_FAIRY_SCENERY} from './mer-fairy-art.mjs?v=27.1.43';
import {MERFOLK_ROCK_SPOT,KELP_SPOT,ROCK_SEAT_LIFT,merfolkInWater,merfolkSwim,fairyRoute,fairyAt} from './mer-fairy-scene.mjs?v=27.1.43';
import {POND_SCENERY, pondScenery, pondTier, tierScale, tierFootprint} from './garden-pond-ui.mjs?v=27.1.43';
import {drawIcon} from './pixel-icons.mjs?v=27.1.43';
import {
  animationFrameAt,
  idleFrameAt,
  createAnimationRuntime,
  creatureMotion,
  cropBreeze,
  decorFrameAt,
  eventHop,
  rideFlight,
  harvestPop,
  selectAnimation,
  stableHash,
} from './scene-animation.mjs?v=27.1.43';
import {
  FOREST_ASSETS,
  FOREST_ASSET_FILES,
  createForestSurround,
} from './forest-surround.mjs?v=27.1.43';

const root = typeof window === 'undefined' ? globalThis : window;
const map = root.FARM_SCENE;
const motion = root.FARM_MOTION;
const layoutSnapshots = new WeakMap();
const AUTHORED_OBJECTS = {objects: map?.objects}, EXTENSION_SCENE = {pens: EXTENSION_PENS}; // what sceneOnMap moves




/** Plot cells are centered on integer coordinates, including their soil tiles. */
export function plotCorners(plot, scene = map) {
  const bounds = plotPhysicalBounds(plot, scene);
  const col = bounds.col, row = bounds.row;
  return [
    iso(col, row, scene),
    iso(col + bounds.width, row, scene),
    iso(col + bounds.width, row + bounds.height, scene),
    iso(col, row + bounds.height, scene),
  ];
}

function clonePositions(positions) {
  if (!positions || typeof positions !== 'object' || Array.isArray(positions)) return positions;
  return Object.fromEntries(Object.entries(positions).map(([key, value]) => (
    [key, Array.isArray(value) ? value.slice() : value]
  )));
}

function clonePlotSlot(plot) {
  return {
    ...plot,
    positions: clonePositions(plot?.positions),
  };
}

function clonePenSlot(pen) {
  return {
    ...pen,
    spots: Array.isArray(pen?.spots) ? pen.spots.map((spot) => (Array.isArray(spot) ? spot.slice() : spot)) : pen?.spots,
  };
}

function snapshotLayoutScene(scene) {
  return {
    plots: asArray(scene?.plots).map(clonePlotSlot),
    pens: asArray(scene?.pens).map(clonePenSlot),
    creatureSpots: asArray(scene?.creatureSpots).map((spot) => (Array.isArray(spot) ? spot.slice() : spot)),
  };
}

function authoredLayoutScene(scene) {
  if (!layoutSnapshots.has(scene)) layoutSnapshots.set(scene, snapshotLayoutScene(scene));
  return layoutSnapshots.get(scene);
}

function validPermutation(raw, length) {
  if (!Array.isArray(raw) || raw.length !== length) return Array.from({length}, (_, index) => index);
  const seen = new Set();
  for (const value of raw) {
    if (!Number.isInteger(value) || value < 0 || value >= length || seen.has(value)) {
      return Array.from({length}, (_, index) => index);
    }
    seen.add(value);
  }
  return raw.slice();
}

/**
 * Project logical plots, pens, and creature spots onto their authored slots.
 * The input scene is never mutated; callers can safely use the result for a
 * per-render assignment to the shared FARM_SCENE arrays.
 */
export function mapLayoutToScene(scene = map, layout = {}) {
  const sourcePlots = asArray(scene?.plots);
  const sourcePens = asArray(scene?.pens);
  const plotSlots = validPermutation(layout?.plots, sourcePlots.length);
  const penSlots = validPermutation(layout?.pens, sourcePens.length);
  const sourceCreatureSpots = asArray(scene?.creatureSpots);

  const plots = sourcePlots.map((logicalPlot, logicalIndex) => {
    const targetSlot = plotSlots[logicalIndex];
    const slot = sourcePlots[targetSlot] ?? logicalPlot;
    const mapped = {
      ...logicalPlot,
      col: slot.col,
      row: slot.row,
      width: slot.width,
      height: slot.height,
      positions: clonePositions(slot.positions ?? logicalPlot.positions),
    };
    return mapped;
  });

  const pens = sourcePens.map((logicalPen, logicalIndex) => {
    const targetSlot = penSlots[logicalIndex];
    const slot = sourcePens[targetSlot] ?? logicalPen;
    const fallbackSpots = sourceCreatureSpots.slice(targetSlot * 2, targetSlot * 2 + 2);
    const spots = Array.isArray(slot.spots) && slot.spots.length
      ? slot.spots
      : fallbackSpots;
    return {
      ...logicalPen,
      col: slot.col,
      row: slot.row,
      width: slot.width,
      height: slot.height,
      spots: spots.map((spot) => (Array.isArray(spot) ? spot.slice() : spot)),
    };
  });

  const creatureSpots = pens.flatMap((pen) => asArray(pen.spots).map((spot) => (
    Array.isArray(spot) ? spot.slice() : spot
  )));
  return {plots, pens, creatureSpots};
}

export function plotContainsCell(plot, col, row, scene = map) {
  const bounds = plotPhysicalBounds(plot,scene);
  return col >= bounds.col && col < bounds.col + bounds.width && row >= bounds.row && row < bounds.row + bounds.height;
}

/** Pure picker used by the DOM-facing pick method and by layout tests. */
export function pickFromWorld(x, y, builtPlotCount, scene = map) {
  const [col,row]=worldToGrid(x,y,scene);
  if(!insideFarm(col,row))return null;
  const plots=Array.isArray(scene?.plots)?scene.plots:[];
  const built=Math.max(0,Math.min(plots.length,Number(builtPlotCount)||0)),scale=plotCellScale(scene);
  for(let index=0;index<built;index++) {
    const plot=plots[index],b=plotBounds(plot);
    const [firstCol,firstRow]=plotCellPosition(plot,0,scene);
    const localCol=Math.round((col-firstCol)/scale),localRow=Math.round((row-firstRow)/scale);
    if(localCol<0||localCol>=b.width||localRow<0||localRow>=b.height)continue;
    const slot=localRow*b.width+localCol,[cx,cy]=iso(...plotCellPosition(plot,slot,scene),scene);
    if(Math.abs(x-cx)/(tileWidth(scene)*scale/2)+Math.abs(y-cy)/(tileHeight(scene)*scale/2)<=1.04)
      return {plot:plot.id??index,index:slot||0};
  }
  return null;
}

function assertMap() {
  if (!map || !Array.isArray(map.plots) || !Array.isArray(map.pens)) {
    throw new Error('Không có FARM_SCENE: nạp scene-data.js trước scene-renderer.mjs.');
  }
  if (!motion || !Array.isArray(motion.items)) {
    throw new Error('Không có FARM_MOTION: nạp motion-data.js trước scene-renderer.mjs.');
  }
}

function frameFile(frame) {
  return typeof frame === 'string' ? frame : frame?.file;
}

function groundFiles() {
  const files = [...FOREST_ASSET_FILES, FARM_SIGN_ART.file];
  for (const tile of map.tiles ?? []) if (tile?.file) files.push(tile.file);
  for (const prop of map.props ?? []) if (prop?.file) files.push(prop.file);
  // drawMeadowDetails bakes clover/daisy frame 3 into the ground cache.
  for (const item of motion.items ?? []) if (item.id === 'clover' || item.id === 'daisy') files.push(frameFile(item.frames?.[3]));
  return new Set(files.filter(Boolean));
}

function makeCanvas(sourceCanvas, width, height) {
  const document = sourceCanvas?.ownerDocument;
  if (document?.createElement) {
    const result = document.createElement('canvas');
    result.width = width;
    result.height = height;
    return result;
  }
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height);
  throw new Error('Không tạo được canvas đệm cho bản đồ Hagrid.');
}

function finite(value, fallback) {
  return Number.isFinite(Number(value)) ? Number(value) : fallback;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function constructionList(state) {
  return asArray(state?.construction);
}

function constructionMatches(candidate, aliases, kind) {
  if (!candidate || !aliases.includes(String(candidate.id))) return false;
  if (!kind || candidate.kind == null) return true;
  const actual = String(candidate.kind).toLowerCase();
  const expected = String(kind).toLowerCase();
  if (expected === 'thửa') return actual === 'thửa' || actual === 'plot';
  if (expected === 'chuồng') return actual === 'chuồng' || actual === 'pen';
  return actual === expected;
}

function constructionFor(state, aliases, kind) {
  return constructionList(state).find((candidate) => constructionMatches(candidate, aliases, kind)) ?? null;
}

function constructionProgress(construction, logicalNow) {
  if (!construction) return {ready: true, progress: 1};
  const readyAt = Number(construction.readyAt);
  if (!Number.isFinite(readyAt) || logicalNow >= readyAt) return {ready: true, progress: 1};
  const startedAt = Number(construction.startedAt ?? construction.startAt ?? construction.createdAt);
  const progress = Number.isFinite(startedAt) && readyAt > startedAt
    ? clamp((logicalNow - startedAt) / (readyAt - startedAt), 0, 1)
    : 0;
  return {ready: false, progress};
}

export function plotAliases(plot, index) {
  // The engine numbers plots from one (`plot_1` … `plot_12`) while the map
  // array is zero based. Keep the canonical id unambiguous so a build for
  // plot_4 cannot also be treated as the build for plot_3. A string id from a
  // future map is retained as an explicit alias; numeric scene ids are layout
  // indices, not construction ids.
  const canonical = `plot_${index + 1}`;
  const aliases = [canonical];
  if (typeof plot?.id === 'string' && plot.id !== canonical) aliases.push(plot.id);
  return aliases;
}

// Stand-in tones when a species has no motion sprite loaded (scene creatureStandIn).
const STAND_IN_TONES = Object.freeze({crup: ['#E7AE73', '#A57554'], knarl: ['#735044', '#4A3042'], salamander: ['#ED8A45', '#C75B4B'], kappa: ['#71934B', '#3F6A45'], porlock: ['#B49A66', '#735044']});

const POND_TIER_IDS = Object.freeze(['pond_1', 'pond_2', 'pond_3']);

function penAliases(pen) {
  return [String(pen.id)];
}

export {DECORATION_LAYOUT, DECORATION_IDS, decorationPlacements} from './default-decor.mjs?v=27.1.43';

/** Keepsakes are displayed as small labelled tokens in the final south plaza. */
export function keepsakePlacements(scene = map) {
  return KEEPSAKE_DISPLAY_LAYOUT.map((spec) => {
    const [x, y] = iso(...(scene?.layoutMap === 'l' ? lKeepsakeAt(spec.species) : keepsakeAnchor(spec)), scene);
    return {...spec, xy: [x, y]};
  });
}

function resolvedPlotPosition(plot, key = 'center') {
  const position = plot?.positions?.[key] ?? plot?.positions?.center;
  if (Array.isArray(position) && position.length >= 2) return [Number(position[0]), Number(position[1])];
  const bounds = plotBounds(plot);
  return [bounds.col + bounds.width / 2, bounds.row + bounds.height / 2];
}

function frameAt(item, index, allowMissing = false) {
  const frames = asArray(item?.frames);
  const frame = frames[index] ?? frames[0];
  if (!frame) {
    if (allowMissing) return null;
    throw new Error(`Motion asset ${item?.id ?? 'unknown'} chưa có frame.`);
  }
  return typeof frame === 'string' ? {file: frame, pivotX: 32, pivotY: 48, width: 64, height: 64} : frame;
}

/** Where a sprite's drawn part starts on screen: [x of its feet, y of its top], after its hop and drift. */
export function headOf({xy, asset, hop = 0, drift = 0}) {
  return [xy[0] + (drift || 0), xy[1] + (hop || 0) - finite(asset?.pivotY, 0) + finite(asset?.bounds?.y, 0)];
}

/** The x nearest `x` where a w×h label standing on `top` covers least of `boxes` ({l,t,w,h}): a small step aside at most. */
export function clearLabelX(x, top, w, h, boxes) {
  const hit = (at) => boxes.reduce((sum, b) => sum + Math.max(0, Math.min(at + w / 2, b.l + b.w) - Math.max(at - w / 2, b.l)) * Math.max(0, Math.min(top, b.t + b.h) - Math.max(top - h, b.t)), 0);
  return [0, 12, -12, 24, -24].map((d) => x + d).reduce((best, at) => (hit(at) < hit(best) ? at : best));
}

function drawDiamond(context, x, y, fill, stroke, scene = map, scale = 1) {
  const width = tileWidth(scene) * scale / 2;
  const height = tileHeight(scene) * scale / 2;
  context.beginPath();
  context.moveTo(x, y - height);
  context.lineTo(x + width, y);
  context.lineTo(x, y + height);
  context.lineTo(x - width, y);
  context.closePath();
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.stroke();
  }
}

function polygon(context, points, fill, stroke, lineWidth = 1, dashed = false) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (const point of points.slice(1)) context.lineTo(point[0], point[1]);
  context.closePath();
  context.setLineDash?.(dashed ? [8, 6] : []);
  context.lineWidth = lineWidth;
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.stroke();
  }
  context.setLineDash?.([]);
}

function line(context, from, to, color, width = 2, dashed = false) {
  context.beginPath();
  context.moveTo(from[0], from[1]);
  context.lineTo(to[0], to[1]);
  context.setLineDash?.(dashed ? [8, 6] : []);
  context.lineWidth = width;
  context.strokeStyle = color;
  context.stroke();
  context.setLineDash?.([]);
}

function penCorners(pen) {
  return [
    iso(pen.col, pen.row),
    iso(pen.col + pen.width, pen.row),
    iso(pen.col + pen.width, pen.row + pen.height),
    iso(pen.col, pen.row + pen.height),
  ];
}

function drawPenGround(context, pen, scaffold = false) {
  const corners = penCorners(pen);
  polygon(context, corners, scaffold ? 'rgba(159,124,75,.08)' : 'rgba(92,69,49,.22)', scaffold ? '#b49a66' : '#777044', 2, scaffold);
  const [north, east, south, west] = corners;
  line(context, north, east, scaffold ? '#b49a66' : '#777044', 3, scaffold);
  line(context, north, west, scaffold ? '#b49a66' : '#777044', 3, scaffold);
  if (!scaffold) {
    for (const point of [north, east, west]) {
      context.beginPath();
      context.fillStyle = '#b49a66';
      context.arc(point[0], point[1], 4, 0, Math.PI * 2);
      context.fill();
    }
  }
}

function drawPenFront(context, pen, scaffold = false) {
  const [, east, south, west] = penCorners(pen);
  line(context, east, south, scaffold ? '#b49a66' : '#777044', scaffold ? 3 : 4, scaffold);
  line(context, west, south, scaffold ? '#b49a66' : '#777044', scaffold ? 3 : 4, scaffold);
  if (!scaffold) {
    for (const point of [east, south, west]) {
      context.beginPath();
      context.fillStyle = '#b49a66';
      context.arc(point[0], point[1], 4, 0, Math.PI * 2);
      context.fill();
    }
  }
}

// 2g05 · 12p · 45s: the plot label's countdown, short enough for the map.
function shortTime(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  if (seconds >= 3600) { const h = Math.floor(seconds / 3600), m = Math.floor(seconds % 3600 / 60); return h >= 24 ? `${Math.floor(h / 24)}n${h % 24}g` : `${h}g${String(m).padStart(2, '0')}`; }
  return seconds >= 60 ? `${Math.ceil(seconds / 60)}p` : `${seconds}s`;
}

function label(context, text, x, y, color = '#d6d8bf', font = 'bold 13px sans-serif', background = 'rgba(24,45,43,.82)') {
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const width = context.measureText(text).width + 10, height = (Number(font.match(/(\d+)px/)?.[1]) || 13) + 6;
  context.fillStyle = background;
  context.fillRect(Math.round(x - width / 2), Math.round(y - height / 2), Math.ceil(width), height);
  context.fillStyle = color;
  context.fillText(text, Math.round(x), Math.round(y));
}

// Plot tag (owner 04/11/2026: the old boxes were «thô và che rất nhiều thứ»): a small dark chip with a thin gold
// rule on the plot's own front tip; status is coloured text, never a filled box. `parts` are [text, colour] runs.
const TAG_FONT = px => `600 ${px}px "Be Vietnam Pro", sans-serif`;
function plotTag(context, parts, x, y, px, rule, mark = null) {
  context.save();
  context.font = TAG_FONT(px);
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  const widths = parts.map(([text]) => context.measureText(text).width), pad = Math.round(px * .45);
  // `mark`: pixel icons after the text (level-160 «đất mệt», Season 2 skill marks), one 16-cell grid at `cell` px a cell.
  const marks = [mark].flat().filter(Boolean);
  const cell = marks.length ? Math.max(1, Math.round(px * 1.2 / 16)) : 0, markW = marks.length * (cell * 16 + pad);
  const w = Math.ceil(widths.reduce((sum, width) => sum + width, 0) + pad * 2 + markW), h = Math.round(px * 1.5);
  const left = Math.round(x - w / 2), top = Math.round(y - h / 2), line = Math.max(1, Math.round(px / 10));
  // A small wooden plaque in the garden palette: dark wood, a lighter top edge, a #231F2E rim; `rule` lights the rim
  // for a ripe or selected plot.
  context.fillStyle = '#231F2E';
  context.fillRect(left - line, top - line, w + line * 2, h + line * 2);
  context.fillStyle = '#4A3042';
  context.fillRect(left, top, w, h);
  context.fillStyle = '#735044';
  context.fillRect(left, top, w, line);
  if (rule) { context.strokeStyle = rule; context.lineWidth = line; context.strokeRect(left - line / 2, top - line / 2, w + line, h + line); }
  let at = left + pad;
  parts.forEach(([text, colour], i) => { context.fillStyle = colour; context.fillText(text, at, top + h / 2); at += widths[i]; });
  marks.forEach((name, i) => drawIcon(context, name, Math.round(at + pad + i * (cell * 16 + pad)), Math.round(top + (h - cell * 16) / 2), cell));
  context.restore();
  return [left - line, top - line, w + line * 2, h + line * 2];
}

// A plot's sign: a short wooden post planted at (x, y) with the plaque on top.
export function plotSign(context, parts, x, y, px, rule, mark = null) {
  const post = Math.round(px * .9), line = Math.max(1, Math.round(px / 10));
  context.fillStyle = '#231F2E';
  context.fillRect(x - line * 2, y - post, line * 4, post);
  context.fillStyle = '#735044';
  context.fillRect(x - line, y - post, line * 2, post - line);
  return [[x - line * 2, y - post, line * 4, post], plotTag(context, parts, x, y - post - Math.round(px * .7), px, rule, mark)];
}

function drawProgress(context, x, y, progress) {
  const width = 56;
  context.fillStyle = 'rgba(24,45,43,.84)';
  context.fillRect(x - width / 2, y - 3, width, 6);
  context.fillStyle = '#f5d69a';
  context.fillRect(x - width / 2 + 1, y - 2, Math.max(2, (width - 2) * clamp(progress, 0, 1)), 4);
}

// Status bubbles drawn for the UI audit (07/11/2026); the vector bubble only shows until the PNG has loaded.
const BUBBLE_FILES = Object.freeze({meal: 'environment/bubbles/meal-ready.png', hungry: 'environment/bubbles/hungry.png', heart: 'environment/bubbles/heart-small.png'});

function drawBubble(context, x, y, text, color = '#f5d69a') {
  context.beginPath();
  context.fillStyle = 'rgba(24,45,43,.92)';
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.arc(x, y, 14, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.beginPath();
  context.moveTo(x - 5, y + 11);
  context.lineTo(x - 10, y + 19);
  context.lineTo(x + 1, y + 13);
  context.fillStyle = 'rgba(24,45,43,.92)';
  context.fill();
  context.fillStyle = color;
  context.font = 'bold 10px sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, x, y);
}

function ellipse(context, x, y, radiusX, radiusY, fill, stroke = null, lineWidth = 1) {
  context.beginPath();
  if (typeof context.ellipse === 'function') context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  else context.arc(x, y, Math.max(radiusX, radiusY), 0, Math.PI * 2);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = lineWidth;
    context.stroke();
  }
}

function rectangle(context, x, y, width, height, fill, stroke = null, lineWidth = 1) {
  if (fill) {
    context.fillStyle = fill;
    context.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = lineWidth;
    context.strokeRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
  }
}

function animationAccent(species) {
  let hash = 0;
  for (const character of String(species ?? '')) hash = (hash * 31 + character.codePointAt(0)) >>> 0;
  return ['#b0bd67', '#71934b', '#d6d8bf', '#70a8b6'][hash % 4];
}

function drawPixelHeart(context, x, y, color = '#ed8a45') {
  const originX = Math.round(x);
  const originY = Math.round(y);
  context.fillStyle = color;
  for (const [dx, dy, width] of [[-4, 0, 3], [1, 0, 3], [-6, 3, 12], [-3, 6, 6]]) {
    context.fillRect(originX + dx, originY + dy, width, 3);
  }
}

// Tutorial pointer: a pulsing gold outline plus a pixel arrow bobbing over the plot.
// Reduced motion (clock 0) keeps both still and fully visible.
function drawTutorialFocus(context, corners, clock = 0) {
  const pulse = clock > 0 ? 0.55 + 0.45 * Math.abs(Math.sin(clock / 260)) : 0.9;
  context.save?.();
  context.globalAlpha = pulse;
  context.strokeStyle = '#ffc36b';
  context.lineWidth = 3;
  context.beginPath?.();
  corners.forEach(([x, y], index) => (index ? context.lineTo?.(x, y) : context.moveTo?.(x, y)));
  context.closePath?.();
  context.stroke?.();
  context.globalAlpha = 1;
  const top = corners.reduce((a, b) => (b[1] < a[1] ? b : a));
  const bob = clock > 0 ? [0, -2, -4, -2][Math.floor(clock / 140) % 4] : 0;
  const ax = Math.round(top[0]), ay = Math.round(top[1] - 30 + bob);
  context.fillStyle = '#231f2e';
  context.fillRect?.(ax - 9, ay - 3, 18, 10);
  context.fillRect?.(ax - 5, ay + 7, 10, 4);
  context.fillRect?.(ax - 2, ay + 11, 4, 3);
  context.fillStyle = '#ffc36b';
  context.fillRect?.(ax - 7, ay - 1, 14, 6);
  context.fillRect?.(ax - 4, ay + 5, 8, 4);
  context.fillRect?.(ax - 1, ay + 9, 2, 3);
  context.restore?.();
}

function drawPixelSparkle(context, x, y, color = '#f5d69a', scale = 1) {
  const originX = Math.round(x);
  const originY = Math.round(y);
  const size = Math.max(2, Math.round(scale * 2));
  context.fillStyle = color;
  context.fillRect(originX - size / 2, originY - size * 2, size, size * 2);
  context.fillRect(originX - size * 2, originY - size / 2, size * 2, size);
  context.fillRect(originX + size, originY - size / 2, size * 2, size);
  context.fillRect(originX - size / 2, originY + size, size, size * 2);
}

function drawPixelDrop(context, x, y, color = '#70a8b6') {
  const originX = Math.round(x);
  const originY = Math.round(y);
  context.fillStyle = color;
  context.fillRect(originX, originY, 3, 5);
  context.fillRect(originX - 2, originY + 4, 7, 3);
}

function drawCropBreeze(context, object) {
  const breeze = object.breeze;
  if (!breeze || breeze.intensity <= 0) return;
  const x = Math.round(object.xy[0] + breeze.x * 2);
  const y = Math.round(object.xy[1] - 22 + breeze.y * 2);
  const color = animationAccent(object.species);
  context.fillStyle = color;
  context.fillRect(x + (breeze.phase % 2 ? 7 : -7), y, 2, 2);
  context.fillRect(x + (breeze.phase % 2 ? 11 : -11), y - 5, 2, 2);
}

function drawEatEffect(context, x, y, progress) {
  const step = Math.min(4, Math.floor(progress * 5));
  const bowlX = Math.round(x - 24);
  const bowlY = Math.round(y - 10);
  ellipse(context, bowlX, bowlY, 10, 4, '#a57554', '#4a3042', 1);
  rectangle(context, bowlX - 7, bowlY, 14, 5, '#c97952', '#4a3042', 1);
  context.fillStyle = '#f5d69a';
  for (const [dx, dy] of [[-7, -17], [0, -20], [7, -16]]) {
    const lift = step === 0 ? 0 : step === 1 ? 1 : step === 2 ? 2 : step === 3 ? 1 : 0;
    context.fillRect(bowlX + dx, bowlY + dy - lift, 3, 3);
  }
  if (step % 2 === 1) context.fillRect(bowlX + 11, bowlY - 7, 3, 3);
}

function drawCareEffect(context, x, y, progress, kind = 'care') {
  const step = Math.min(4, Math.floor(progress * 5));
  const lift = [0, 2, 5, 7, 9][step];
  if (kind === 'water') {
    drawPixelDrop(context, x + 11, y - 30 - lift, '#70a8b6');
    drawPixelDrop(context, x - 9, y - 23 - Math.max(0, lift - 2), '#b7dee0');
  } else {
    drawPixelHeart(context, x + 13, y - 38 - lift, '#ed8a45');
    drawPixelHeart(context, x - 14, y - 28 - Math.max(0, lift - 2), '#e07a9e');
    drawPixelSparkle(context, x - 6, y - 42 - Math.max(0, lift - 3), '#f5d69a', 1);
  }
}

function drawClaimEffect(context, x, y, progress) {
  const step = Math.min(3, Math.floor(progress * 4));
  drawPixelSparkle(context, x + 15, y - 40 - step * 2, '#f5d69a', 1 + (step % 2));
  drawPixelSparkle(context, x - 10, y - 30 - step, '#b0bd67', 1);
}

function groundShadow(context, x, y, width = 22) {
  ellipse(context, x, y - 2, width, 5, 'rgba(24,45,43,.36)');
}


export function drawDecoration(context, object, _clock = 0, options = {}) {
  const spec = DECORATION_LAYOUT[object.id];
  if (!spec) throw new Error(`Không có hình trang trí ${String(object.id)}.`);
  const asset = options.asset ?? object.asset ?? earnedDecorArt(object.id, object.facing);
  if (!asset) throw new Error(`Không có asset trang trí ${String(object.id)}.`);
  const image = options.image ?? object.image ?? null;
  const x = object.xy[0];
  const y = object.xy[1];
  if (!image) return false;
  return drawEarnedDecorSprite(context, image, asset, x, y);
}

export function drawKeepsake(context, object, clock = 0, options = {}) {
  const asset=options.asset??KEEPSAKE_ART[object.species],image=options.image;
  if(!asset||!image)return false;
  const x=Math.round(object.xy[0]),y=Math.round(object.xy[1]);
  context.drawImage(image,x-asset.pivotX,y-asset.pivotY);
  if(object.count>1)label(context,`×${object.count}`,x+16,y-32,'#f5d69a','bold 8px monospace');
  return true;
}

function drawHutMotion(context, x, y, clock) {
  if (!(clock > 0)) return;
  const step = Math.floor(clock / 420) % 4;
  const puffs = [
    [-74, -180 - step * 2, 6, 4, '#d6d8bf'],
    [-70 + (step % 2) * 2, -188 - step * 3, 8, 5, '#a6b1ae'],
    [-66 - (step % 2) * 2, -196 - step * 3, 6, 4, 'rgba(214,216,191,.72)'],
  ];
  for (const [dx, dy, w, h, color] of puffs) {
    rectangle(context, x + dx, y + dy, w, h, color);
  }
}

/**
 * Build the local Canvas2D renderer. The map is deliberately data-only so the
 * controller can pan/zoom it without changing any gameplay state.
 */
export async function createGarden(canvas, options = {}) {
  assertMap();
  if (!canvas || typeof canvas.getContext !== 'function') throw new Error('Cần canvas để vẽ Khu vườn Hagrid.');
  const allowMissingAssets = options.allowMissingAssets === true || root.FARM_DEV_KNOWN_NEW_ASSETS_NOT_READY === true;
  const decorAssets = new Map([...(options.decorAssets ?? []),...COMPLETE_SCENERY].map(a=>[a.id,a]));
  withDecorCopies(decorAssets); // copies `<id>~<n>` (a second purchase, contest pieces) draw as their base piece
  // Tải nhẹ (07/12/2026): only the ground waits for the first frame (forest, tiles, props, the sign, the meadow flowers
  // baked into it: that cache is not rebuilt when art lands). Every other sprite loads the first time it is drawn and
  // the frame loop draws it once in, so a garden fetches what it shows instead of the ~580 sprites of every garden.
  const eagerFiles = groundFiles();
  // The six movable pens only: applyLayout appends the fixed «Chuồng mở rộng» to the shared FARM_SCENE after each layout.
  const extensionIds = new Set(EXTENSION_PENS.map((pen) => pen.id));
  const authoredSlots = authoredLayoutScene({...map, pens: asArray(map.pens).filter((pen) => !extensionIds.has(pen.id))});
  if(canvas.dataset)canvas.dataset.creatureSpots=JSON.stringify(map.creatureSpots);
  let graphics=QUALITY[options.quality]||QUALITY.high;
  const resolution=createResolution(canvas,map,{art:HD_ART,enabled:options.hd!==false,pixelRatio:options.pixelRatio,imageUrl:runtimeImageUrl,imagePack:source=>imagePack(source,'hd'),maxDensity:graphics.maxDensity,hdMB:graphics.hdMB,ready:()=>drawnOnce&&loading===0,
    effects:{wither:(copy,mode)=>duty.kit.witherCanvas(copy,mode),coat:(copy,coat)=>kit.recolorCanvas(copy,coat),weather:(copy,season,density)=>weatherizeCanvas(copy,season.kind,season.weather,1,kit,density)}});
  const context=resolution.context;
  const images = new Map();
  const missing = new Set();
  const ImageCtor = canvas.ownerDocument?.defaultView?.Image ?? root.Image;
  if (typeof ImageCtor !== 'function') throw new Error('Không có Image loader cho asset Khu vườn Hagrid.');

  // `loading` counts what the picture on screen waits for: the ground, the winter set, the sprites in view.
  let loading = 0, groundAt = null, drawnOnce = false;
  const IMAGE_TIMEOUT_MS = 15000, ART_WAIT_MS = 1000, RETRY_WAITS = allowMissingAssets ? [0] : [0, 1000, 3000];
  const fetchImage = (file) => new Promise((resolve) => {
    const image = new ImageCtor();
    const timer = setTimeout(() => resolve(false), IMAGE_TIMEOUT_MS); // a hung image counts as lost; if it lands later it is kept
    // In HPVN's opaque sandbox every asset is cross-origin; CORS keeps the canvas readable (toBlob).
    image.crossOrigin = 'anonymous';
    image.onload = () => { clearTimeout(timer); images.set(file, tagArt(image,file)); missing.delete(file); resolve(true); };
    image.onerror = () => { clearTimeout(timer); resolve(false); };
    const pack = imagePack(file), go = () => { image.src = runtimeImageUrl(file); };
    if (pack) pack.then(go); else go();
  });
  // Never rejects: one lost image must not stop the garden (it threw «Không mở được cảnh vườn» before). It is tried again,
  // then simply not drawn; imageFor asks for it again on a later frame.
  async function loadImage(file, waits = RETRY_WAITS, counted = true) {
    if (counted) loading += 1;
    try {
      for (const wait of waits) {
        if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
        if (await fetchImage(file)) return;
      }
      missing.add(file);
    } finally { if (counted) loading -= 1; }
  }
  const requestedFiles = new Set(), outOfView = new Set(), DEFERRED_RETRY_MS = 5000;
  const ground = Promise.all([...eagerFiles].map((file) => loadImage(file)));
  // The snow ground is only built once the winter set is in: ask for it behind the ground's own pack, before the ~0.7 s of
  // set-up below leaves the line idle (Tải nhanh, 24/12/2026).
  // `||`: outside winter the page answers `false`, which `??` let through and no garden opened (ticket #136, 01/01/2027).
  for (const file of options.winterFiles?.() || []) imageFor(file);
  await ground;

  const items = new Map(motion.items.map((item) => [item.id, item]));
  const props = new Map((map.props ?? []).map((item) => [item.id, item]));
  const tiles = new Map((map.tiles ?? []).map((item) => [item.id, item]));
  const grassTile = tiles.get('grass');
  const soilTile = tiles.get('soil');
  const terrainCaches = new Map();
  const plotBorderLayers = new Map();
  const penHabitatLayers = new Map();
  // 25.0 S3: kit = garden-winter.mjs from options.winterKit (import() after the first frame).
  let nightRest=false;
  let activeWeather='clear',activeEvent='none',activeSnowDepth=1,winterArt=false,activeWinter=null,kit=null;
  // Spring sky: spring = garden-spring.mjs or garden-village.mjs from options.springKit; springArt once its pictures are in and the scene wears them.
  const sheet=(w,h)=>makeCanvas(canvas,w,h);
  let spring=null,springArt=false,springWanted=false,springSky=null,springNight=false;
  const springImage=file=>imageFor(springNight?spring.nightFile(file):file);
  const seasonalImages=new Map(),coatImages=new Map();
  // 25.0 S5: a wilted or dried-out crop is its own sprite snapped to a palette ramp (garden-duty-art).
  // Pixel effects read back, so they run on a CPU canvas; the result is copied once onto a GPU canvas, because Safari
  // re-uploads a CPU canvas on every draw (owner's level-9900 garden in snow: ~470 of ~1000 draws a frame, 7–8 fps,
  // iPhone 17 Simulator, 17/11/2026).
  function effectCanvas(source,apply){
    const work=makeCanvas(canvas,source.naturalWidth||source.width,source.naturalHeight||source.height),brush=work.getContext('2d',{willReadFrequently:true});
    brush.imageSmoothingEnabled=false;brush.drawImage(source,0,0);const out=apply(work)||work;
    const shown=makeCanvas(canvas,out.width,out.height),c=shown.getContext?.('2d');if(!c)return out;
    c.drawImage(out,0,0);out.width=out.height=0;return shown;
  }
  const witherImages=new Map();
  function witherImage(file,mode){
    const key=mode+':'+file,source=imageFor(file);
    if(!witherImages.has(key)&&source)witherImages.set(key,tagArt(effectCanvas(source,copy=>duty.kit.witherCanvas(copy,mode)),file,{wither:mode}));
    return witherImages.get(key)??null;
  }
  function coatImage(file,coat){
    const key=coat+':'+file,source=imageFor(file);
    if(!coatImages.has(key)&&source)coatImages.set(key,tagArt(effectCanvas(source,copy=>kit.recolorCanvas(copy,coat)),file,{coat}));
    return coatImages.get(key)??null;
  }
  const winterFile=file=>winterArt&&images.has(kit.WINTER_ART[file])?kit.WINTER_ART[file]:springArt&&spring.SWAP[file]||null;
  function seasonalImage(file,kind,coat=null){
    const source=coat?coatImage(file,coat):imageFor(file);if(activeWeather==='clear'||!source)return source;
    const key=kind+':'+(coat||'')+':'+file;if(seasonalImages.has(key))return seasonalImages.get(key);
    const result=effectCanvas(source,copy=>weatherizeCanvas(copy,kind,activeWeather,1,kit));seasonalImages.set(key,tagArt(result,file,{...source[ART_SOURCE],season:{kind,weather:activeWeather,cap:Boolean(kit)}}));return result;
  }
  let terrainStageId = null;
  let terrainLayoutKey = '';
  let boundaryStageId = null;
  let boundaryFence = [];
  let currentStage = gardenStage({}, map);
  let fireCache = null; // «Đốt vườn» flame spots for the current stage
  let tiredPlots = new Set();
  let skillMarks = null; // Season 2 garden-skills-ui sceneMarks: { pens: species → icons, plots: index → icon }
  let duty = null; // 25.0 S5 options.duty: {wilt: Set, dead: Map, sick: Set, gnomes: [plot], kit: garden-duty-art} ('plot:slot' keys)
  let friends = null; // 25.0 S6 garden-friends.mjs
  let xmasKit = null; // 25.0 S7 garden-xmas.mjs
  let said = {}; // {id, text, until}: the last tapped gia tinh or friend's line

  function layoutCacheKey() {
    return JSON.stringify([
      ...(map.plots ?? []).map((plot) => [plot.col, plot.row, plot.width, plot.height]),
      ...(map.pens ?? []).map((pen) => [pen.col, pen.row, pen.width, pen.height]),
    ]);
  }

  // Code-drawn layers (fences, pen ground, plot borders) render at the surface density so their drawers can step per
  // device pixel; drawLayer puts one back at its logical size. At density 1 both are the plain 1× canvas.
  function denseLayer(width, height) {
    const d = resolution.layer(), layer = makeCanvas(canvas, Math.round(width * d), Math.round(height * d)), brush = layer.getContext('2d');
    brush.setTransform?.(d, 0, 0, d, 0, 0);
    brush.imageSmoothingEnabled = false;
    layer.logicalSize = [width, height];
    return [layer, brush];
  }
  function drawLayer(target, layer, left, top) {
    const [width, height] = layer.logicalSize ?? [layer.width, layer.height];
    target.drawImage(layer, left, top, width, height);
  }

  const fenceKey = (stage) => stageKey(stage) + (springArt ? ':spring-' + spring.PLACE : '') + (resolution.layer() > 1 ? `@${resolution.layer()}:${activeWeather}:${activeEvent}` : '');
  function rebuildBoundaryFence(stage) {
    const baked = resolution.layer() > 1;
    boundaryFence = createBoundaryFence(map, stageBoundary(stage, {fence: true}), fenceOpenings(stage)).map((piece) => {
      const [padX, padY, extraX, extraY] = springArt ? spring.fenceBox(piece) : piece.gate ? [40, 80, 80, 108] : [6, 51, 14, 58];
      const left = Math.floor(Math.min(piece.a[0], piece.b[0]) - padX);
      const top = Math.floor(Math.min(piece.a[1], piece.b[1]) - padY);
      const [layer, brush] = denseLayer(Math.ceil(Math.abs(piece.a[0] - piece.b[0])) + extraX, Math.ceil(Math.abs(piece.a[1] - piece.b[1])) + extraY);
      const local = {...piece, a: [piece.a[0] - left, piece.a[1] - top], b: [piece.b[0] - left, piece.b[1] - top]};
      if (springArt) spring.drawFence(brush, local, imageFor); else drawBoundaryFence(brush, local);
      // HD: snow and garland rope step per device pixel, too many rects for every frame, so they live in the layer.
      if (baked) drawSeasonalFence(brush, local, activeWeather, activeEvent, 0, 'static');
      return {...piece, layer, left, top, baked};
    });
  }

  const stageKey = (stage) => `${stage.id}${stage.pond ? ':pond' : ''}${stage.layoutMap ? ':' + stage.layoutMap : ''}`; // the Bờ hồ land and the map change the ground and fence
  function prepareStage(stage) {
    const nextLayoutKey = layoutCacheKey();
    if (terrainStageId !== stageKey(stage) || terrainLayoutKey !== nextLayoutKey) {
      // Keep only the current stage's full-size canvases alive. A level-up can
      // happen repeatedly in one session, so retaining every prior layer
      // would grow memory with each transition.
      terrainCaches.clear();
      terrainStageId = stageKey(stage);
      terrainLayoutKey = nextLayoutKey;
    }
    if (boundaryStageId !== fenceKey(stage)) {
      rebuildBoundaryFence(stage);
      boundaryStageId = fenceKey(stage);
    }
  }
  const animation = createAnimationRuntime();

  let elfList = []; // last drawn gia tinh, for taps
  const elfCheers = {};
  // 28×36 pixel bubble centred on x, its bottom-left tail just over the creature's head at `top`.
  function statusBubble(kind, x, top, text, color) {
    const image = imageFor(BUBBLE_FILES[kind]);
    if (image) context.drawImage(image, Math.round(x - 14), Math.round(top - 37));
    else drawBubble(context, x, top - 20, text, color);
  }
  function imageFor(file, counted = true) {
    if (images.has(file)) return images.get(file);
    if (!requestedFiles.has(file)) {
      requestedFiles.add(file);
      outOfView.delete(file);
      // A dropped fetch must not leave the art missing until reload: a later frame asks again.
      loadImage(file, [0], counted).then(() => { if (!images.has(file)) setTimeout(() => requestedFiles.delete(file), DEFERRED_RETRY_MS); });
    }
    return null;
  }

  // Reuse the exact scenic ground beyond the canvas so pan/zoom never reveals
  // an empty edge. Trees remain separate depth-ordered objects, never a tile
  // clipped through the playable boundary.
  const scenicBackdrop=makeCanvas(canvas,map.width,map.height),backdropBrush=scenicBackdrop.getContext('2d');
  backdropBrush.imageSmoothingEnabled=false;
  drawScenicBackdrop(backdropBrush,map.width,map.height,{grassImage:imageFor(grassTile.file)});

  function loadedSize(asset) {
    const image = imageFor(asset.file);
    return {
      width: finite(image?.naturalWidth || image?.width, asset.width),
      height: finite(image?.naturalHeight || image?.height, asset.height),
    };
  }

  const forestAssetSizes = Object.fromEntries(FOREST_ASSETS.map((asset) => [asset.id, loadedSize(asset)]));
  // Trees may overlap the scenic meadow, but never the fenced usable area.
  const forestScene={...map, terrainExtensions:[
    {col:-1,row:-1,width:35,height:30}, {col:-5,row:-1,width:5,height:11},
  ]};
  const forest = createForestSurround(forestScene, {assetSizes: forestAssetSizes});
  const forestAssets = new Map(FOREST_ASSETS.map((asset) => {
    const size = forestAssetSizes[asset.id];
    const image = imageFor(asset.file);
    const width = finite(image?.naturalWidth || image?.width, size.width);
    const height = finite(image?.naturalHeight || image?.height, size.height);
    return [asset.id, {
      ...asset,
      width,
      height,
      pivotX: finite(asset.pivotX, width / 2),
      pivotY: finite(asset.pivotY, height),
    }];
  }));
  const forestDrawOrder = forest.placements.slice().sort((left,right)=>left.y-right.y||left.x-right.x);

  // Reuse the approved tree pixels with a cool forest tint; sprites stay immutable. The copy keeps its source's art tag
  // (+ the tint) so the dense ground layer swaps it for the HD tree with the same tint.
  function paintForest(copy,source,tint){
    const brush=copy.getContext('2d');brush.clearRect(0,0,copy.width,copy.height);brush.imageSmoothingEnabled=false;if(!source)return copy;brush.drawImage(source,0,0);
    if(tint){brush.globalCompositeOperation='source-atop';brush.fillStyle=tint;brush.fillRect(0,0,copy.width,copy.height);brush.globalCompositeOperation='source-over';}
    const tag=source[ART_SOURCE];return tag?tagArt(copy,tag.file,{...tag,...(tint?{tint}:{})}):copy;
  }
  const forestImages=new Map(FOREST_ASSETS.map(asset=>{
    const size=forestAssetSizes[asset.id];
    return [asset.id,paintForest(makeCanvas(canvas,size.width,size.height),imageFor(asset.file),'rgba(9,29,31,.24)')];
  }));
  // Portrait screens can see beyond the world canvas. Extend the forest there,
  // wrapping trees across the tile edges so the backdrop has no cut canopies.
  const forestBackdrop=makeCanvas(canvas,map.width,map.height),back=forestBackdrop.getContext('2d',{willReadFrequently:true});
  const westBackdrop=makeCanvas(canvas,map.width,map.height),westBack=westBackdrop.getContext('2d');
  back.imageSmoothingEnabled=false;back.drawImage(scenicBackdrop,0,0);
  westBack.imageSmoothingEnabled=false;westBack.drawImage(scenicBackdrop,0,0);
  const backdropBoundary=stageBoundary({...EDGE_STAGE,pond:true});
  const backgroundTrail=backdropExitTrail(map),seamY=map.height*.82;
  drawExitTrail(westBack,[[map.width+32,seamY],...backgroundTrail],{taperEnd:true});
  const westClearTrail=[[map.width+32,seamY],...backgroundTrail.slice(0,Math.ceil(backgroundTrail.length*.82))];
  const seamTrails=[forestExitTrail(map,EDGE_STAGE.bottom),westClearTrail.map(([x,y])=>[x-map.width,y])];
  const wallpaper=canopyWallpaper(map,forestAssetSizes,backdropBoundary,seamTrails).map(tree=>({...tree,img:forestImages.get(tree.id)}));
  for(const tree of wallpaper){
    drawCanopy(back,tree);
    if(!overlapsTrail(tree.rect,westClearTrail)&&!overlapsTrail({left:tree.rect.left-map.width,top:tree.rect.top,right:tree.rect.right-map.width,bottom:tree.rect.bottom},[[0,seamY],[80,seamY]]))drawCanopy(westBack,tree);
  }
  function drawCanopy(target,{img,rect,w,h,flip}){
    target.save();target.translate(rect.left+(flip?w:0),rect.top);if(flip)target.scale(-1,1);
    target.drawImage(img,0,0,w,h);target.restore();
  }
  let backdropRevision=0,backdropUrls=[],backdropScene=null,backdropLightKey='',firstFrameDrawn;
  const afterFirstFrame=new Promise(resolve=>{firstFrameDrawn=resolve;});
  function syncBackdropLighting(atmosphere,weather,event,winter,spring){
    const surface=canvas.parentElement,key=[atmosphere,weather,event,winter,spring].join(':');if(!surface?.style||key===backdropLightKey)return;
    backdropLightKey=key;
    const tints=backdropTints({atmosphere,weather,eventTint:event&&event!=='none'?eventConfig(event).tint:null,winter,spring});
    surface.style.backgroundImage=tints.map(tint=>`linear-gradient(${tint},${tint})`).join(',')+',var(--spring-moon,none),var(--scenic-ground,none)';
  }
  function publishBackdrop(){
    const surface=canvas.parentElement;if(!surface?.style)return;
    const revision=++backdropRevision,scene=springArt?spring:null;
    // Ticket #161: another scene's tiles never stay around this one; its plain sky or ground shows until its own are in.
    if(scene!==backdropScene){backdropScene=scene;surface.style.setProperty('--scenic-ground','none');}
    surface.style.backgroundColor=springArt?spring.skyColor(springNight):activeWeather==='snow'?'#a6b1ae':activeWeather==='autumn'?'#735044':'#142620';
    surface.style.backgroundRepeat='no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, repeat';
    // In spring the western tile tucks 1 px under the map: rounding left a hairline of bright sky across the path.
    const size=`calc(${map.width}px * var(--forest-scale,1)) calc(${map.height}px * var(--forest-scale,1))`;
    const moon=springNight?spring.moonBox(imageFor):{x:0,y:0,w:0,h:0},scaled=n=>`calc(${n}px * var(--forest-scale,1))`;
    surface.style.setProperty('--spring-moon',moon.src?`url("${moon.src}")`:'none');
    surface.style.backgroundSize=`100% 100%,100% 100%,100% 100%,100% 100%,${scaled(moon.w)} ${scaled(moon.h)},`+size+','+size;
    surface.style.backgroundPosition=`0 0,0 0,0 0,0 0,calc(var(--forest-x,0px) + ${moon.x}px * var(--forest-scale,1)) calc(var(--forest-y,0px) + ${moon.y}px * var(--forest-scale,1)),calc(var(--forest-x,0px) - ${map.width}px * var(--forest-scale,1)${springArt?' + 1px':''}) var(--forest-y,0px), var(--forest-x,0px) var(--forest-y,0px)`;
    if(typeof forestBackdrop.toBlob!=='function')return;
    const toUrl=source=>new Promise(resolve=>source.toBlob(blob=>resolve(blob?URL.createObjectURL(blob):null),'image/webp',.9));
    // The painted day sky is its own page tile: the bytes already here, not a second encode. A plain CSS url would download it again, so that is only for when the copy fails.
    const skyCopy=src=>fetch(src,{cache:'force-cache'}).then(r=>r.ok?r.blob():Promise.reject()).then(blob=>URL.createObjectURL(blob)).catch(()=>src);
    // Two 2560×1440 WebP encodes: after the first frame is on screen, not before it (tải nhẹ 07/12/2026).
    afterFirstFrame.then(()=>new Promise(resolve=>setTimeout(resolve,0))).then(()=>revision===backdropRevision?Promise.all([toUrl(westBackdrop),springArt&&!springNight?skyCopy(springSky.src):toUrl(forestBackdrop)]):null).then(urls=>{
      if(!urls)return;
      if(revision!==backdropRevision){urls.filter(Boolean).forEach(url=>URL.revokeObjectURL(url));return;}
      if(urls[1]){ // without the western tile only the path outside the map is missing
        surface.style.setProperty('--spring-night',springNight?'transparent':'');surface.style.setProperty('--scenic-ground',urls.map(url=>url?`url("${url}")`:'none').join(', '));
        backdropUrls.forEach(url=>URL.revokeObjectURL(url));backdropUrls=urls.filter(Boolean);
        // The page shows the encoded copies: free the two world-size canvases (~29 MB) until the weather redraws them.
        for(const copy of [westBackdrop,forestBackdrop])copy.width=copy.height=0;
      }else urls.filter(Boolean).forEach(url=>URL.revokeObjectURL(url));
    });
  }
  publishBackdrop();
  function prepareWeather(weather,depth=1,winter=false,bloom=false,night=false){
    const petals=bloom?spring.springFiles(night):[];for(const file of petals)imageFor(file);
    // Day and night have their own pictures; until the other set is in, the scene keeps the one it wears.
    const ready=bloom&&petals.every(file=>images.has(file)),dressed=ready||bloom&&springArt,dark=ready?night:dressed&&springNight;springWanted=bloom;
    if(winter)for(const file of kit.WINTER_FILES)imageFor(file);
    const art=winter&&kit.WINTER_FILES.every(file=>images.has(file));winterWanted=winter;
    if(weather===activeWeather&&depth===activeSnowDepth&&art===winterArt&&dressed===springArt&&dark===springNight)return;springArt=dressed;springNight=dark;
    activeWeather=weather;activeSnowDepth=depth;winterArt=art;seasonalImages.clear();terrainCaches.clear();
    // Bound memory to the current season. Never retain four world-size caches.
    for(const asset of FOREST_ASSETS){
      const source=winterFile(asset.file)?imageFor(winterFile(asset.file)):seasonalImage(asset.file,'tree');
      paintForest(forestImages.get(asset.id),source,weather==='clear'?'rgba(9,29,31,.24)':null);
    }
    for(const tree of wallpaper)tree.img=forestImages.get(tree.id);
    for(const [copy,brush] of [[forestBackdrop,back],[westBackdrop,westBack]])if(copy.width!==map.width){copy.width=map.width;copy.height=map.height;brush.imageSmoothingEnabled=false;}
    if(springArt){dressSpring();publishBackdrop();return;}
    springSky=null;
    back.clearRect(0,0,map.width,map.height);back.drawImage(scenicBackdrop,0,0);
    weatherizeCanvas(forestBackdrop,'ground',weather,depth,kit);
    westBack.clearRect(0,0,map.width,map.height);westBack.drawImage(forestBackdrop,0,0);
    drawExitTrail(westBack,[[map.width+32,seamY],...backgroundTrail],{taperEnd:true});
    for(const tree of wallpaper){
      drawCanopy(back,tree);
      if(!overlapsTrail(tree.rect,westClearTrail)&&!overlapsTrail({left:tree.rect.left-map.width,top:tree.rect.top,right:tree.rect.right-map.width,bottom:tree.rect.bottom},[[0,seamY],[80,seamY]]))drawCanopy(westBack,tree);
    }
    publishBackdrop();
  }

  // The two page tiles in spring: the painted sea of clouds; the western one carries the path.
  function dressSpring(){
    springSky=springImage(spring.SPRING_TILE);
    const ridge=[[map.width+32,seamY],...backgroundTrail];
    if(springNight)back.drawImage(springSky,0,0);else forestBackdrop.width=forestBackdrop.height=0;
    westBack.drawImage(springSky,0,0);
    spring.drawRidge(westBack,ridge,springImage,map.width,map.height,sheet);drawExitTrail(westBack,ridge,{taperEnd:true,...spring.SPRING_TRAIL});spring.drawShrine(westBack,backgroundTrail,imageFor,0);
    // The night tiles carry their own tint (publishBackdrop clears the page's), so the lanterns on them burn as bright as those on the map.
    if(springNight){for(const brush of [back,westBack]){brush.fillStyle=SPRING_NIGHT_TINT;brush.fillRect(0,0,map.width,map.height);}spring.drawLamps(westBack,imageFor,spring.lampSpots(backgroundTrail,0,map.width));}
  }

  function drawTile(target, tile, col, row, scale = 1) {
    if (!tile) return;
    const [x, y] = iso(col, row);
    const image = imageFor(tile.file);
    if (image) target.drawImage(image, Math.round(x-tileWidth()*scale/2),Math.round(y-tileHeight()*scale/2),Math.round(tileWidth()*scale),Math.round(tileHeight()*scale));
    else drawDiamond(target,x,y,'#24483f','#b49a66',map,scale);
  }

  // Tải nhanh (24/12/2026): a sprite outside the screen waits until the ones in view are in (`outOfView`, released at the
  // end of render()), or until a pan brings it in.
  function inView(asset, x, y) {
    if (!context.getTransform?.()) return true;
    const size = {width: finite(asset.width, 64), height: finite(asset.height, 64)}, view = canvas.ownerDocument?.defaultView;
    return visibleDraw(context, canvas, [x - finite(asset.pivotX, 0), y - finite(asset.pivotY, 0)], size, {width: view?.innerWidth || 1280, height: view?.innerHeight || 800});
  }

  function drawAssetTo(target, asset, x, y, breeze = null, actorMotion = null, flipX = false) {
    if (!asset) return;
    const original = frameFile(asset), snowFile = winterFile(original), file = snowFile || original;
    if (target === context && !images.has(file) && !requestedFiles.has(file) && !inView(asset, x, y)) { outOfView.add(file); return; }
    // Outdoor creatures share native, frame-following snow; fire creatures keep noSnowCap.
    const kind = snowFile ? null : asset.seasonalKind || (activeWeather === 'snow' && !asset.noSnowCap ? 'cap' : null);
    const image = asset.wither ? witherImage(file, asset.wither) : kind ? seasonalImage(file,kind,asset.coat) : asset.coat ? coatImage(file, asset.coat) : imageFor(file);
    if (image) {
      const left = Math.round(x - finite(asset.pivotX, 0));
      const top = Math.round(y - finite(asset.pivotY, 0));
      const height = image.naturalHeight || image.height || finite(asset.height, 64);
      const width = image.naturalWidth || image.width || finite(asset.width, 64);
      const offsetX = actorMotion?.swayX || 0;
      const offsetY = actorMotion?.bobY || 0;
      if(asset.atlasRect){const r=asset.atlasRect;target.drawImage(image,r.x,r.y,r.w,r.h,left+offsetX,top+offsetY,r.w,r.h);return;}
      if (breeze?.intensity) {
        // Move foliage only; the lower stem/root stays on its authored anchor.
        const bounds = asset.bounds ?? {y: 0, h: height};
        const split = Math.max(1, Math.min(height - 1, Math.round(bounds.y + bounds.h * 0.65)));
        target.drawImage(image, 0, 0, width, split, left + (breeze.x || 0), top, width, split);
        target.drawImage(image, 0, split, width, height - split, left, top + split, width, height - split);
        return;
      }
      if (flipX && target.save && target.translate && target.scale) {
        target.save();
        target.translate(Math.round(x * 2), 0);
        target.scale(-1, 1);
        target.drawImage(image, left - offsetX, top + offsetY);
        target.restore();
        return;
      }
      target.drawImage(image, left + offsetX, top + offsetY);
      return;
    }
    if (!allowMissingAssets || !missing.has(file)) return; // still loading: the next frame draws it
    // Development diagnostic (allowMissingAssets): art the data names but the folder lacks.
    target.save?.();
    target.strokeStyle = '#e07a9e';
    target.setLineDash?.([4, 3]);
    target.strokeRect(x - 24, y - 48, 48, 48);
    target.setLineDash?.([]);
    target.fillStyle = '#e07a9e';
    target.font = 'bold 9px monospace';
    target.textAlign = 'center';
    target.fillText('ASSET?', x, y - 26);
    target.restore?.();
  }

  function outsideActiveStage(rect,stage){
    return forestRectOutsideBoundary(rect,map,stageBoundary(stage));
  }

  function drawForestLayer(target,trail,stage) {
    const westEdgeTrail=westClearTrail.map(([x,y])=>[x-map.width,y]);
    if(!springArt)for(const tree of wallpaper)if(outsideActiveStage(tree.rect,stage)&&!overlapsTrail(tree.rect,trail)&&!overlapsTrail(tree.rect,westEdgeTrail)){
      drawCanopy(target,tree);
    }
    if(springArt)return;
    for (const placement of forestDrawOrder) {
      if(!canopyInsideWorld(placement.rect,map)||!outsideActiveStage(placement.rect,stage)||overlapsTrail(placement.rect,trail))continue;
      const asset = forestAssets.get(placement.assetId);
      if (!asset) continue;
      target.save?.();
      target.globalAlpha = finite(placement.opacity, 1);
      const scale=placement.scale??1,image=forestImages.get(placement.assetId);
      if(image)target.drawImage(image,Math.round(placement.rect.left),Math.round(placement.rect.top),Math.round(asset.width*scale),Math.round(asset.height*scale));
      target.restore?.();
    }
  }

  // The unfenced Bờ hồ meadow (garden-growth POND_LAND) ends in trees, not a straight grass line: a loose row just
  // outside its west, north and east edges, behind everything on the meadow (it is terrain).
  function drawMeadowEdge(target) {
    pondMeadowTrees().map(({col,row,id,scale:k,flip}) => {
      const asset = forestAssets.get(id), [x,y] = iso(col,row);
      const w = Math.round(asset.width * k), ht = Math.round(asset.height * k);
      return {img: forestImages.get(asset.id), rect: {left: Math.round(x - w / 2), top: Math.round(y - ht), right: Math.round(x + w / 2), bottom: Math.round(y)}, w, h: ht, flip};
    }).filter(tree=>canopyInsideWorld(tree.rect,map)).sort((a, b) => a.rect.bottom - b.rect.bottom).forEach((tree) => tree.img && drawCanopy(target, tree));
  }

  function drawFutureGrovesLayer(target, stage,trail) {
    const placements=futureGroves(map, stage).map((placement,index)=>{
      const h=((index+1)*2654435761)>>>0,u=(h&1023)/1023,v=((h>>>10)&1023)/1023;
      const dc=(u-.5)*1.1,dr=(v-.5)*1.1;
      const col=stageContains(stage,placement.col+dc,placement.row+dr)?placement.col:placement.col+dc;
      const row=stageContains(stage,placement.col+dc,placement.row+dr)?placement.row:placement.row+dr;
      const [x,y]=iso(col,row),scale=nativePixelScale(.78+((h>>>20)&255)/255*.64),flip=((h>>>8)&1)===1;
      return {...placement,x,y,scale,flip};
    }).sort((a,b)=>a.y-b.y||a.x-b.x);
    for (const placement of placements) {
      const asset = forestAssets.get(placement.assetId);
      if (!asset) continue;
      const w=Math.round(asset.width*placement.scale),h=Math.round(asset.height*placement.scale);
      const rect={left:Math.round(placement.x-w/2),top:Math.round(placement.y-h),right:Math.round(placement.x+w/2),bottom:Math.round(placement.y)};
      if(!canopyInsideWorld(rect,map)||!outsideActiveStage(rect,stage)||overlapsTrail(rect,trail))continue;
      const img=forestImages.get(placement.assetId);
      if(img)drawCanopy(target,{img,rect,w,h,flip:placement.flip});
      else drawAssetTo(target, asset, placement.x, placement.y);
    }
  }

  function buildTerrainCache(withGrid, withForest, stage) {
    // The ground follows the render density (logical coordinates unchanged) and swaps its art for HD, rebuilding once
    // the HD images it asked for arrive. A device that cannot allocate the dense layer gets the 1× one.
    // Safari (owner 16/11/2026, snow froze an iPhone 17 for ~37 s a build): its default canvas is GPU-backed, where the
    // ground's ~1M fillRects and the snow pass's getImageData crawl. Build on a CPU canvas (willReadFrequently), then
    // copy the finished ground once into a GPU canvas, because a CPU canvas drawn every frame re-uploads every frame.
    const readable = {willReadFrequently: true};
    let layerDensity = resolution.layer(), cachedCanvas = makeCanvas(canvas, Math.round(map.width * layerDensity), Math.round(map.height * layerDensity));
    let cachedContext = cachedCanvas.getContext('2d', readable);
    if (!cachedContext && layerDensity > 1) {
      layerDensity = 1; cachedCanvas = makeCanvas(canvas, map.width, map.height); cachedContext = cachedCanvas.getContext('2d', readable);
    }
    // One sharpening rebuild per ground, run when the camera is not being dragged (the build blocks the main thread).
    const built = buildingKey;
    resolution.adopt(cachedContext, sharpening ? null : () => { sharpenDue = built; });
    sharpening = false;
    cachedContext.setTransform?.(layerDensity, 0, 0, layerDensity, 0, 0);
    cachedContext.imageSmoothingEnabled = false;
    if (withForest) {
      drawScenicTerrain(cachedContext, {...map, farmBoundary: pondMeadowOutline(stage,springArt)}, {grassImage: imageFor(grassTile.file),backdrop:springArt?springSky:scenicBackdrop});
      if(springArt)spring.drawRim(cachedContext,springRim(stage),springImage,map.width,map.height,sheet,springNight);
    } else {
      cachedContext.fillStyle = '#142620';
      cachedContext.fillRect(0, 0, map.width, map.height);
    }
    const paths={...map,stageBottom:stage?.bottom,pondPath:Boolean(stage?.pond),edgePath:stage?.id===8},fullSpring=springArt&&stage?.bottom===33.5; // the gate step stands at the full garden's gate
    clipToStage(cachedContext, stage, map, () => {
      drawNaturalMeadow(cachedContext, pondMeadowMap(map,stage), {grid: withGrid, grassImage: imageFor(grassTile.file)});
      cachedContext.save();cachedContext.fillStyle=springArt?'rgba(206,232,120,.3)':'rgba(15,40,38,.14)';cachedContext.fillRect(0,0,map.width,map.height);cachedContext.restore();
      if(springArt)spring.drawRoad(cachedContext,map,fullSpring&&map.layoutMap==='l'?[...spring.SPRING_ROAD,...pathSegments(paths).slice(4)]:pathSegments(paths),sheet); // «Chữ L» at full size: its own four lanes, then the pond and forest-edge paths
      else drawGardenPathDetails(cachedContext,paths);
      if (withForest) drawMeadowDetails(cachedContext, {...map, stageBottom: stage?.bottom}, [...map.plots.map(p=>plotPhysicalBounds(p)), ...decorationPlacements(map), ...keepsakePlacements(map)], (x,y,index) => {
        const frame=items.get(index%2?'clover':'daisy')?.frames?.[3] ?? items.get('daisy')?.frames?.[3];
        const image=frame && imageFor(frame.file);
        if (!image) return;
        for(const [dx,dy] of [[-10,0],[12,4]]) {
          const scale=.55;
          cachedContext.drawImage(image, Math.round(x+dx-frame.pivotX*scale),Math.round(y+dy-frame.pivotY*scale),Math.round(frame.width*scale),Math.round(frame.height*scale));
        }
      });
    });
    // Ground snow on the GPU, same pixels: Chrome ~1 s → ~50 ms. Safari (GestureEvent: every iOS browser) keeps the CPU
    // loop, measured faster there (iPhone 17 Simulator, 16/11/2026). ponytail: re-measure on a real iPhone if Safari lags.
    if(springArt)clipToStage(cachedContext,stage,map,()=>spring.drawFallenPetals(cachedContext,map.width,map.height));
    weatherizeCanvas(cachedCanvas,'ground',activeWeather,activeSnowDepth,kit,layerDensity,typeof GestureEvent==='undefined');
    if(withForest){drawCottageGround(cachedContext,{iso,weatherMode:activeWeather});drawPumpkinYardGround(cachedContext,{iso,weatherMode:activeWeather});}
    if (withForest) {
      // Existing perimeter placements and the stage's unopened grove both
      // live on the forest floor, outside the clipped active meadow.
      const fence=createBoundaryFence(map,stageBoundary(stage,{fence:true}),fenceOpenings(stage)),gate=fence.find(piece=>piece.gate);
      const trail=forestExitTrail(map,gate?.cellA[1]??stage.bottom);
      if(springArt)spring.drawRidge(cachedContext,[...trail,[-32,seamY]],springImage,map.width,map.height,sheet,farmSignShown?exitSignFrame(trail):null);
      drawExitTrail(cachedContext,[...trail,[-32,seamY]],{sign:farmSignShown&&!springArt,signImage:imageFor(FARM_SIGN_ART.file),...(springArt&&spring.SPRING_TRAIL)});
      if(springArt&&farmSignShown)spring.drawSign(cachedContext,exitSignFrame(trail),imageFor);
      if(springArt){if(fullSpring){spring.drawRoad(cachedContext,map,spring.GATE_ROAD,sheet);spring.drawRoad(cachedContext,map,spring.GATE_STEP,sheet,true);}spring.drawShrine(cachedContext,trail,imageFor);}
      drawForestLayer(cachedContext,trail,stage);
      if(!springArt){if(stage.pond)drawMeadowEdge(cachedContext);drawFutureGrovesLayer(cachedContext,stage,trail);}
    }
    const shown = makeCanvas(canvas, cachedCanvas.width, cachedCanvas.height), shownContext = shown.getContext('2d');
    if (!shownContext) return cachedCanvas;
    shownContext.drawImage(cachedCanvas, 0, 0);
    cachedCanvas.width = cachedCanvas.height = 0;
    return shown;
  }

  // Night statues are re-lit above the tint. Replaying the sprite over the finished scene covered whatever stands in
  // front (owner 16/11/2026: «Quầy bia bơ» under «Tượng Dobby Hắc Ám»), so the lit copy is the statue as the scene draws
  // it (HD, snow cap) minus the sprites in front of it.
  const statueCopies = new Map();
  function litStatues(objects, clock) {
    const out = [], d = Math.max(1, canvas.width / map.width);
    objects.forEach((object, index) => {
      const glow = kit.statueGlow(object, clock), b = glow && ((object.facing === 'right' && glow.rightBounds) || glow.bounds);
      if (!b) return;
      const box = {l: Math.floor(object.xy[0] - glow.pivotX + b.x), t: Math.floor(object.xy[1] - glow.pivotY + b.y), w: Math.ceil(b.w) + 1, h: Math.ceil(b.h) + 1};
      const fronts = objects.slice(index + 1).filter((front) => {
        // Creatures carry no `bounds`: their whole frame counts (else the lit copy covered a Vong mã in front, 17/11/2026).
        const a = front.asset, fb = a && ((front.facing === 'right' && a.rightBounds) || a.bounds || (a.width && a.height && {x: 0, y: 0, w: a.width, h: a.height}));
        // Only sprites can be cut out: the pond draws itself and has no file (a statue behind it threw «Thiếu asset đã nạp: undefined» every night frame, 18/11/2026).
        if (!fb || !Array.isArray(front.xy) || !frameFile(a)) return false;
        const l = front.xy[0] - a.pivotX + fb.x, t = front.xy[1] - a.pivotY + fb.y;
        return !(l >= box.l + box.w || l + fb.w <= box.l || t >= box.t + box.h || t + fb.h <= box.t);
      });
      // Night lag (owner 16/11/2026): reading the main canvas back and reallocating the copy cost ~4 ms a statue every
      // draw. The copy only changes with the statue's frame, its place, the density, the weather or what stands in front.
      const cell = (a) => `${frameFile(a)}@${a.atlasRect?.x ?? ''},${a.atlasRect?.y ?? ''}`;
      const key = [cell(glow), glow.bobY || 0, glow.swayX || 0, box.l, box.t, box.w, box.h, d, activeWeather,
        ...fronts.map((f) => `${cell(f.asset)}:${f.xy}:${f.drift || 0}:${f.hop || 0}:${f.motion?.swayX || 0}:${f.motion?.bobY || 0}:${f.facing}`)].join('|');
      const id = object.id + ':' + object.slot;
      let copy = statueCopies.get(id);
      if (!copy) {
        const made = makeCanvas(canvas, 1, 1), sc = made.getContext('2d');
        statueCopies.set(id, copy = {lit: made, key: '', hdWaiting: sc && resolution.side ? resolution.side(sc) : () => false});
      }
      const lit = copy.lit;
      if (copy.key !== key) {
        const w = Math.round(box.w * d), h = Math.round(box.h * d);
        if (lit.width !== w || lit.height !== h) { lit.width = w; lit.height = h; }
        const c = lit.getContext('2d'); if (!c) return;
        // The statue as the scene draws it (same frame, HD and snow cap), never a read-back of the main canvas: Safari
        // stalls the GPU on every read-back, a jank on each statue frame while panning (iPhone 17 Simulator, 16/11/2026).
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false; c.clearRect(0, 0, w, h);
        c.setTransform(d, 0, 0, d, -box.l * d, -box.t * d);
        drawAssetTo(c, {...glow, noSnowCap: object.asset?.noSnowCap}, object.xy[0], object.xy[1]);
        c.globalCompositeOperation = 'destination-out';
        for (const front of fronts) drawAssetTo(c, front.asset, front.xy[0] + (front.drift || 0), front.xy[1] + (front.hop || 0), null, front.motion, front.facing === 'right' && !front.authoredFacing);
        // Drawn again next frame until its HD art is in, then kept.
        copy.key = copy.hdWaiting() ? '' : key;
      }
      out.push({object, glow, lit, box});
    });
    return out;
  }
  // A ground built once is stored on the device (ground-store.mjs) and later visits decode it off the main thread. While
  // that lookup runs the previous ground stays on screen (on entry: the plain backdrop fill for a few frames).
  // No IndexedDB (tests, old browsers) or no runtime SOURCE.json (the source demos): build as before, never wait.
  let groundStoreOff = typeof indexedDB === 'undefined' || typeof createImageBitmap !== 'function';
  const groundStoreReady = groundStoreOff ? Promise.resolve(null) : fetch(new URL('./SOURCE.json', import.meta.url), {cache: 'no-cache'})
    .then((r) => (r.ok ? r.json() : null)).then((source) => groundStore(source?.commit, options.groundHost)).catch(() => null)
    .then((store) => { if (!store) groundStoreOff = true; return store; });
  const groundLookups = new Map();
  const clipToStage = (context, stage, scene, draw) => clipToScenicStage(context, stage, scene, draw, springArt);
  const springRim = (stage) => pondMeadowOutline(stage,true).map(([col, row]) => iso(col, row));
  let farmSignShown = true; // Settings «Tên vườn» (21/11/2026): the «Trang trại của Hagrid» sign is baked into the ground.
  let shownTerrain = null, winterWanted = false, winterAsked = null, springAsked = null, sharpenDue = '', sharpening = false, buildingKey = '';
  const WINTER_WAIT_MS = 3000;
  function terrainCache(withGrid, withForest) {
    if (springWanted && !springArt && performance.now() - (springAsked ??= performance.now()) < WINTER_WAIT_MS) return shownTerrain;
    const key = `${stageKey(currentStage)}:${activeWeather}${springArt ? `:spring-${spring.PLACE}${springNight ? '-night' : ''}` : ''}:${withGrid ? 'grid' : 'plain'}:${withForest ? 'forest' : 'bare'}${farmSignShown ? '' : ':nosign'}`;
    if (sharpenDue === key && !canvas.closest?.('.dragging')) { sharpening = true; terrainCaches.clear(); }
    if (terrainCaches.has(key)) return (shownTerrain = terrainCaches.get(key));
    // The stored ground is the finished one (winter art in when winter wants it), so it is found before that art arrives.
    const stored = `${key}|${activeSnowDepth}|${winterWanted}|${resolution.layer()}|${terrainLayoutKey}`;
    if (!groundStoreOff && !groundLookups.has(stored)) {
      groundLookups.set(stored, 'pending');
      groundStoreReady.then((store) => (store ? store.load(stored) : null)).then((bitmap) => groundLookups.set(stored, bitmap || 'miss'), () => groundLookups.set(stored, 'miss'));
    }
    const found = groundStoreOff ? 'miss' : groundLookups.get(stored);
    if (found === 'pending') return shownTerrain;
    // Snow wants the winter art: a ground built before it arrives is thrown away a second later (3 builds on entry,
    // 16/11/2026), so wait for it, at most WINTER_WAIT_MS after the first ask.
    if (found === 'miss' && winterWanted && !winterArt && performance.now() - (winterAsked ??= performance.now()) < WINTER_WAIT_MS) return shownTerrain;
    // One cached ground at a time: its memory is reserved against the HD budget.
    terrainCaches.clear();
    if (found !== 'miss') { groundLookups.delete(stored); sharpenDue = ''; sharpening = false; terrainCaches.set(key, found); if (springArt) spring.measureRim(springRim(currentStage), map.width, map.height); return (shownTerrain = found); }
    groundLookups.delete(stored);
    buildingKey = key; sharpenDue = '';
    const built = buildTerrainCache(withGrid, withForest, currentStage);
    terrainCaches.set(key, built);
    // Store every ground built with the winter art it wants; the sharper rebuild, once its HD is in, overwrites it. Waiting
    // for every HD image first meant a large garden (HD over budget) never stored one and rebuilt it, 1–2 s on a Mac, on
    // every visit (3026, 07/12/2026).
    if (!groundStoreOff && (!winterWanted || winterArt)) groundStoreReady.then((store) => store?.save(stored, built));
    return (shownTerrain = built);
  }

  function drawAsset(asset, x, y, breeze = null, actorMotion = null, flipX = false) {
    drawAssetTo(context, asset, x, y, breeze, actorMotion, flipX);
  }

  function itemFor(species) {
    const item = items.get(species);
    if (!item) {
      if (allowMissingAssets) return null;
      throw new Error(`Không có motion asset cho loài ${String(species)}.`);
    }
    return item;
  }

  function growthFor(entry, logicalNow) {
    try {
      const result = growth(entry, logicalNow);
      if (!result || !Number.isFinite(Number(result.stage))) throw new Error('growth() không trả stage hợp lệ');
      return result;
    } catch (error) {
      throw new Error(`Không tính được tiến độ ${String(entry?.species ?? 'unknown')}: ${error.message}`);
    }
  }

  let activeAnimations = [];
  let guestActor = null; // tutorial visitor; never part of state.creatures
  let speechScale = 1; // tutorial text stays readable when zoomed out
  // Zoomed out to the whole garden on a phone the signs are wider than what they name and pile up (ticket #157): there only
  // what asks for the player (ripe, chosen, being built) keeps one, in its shortest words.
  const FAR_SIGNS = 3.2;
  let labelScale = 1; // plot tags keep ~10 screen px at any zoom (floor .8 when zoomed in)
  let authoredEffectEventIds = new Set();

  // Pond (Thủy quái, Ma da, Người cá) and grove (Nàng tiên) species have no pen spot.
  const landCreatures = (state) => asArray(state?.creatures).filter((entry) => !CREATURE[entry?.species]?.habitat);
  // «Dời chuồng»: [col,row] per land creature, resolved once per render (props, effects and sprites follow it).
  let creaturePoints = [];
  const resolveCreaturePoints = (state, decorations, builtIds) => {
    creaturePoints = resolveCreatureHomes(landCreatures(state), decorations?.creatureHomes, {built: builtIds}).map((s) => spotPoint(map, s));
  };
  const landIndex = (state, index) => (index < 0 || CREATURE[asArray(state?.creatures)[index]?.species]?.habitat ? -1 : landCreatures({creatures: asArray(state?.creatures).slice(0, index)}).length);

  // Garden expansion phase 1 «Hồ nuôi» (docs/garden-expansion-plan.md §2.1, §6): the built pond replaces the decorative
  // one at its (movable) spot. Tier art (pond-art POND_SCENERY) at iso(at) − pivot once shipped, else pond.png scaled to
  // the tier's ground. Fish in stocked lots, a rêu tint while murky, pond creatures in the water, and the beds (1×3
  // water trays) in a row along the pond's west side, each its own depth-sorted object.
  function pondObjects(asset, winterProp, at, tier, view, creatures, clock, logicalNow, facings) {
    const spec = pondScenery(`pond-${tier}`), snowyFile = spec && winterFile(spec.file);
    const tierImage = spec ? snowyFile ? imageFor(snowyFile) : seasonalImage(spec.file, 'water') : null;
    const k = tierScale(tier), xy = iso(...at), [x, y] = xy;
    const hit = tierImage ? {width: spec.width, height: spec.height, pivotX: spec.pivotX, pivotY: spec.pivotY}
      : {width: asset.width * k, height: asset.height * k, pivotX: asset.pivotX * k, pivotY: asset.pivotY * k};
    const pond = {kind: 'pond', type: 'prop', id: 'pond', species: 'pond', asset: hit, xy, ground: decorFootprintRect(...at, tierFootprint(tier), POND_FACING), draw: (ctx) => {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      // Bờ hồ: the pond faces right, the exact mirror of its art about the pivot (pivotX is the canvas centre).
      ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1);
      if (tierImage) ctx.drawImage(tierImage, -Math.round(hit.pivotX), Math.round(y - hit.pivotY));
      else {
        const source = winterProp ? imageFor(winterProp) : seasonalImage(asset.file, 'water');
        if (source) ctx.drawImage(source, -Math.round(hit.pivotX), Math.round(y - hit.pivotY), Math.round(hit.width), Math.round(hit.height));
      }
      ctx.restore();
      // Fish and pond creatures circle the ground centre (pivot − 32·footLift), drawPondLife puts them 47·k above y.
      drawPondLife(ctx, x, y - 32 * footLift(orientedFootprint(tierFootprint(tier), 'right')) + 47 * k, k, view, creatures, clock, logicalNow, facings);
      ctx.restore();
    }};
    return [pond, ...pondBeds(at, tier, view, clock)];
  }

  // Mở rộng 2 C «Hồ sâu về đêm»: the squid rises in the middle of the water, the merperson sits on the near bank
  // (the water ellipse of drawPondLife: centre y − 32·footLift, radii 50k × 18k). Each frame has its own night water.
  // Mở rộng 2 D «Kệ kỷ vật»: each shown thing stands on its cubby floor, scaled into the cubby; the code shelf and
  // tokens cover art that is still loading.
  function drawShelfSlots(object, asset, facing) {
    const kit = shelfNow.kit, x = object.xy[0] - asset.pivotX + kit.SHELF_FOOT[0], y = object.xy[1] - asset.pivotY + kit.SHELF_FOOT[1];
    if (!imageFor(frameFile(asset))) kit.drawShelfFallback(context, x, y, facing);
    for (const place of kit.slotPlaces(shelfNow.view, x, y, facing, (id) => decorAssets.get(id))) {
      const art = place.art;
      const image = art && imageFor(art.file);
      if (!image) { kit.drawSlotFallback(context, place); continue; }
      const b = art.bounds ?? {x: 0, y: 0, w: art.width, h: art.height}, kx = image.width / art.width, ky = image.height / art.height, w = b.w * place.scale, h = b.h * place.scale;
      context.drawImage(image, b.x * kx, b.y * ky, b.w * kx, b.h * ky, Math.round(place.x - w / 2), Math.round(place.y - h), Math.round(w), Math.round(h));
      kit.drawTierPips(context, place);
    }
  }

  function nightVisitorObjects(night, at, tier, tick = 0) {
    const k = tierScale(tier), [x, y] = iso(...at), cy = y - 32 * footLift(orientedFootprint(tierFootprint(tier), 'right')), rx = 50 * k, ry = 18 * k;
    const spot = {squid: [0.9, 0], merperson: [-0.88, 1.5]}; // checked by screenshot on the 9×6 pond: clear of the paddy beds
    return night.visitors.map((visitor) => {
      const [u, v] = spot[visitor.kind], vx = Math.round(x + u * rx), vy = Math.round(cy + v * ry), frame = night.kit.visitorFrame(visitor, tick);
      const file = night.kit.nightFile(frame);
      nightHits.push({id: visitor.id, kind: visitor.kind, xy: [vx, vy]});
      return {kind: 'fx', id: `night:${visitor.id}`, xy: [vx, y + 1], draw: () => {
        if (imageFor(file)) drawAsset({...night.kit.NIGHT_FRAME, file, noSnowCap: true}, vx, vy); // in the water: no snow cap
        else night.kit.drawVisitor(context, visitor.kind, vx, vy, tick);
      }};
    });
  }

  // Người cá + Nàng tiên (mer-fairy-scene). Her moss rock on the pond's front-right bank: seated on it by day (her
  // feet at the rock's seat), in the water at night and while singing. The fairy hovers along the north tree line and
  // over the orchard trees once «Ươm vườn cây» stands; at night her own clip and a few lights. Both tap open her card.
  function merFairyObjects(state, pondAt, tier, orchard, logicalNow, clock, facings) {
    const creatures = asArray(state?.creatures), out = [];
    const mer = creatures.find((e) => e?.species === 'merfolk'), fairy = creatures.find((e) => e?.species === 'fairy');
    if (mer && pondAt && items.get('merfolk')) {
      const k = tierScale(tier), [x, y] = iso(...pondAt), cy = y - 32 * footLift(orientedFootprint(tierFootprint(tier), 'right')), rx = 50 * k, ry = 18 * k;
      const rock = MER_FAIRY_SCENERY['merfolk-rock'], rxy = [Math.round(x + MERFOLK_ROCK_SPOT[0] * rx), Math.round(cy + MERFOLK_ROCK_SPOT[1] * ry)];
      // The pond's own art covers its bank, so both sort just after the pond (its pivot y) and draw up at the bank (hop).
      out.push({kind: 'asset', type: 'prop', id: 'merfolk-rock', species: 'merfolk-rock', asset: {file: rock.file, width: rock.width, height: rock.height, pivotX: rock.pivotX, pivotY: rock.pivotY, bounds: rock.bounds, noSnowCap: true}, xy: [rxy[0], y + 1], hop: rxy[1] - y - 1});
      const singing = activeAnimations.some((e) => e.species === 'merfolk' && e.kind === 'sing');
      if (merfolkInWater({night: nightRest, singing})) {
        const swim = merfolkSwim(clock), stage = clamp(Math.round(Number(growthFor(mer, logicalNow).stage)), 0, 3);
        const asset = submergedCreatureFrame('merfolk', stage, clock, swim.facing);
        if (asset) {
          merSwimNow = {asset, xy: [Math.round(x + swim.u * rx), Math.round(cy + swim.v * ry)]};
          out.push({kind: 'fx', id: 'merfolk-swim', type: 'creature', species: 'merfolk', item: {kind: 'creature'}, asset, xy: merSwimNow.xy, authoredFacing: true, draw: () => {}});
        }
      } else {
        const actor = actorObject(mer, 0, 0, logicalNow, clock, {creatureIndex: creatures.indexOf(mer), facing: facings.merfolk});
        actor.xy = [rxy[0], y + 1.5]; // just after the rock, so she draws over it
        actor.hop = rxy[1] - y - 1.5 - ROCK_SEAT_LIFT;
        out.push(actor);
      }
    }
    if (fairy && items.get('fairy')) {
      const at = fairyAt(fairyRoute({pond: Boolean(pondAt), orchard}), clock);
      const actor = actorObject(fairy, at.col, at.row, logicalNow, clock, {creatureIndex: creatures.indexOf(fairy), facing: at.facing});
      if (nightRest && actor.item?.clips?.night && !activeAnimations.some((e) => e.species === 'fairy')) {
        const f = animationFrameAt(actor.item, 'night', clock, {loop: true, reducedMotion: clock === 0}), asset = f && frameAt(actor.item, f.frame, true);
        if (asset) actor.asset = asset;
      }
      actor.hop = -Math.round(at.alt + (clock ? Math.sin(clock / 480) * 3 : 0));
      out.push(actor);
      if (nightRest) out.push({kind: 'fx', id: 'fairy-lights', xy: [actor.xy[0], actor.xy[1] + 0.1], draw: () => drawFairyLights(context, actor.xy[0], actor.xy[1] + actor.hop, clock)});
    }
    return out;
  }
  // A few twinkling lights round the fairy at night (2 px squares, added light).
  function drawFairyLights(ctx, x, y, clock) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const a = clock / 900 + i * 1.047, r = 15 + 4 * Math.sin(clock / 700 + i), on = (Math.sin(clock / 300 + i * 2) + 1) / 2;
      ctx.globalAlpha = 0.35 + 0.55 * on; ctx.fillStyle = i % 2 ? '#F5D69A' : '#B7DEE0';
      ctx.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y - 22 + Math.sin(a) * r * 0.6) - 1, 2, 2);
    }
    ctx.restore();
  }

  // Phase 3 «Bìa Rừng»: ground art at iso(rect centre) − groundCentre (null while the deferred file loads: next frame draws it).
  function drawEdgeGround(ctx, builtIds, clock = 0) {
    const parts = [...(builtIds.has('edge_2') ? [['pasture', EDGE_LAYOUT.pasture]] : []), ...(builtIds.has('edge_3') ? [['orchard', EDGE_LAYOUT.orchard]] : [])];
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (const [id, part] of parts) {
      const spec = EDGE_SCENERY[id], image = seasonalImage(spec.file, 'ground');
      if (!image) continue;
      const [x, y] = iso(...part.centre);
      ctx.drawImage(image, Math.round(x - spec.groundCentre.x), Math.round(y - spec.groundCentre.y));
    }
    ctx.restore();
    if (builtIds.has('edge_3')) drawOrchardSanctuaryGround(ctx, {iso, weatherMode: activeWeather, clock});
  }

  // Roots meet the pit centre; plus grounded seasonal orchard sanctuary landmarks & tree live sparkles.
  function orchardObjects(orchard, now, clock = 0, weather = 'clear', atmosphere = 'day') {
    const out = orchardSanctuaryObjects(iso, {weatherMode: weather, atmosphereMode: atmosphere, clock});
    asArray(orchard?.trees).slice(0, EDGE_LAYOUT.pits.length).forEach((tree, i) => {
      const stage = treeStage(tree, now), spec = stage < 0 ? null : EDGE_SCENERY[`tree-${tree.kind}-${stage}`];
      if (!spec) return;
      const xy = iso(...EDGE_LAYOUT.pits[i]);
      const asset = {file: spec.file, width: spec.width, height: spec.height, pivotX: spec.groundCentre.x, pivotY: spec.groundCentre.y, seasonalKind: 'tree'};
      out.push({kind: 'asset', type: 'prop', id: `orchard-${i}`, species: `tree-${tree.kind}`, asset, feet: EDGE_LAYOUT.pits[i], xy});
      const tier = Number(tree.tier) || 1;
      if (stage === 2 || tier >= 3) {
        out.push({kind: 'fx', id: `orchard-fx-${i}`, xy: [xy[0], xy[1] + 4], draw: (ctx) => drawOrchardTreeFx(ctx, xy, {tier, stage, index: i, clock, weatherMode: weather})});
      }
    });
    return out;
  }

  function drawPondLife(ctx, x, y, k, view, creatures, clock, logicalNow, facings = {}) {
    const c = Math.max(2, Math.round(k * 1.5)), cx = x, cy = y - 47 * k, rx = 50 * k, ry = 18 * k;
    const block = (colour, px, py, pw, ph) => { ctx.fillStyle = colour; ctx.fillRect(Math.round(px), Math.round(py), pw, ph); };
    if (view?.murky) {
      ctx.globalAlpha = 0.6;
      for (const [u, v] of [[-0.6, -0.2], [-0.2, 0.3], [0.3, -0.4], [0.55, 0.15], [0, -0.05], [-0.35, -0.5], [0.2, 0.45], [-0.75, 0.2]]) block('#B0BD67', cx + u * rx - 5 * c, cy + v * ry, 10 * c, 2 * c);
      ctx.globalAlpha = 1;
    }
    // Fish-lot status lives in the pond dock; coarse rectangle stand-ins obscured the pond artwork.
    // Dedicated submerged poses sit on the waterline; the collection keeps the full-body art.
    // Người cá (mer-fairy-scene): her kelp garden under the water while she lives here, and her swim at night or while
    // singing (merSwimNow, set with her tap target in merFairyObjects); the two water slots stay Thủy quái's and Ma da's.
    if (creatures.some((entry) => entry.species === 'merfolk')) {
      const kelp = MER_FAIRY_SCENERY['kelp-garden'];
      drawAsset({file: kelp.file, width: kelp.width, height: kelp.height, pivotX: kelp.pivotX, pivotY: kelp.pivotY, noSnowCap: true}, Math.round(cx + KELP_SPOT[0] * rx), Math.round(cy + KELP_SPOT[1] * ry + kelp.pivotY - kelp.groundCentre.y));
      if (merSwimNow) drawAsset({...merSwimNow.asset, noSnowCap: true}, merSwimNow.xy[0], merSwimNow.xy[1]);
    }
    creatures.filter((entry) => entry.species !== 'merfolk').slice(0, 2).forEach((entry, i) => {
      const sx = cx + (i ? 0.35 : -0.35) * rx, sy = cy + (i ? -2 : 3) * c;
      const age=growthFor(entry,logicalNow).stage,rest=creatureRest({species:entry.species,stage:age,night:nightRest,event:activeAnimations.find(e=>e.species===entry.species)}),sleep=rest&&imageFor(rest.asset.file)?rest.asset:null;
      const sprite = sleep||submergedCreatureFrame(entry.species,age,nightRest?0:clock,facings[entry.species]);
      if(sprite)drawAsset({...sprite,noSnowCap:true},sx,sy,null,null,Boolean(sleep)&&facings[entry.species]==='right');
      if(sleep)drawSleepSigns(ctx,{sleeping:true,asset:sleep,xy:[sx,sy]},clock);
    });
  }

  // Authored moss-stone aquatic beds share the existing planting rectangles; crops keep their depth and positions.
  function pondBeds(at, tier, view, clock = 0) {
    const beds = asArray(view?.beds);
    if (!beds.length) return [];
    const rects = pondBedRects(at, POND_TIER_IDS.slice(0, tier), beds.length), now = Date.now();
    const paddies = rects.map((r, i) => {
      const xy = iso((r.c0 + r.c1) / 2, (r.r0 + r.r1) / 2);
      return {kind: 'pond-paddy', type: 'pond-bed', id: 'pond-paddy:' + i, xy, rect: r, draw: (ctx) => {
        const file = 'environment/pond/pond-bed.png', image = imageFor(winterFile(file) || file);
        if (!image) return;
        ctx.save(); ctx.imageSmoothingEnabled = false;
        ctx.drawImage(image, Math.round(xy[0] - 64), Math.round(xy[1] - 52), 128, 88);
        ctx.restore();
      }};
    });
    return [...paddies,...beds.flatMap((cells,b)=>asArray(cells).flatMap((cell,j)=>{
      if(!cell||!CROP[cell.species])return [];
      const {c0,r0}=rects[b],growMs=Number(cell.growMs)||CROP[cell.species].growMs;
      const plantedAt=cell.ripe?now-growMs:Number(cell.plantedAt)||Number(cell.readyAt)-growMs;
      // The crop's tray stands on its foot; a step down-screen (+11 px) sets the tray in the channel, not on its back rim.
      return [actorObject({...cell,type:'crop',plantedAt,growMs},c0+.85,r0+j+.85,now,clock,{})];
    }))];
  }

  // Pixel stand-in for a land creature without its motion sprite: shadow, body, head, two eyes, in the species' tone.
  function creatureStandIn(entry, spot, index) {
    const xy = iso(spot[0], spot[1]), tone = STAND_IN_TONES[entry.species] ?? ['#A57554', '#735044'];
    return {kind: 'creature-stand-in', type: 'creature', id: entry.species, species: entry.species, entry, creatureIndex: index, xy, draw: (ctx) => {
      const [x, y] = [Math.round(xy[0]), Math.round(xy[1])], c = 2, block = (colour, px, py, pw, ph) => { ctx.fillStyle = colour; ctx.fillRect(x + px * c, y + py * c, pw * c, ph * c); };
      block('rgba(36,31,46,.28)', -7, -1, 14, 2);
      block(tone[0], -6, -7, 10, 6); block(tone[0], 2, -10, 6, 5);
      block(tone[1], -6, -2, 2, 2); block(tone[1], 2, -2, 2, 2);
      block('#231F2E', 4, -9, 1, 1); block('#231F2E', 6, -9, 1, 1);
    }};
  }

  function actorObject(entry, col, row, logicalNow, clock, target = {}) {
    const baseItem=itemFor(entry?.species),facing=target.facing==='right'?'right':'default';
    const item=creatureView(baseItem,facing);
    if (!item || !asArray(item.frames).length) {
      return {kind: 'missing-actor', type: entry?.type ?? item?.kind ?? 'actor', id: entry?.species, xy: iso(col, row), entry};
    }
    const progress = growthFor(entry, logicalNow);
    const stage = clamp(Math.round(Number(progress.stage)), 0, 3);
    const event = selectAnimation(activeAnimations, {
      species: entry?.species,
      ...target,
    });
    const eventClip = event && progress.mature
      ? item.kind === 'crop'
        ? ['care','water'].includes(event.kind)&&item.clips?.action?.frames?.length?'action':null
        : event.kind === 'eat'
        ? item.clips?.eat?.frames?.length ? 'eat' : item.clips?.action?.frames?.length ? 'action' : null
        : event.kind === 'care' || event.kind === 'water'
          ? item.clips?.care?.frames?.length ? 'care' : item.clips?.action?.frames?.length ? 'action' : null
          : event.kind==='claim'&&item.clips?.action?.frames?.length?'action':null
      : null;
    const action = eventClip
      ? animationFrameAt(item, eventClip, event.elapsed, {loop: false, reducedMotion: clock === 0})
      : null;
    // New adult creatures own their care gesture in motion-care-data.js. Keep
    // the procedural heart/water overlay for crops and immature creatures,
    // while avoiding a second care effect over an authored adult clip.
    if (action && eventClip === 'care') authoredEffectEventIds.add(event.id);
    const seedKey = target.creatureIndex != null ? `c:${target.creatureIndex}` : `p:${target.plot ?? 0}:${target.cell ?? 0}`;
    const index = action ? action.frame : progress.mature ? idleFrameAt(item, clock, seedKey) : stage;
    const asset = frameAt(item, index, allowMissingAssets),rest=item.kind==='creature'?creatureRest({species:entry.species,stage,night:nightRest,event,guest:target.guest||target.awake}):null;
    if(rest){const loaded=imageFor(rest.asset.file);rest.asset=loaded?{...rest.asset,noSnowCap:['dragon','salamander'].includes(entry.species)}:asset;}
    if (!asset) return {kind: 'missing-actor', type: entry?.type ?? item.kind ?? 'actor', id: entry?.species, xy: iso(col, row), entry};
    return {
      kind: 'asset',
      type: entry?.type ?? item.kind ?? 'actor',
      id: entry?.species,
      species: entry?.species,
      entry,
      item,
      progress,
      stage,
      asset:item.kind==='creature'?{...asset,noSnowCap:['dragon','salamander'].includes(entry.species)}:asset,
      xy: iso(col, row),
      facing,
      authoredFacing:item!==baseItem,
      animation: event,
      // Sprout pop on planting, a happy hop when a creature eats or is collected from.
      hop: event && ((item.kind === 'crop' && event.kind === 'plant') || (item.kind === 'creature' && (event.kind === 'eat' || event.kind === 'claim'))) ? eventHop(event) : (item.kind === 'creature' && rideFlight(event)?.dy) || 0,
      drift: (item.kind === 'creature' && rideFlight(event)?.dx) || 0,
      breeze: item.kind === 'crop' && (!progress.mature || new Set(item.clips?.idle?.frames).size <= 1) ? cropBreeze(entry?.species, clock, {reducedMotion: clock === 0, seed: seedKey}) : null,
      motion: item.kind === 'creature' && !action && (!progress.mature || new Set(item.clips?.idle?.frames).size <= 1) ? creatureMotion(entry?.species, clock, {reducedMotion: clock === 0, index: target.creatureIndex ?? 0, mature: progress.mature, facing}) : null,
      ...target,...rest,
    };
  }

  function decorationObjects(state, options = {}) {
    const seen = new Set();
    const rotMap = options.decorationRotations ?? state?.decorationRotations ?? state?.decorRotations ?? {};
    const decorationMap = new Map(decorationPlacements(map, options.decorations, rotMap, options.previewDecoration).map((placement) => [placement.id, placement]));
    return asArray(state?.decorations).filter(id => !isDefaultDecorHidden(options.decorations, id) || options.previewDecoration?.itemId === id).map((id) => {
      const key = String(id);
      const placement = decorationMap.get(key);
      if (!placement) throw new Error(`Không có hình trang trí ${key}.`);
      if (seen.has(key)) throw new Error(`Trang trí bị lặp ${key}.`);
      seen.add(key);
      return {kind: 'decoration', type: 'decoration', ...placement};
    });
  }

  function keepsakeObjects(state, stage = currentStage, decorations = null, preview = null) {
    const source = state?.keepsakes;
    if (!source || typeof source !== 'object' || Array.isArray(source)) return [];
    const objects = [];
    // From chapter 6 (level 100) keepsakes use the compact authored plaza. Before it,
    // keep the old stepped frontier so a keepsake never renders beyond the
    // member's opened land. This is generated display geometry; saved species
    // counts and store-decoration positions are untouched.
    const display = keepsakeDisplayPlacements(stage, keepsakeAnchorRow);
    for (const placement of display) {
      const count = Number(source[placement.species]);
      if (!Number.isFinite(count) || count <= 0 || isDefaultDecorHidden(decorations, 'keepsake:' + placement.species) && preview?.itemId !== 'keepsake:' + placement.species) continue;
      const at = defaultDecorSpot(decorations, 'keepsake:' + placement.species, preview) ?? placement.anchor;
      const xy = iso(...at);
      objects.push({kind: 'keepsake', type: 'keepsake', id: `keepsake:${placement.species}`, species: placement.species, count, xy, ground: {c0: at[0] - 0.5, c1: at[0] + 0.5, r0: at[1] - 0.5, r1: at[1] + 0.5}});
    }
    return objects;
  }

  function constructionOverlay(state, logicalNow, idAliases, kind) {
    return constructionProgress(constructionFor(state, idAliases, kind), logicalNow);
  }

  function plotIsBuilt(state, index, logicalNow) {
    const plot = map.plots[index];
    if (!plot || !Array.isArray(state?.plots) || index >= state.plots.length || storedBuildings.has(`plot_${index + 1}`)) return false;
    return constructionOverlay(state, logicalNow, plotAliases(plot, index), 'Thửa').ready;
  }

  function plotConstruction(state, index) {
    return constructionFor(state, plotAliases(map.plots[index], index), 'Thửa');
  }

  function plotIsVisible(state, index, logicalNow) {
    const plot = map.plots[index];
    if (!plot || storedBuildings.has(`plot_${index + 1}`)) return false;
    if (plotIsBuilt(state, index, logicalNow) || plotConstruction(state, index)) return true;
    return (Number(state?.level) || 1) >= Number(plot.requiredLevel || 1);
  }

  function drawPlotSoil(state, logicalNow, showGrid = false) {
    for (let index = 0; index < map.plots.length; index += 1) {
      if (!plotIsBuilt(state, index, logicalNow)) continue;
      const plot = plotBounds(map.plots[index]), slots = asArray(state.plots[index]?.slots);
      if (isWaterPlot(slots)) {
        // Owner 15/11/2026: water crops grow in water, not trays; the whole plot is the bed (water-crop-art.mjs).
        const stems = slots.flatMap((slot, i) => {
          if (!WATER_CROPS.includes(slot?.species) || i >= plot.width * plot.height || growthFor(slot, logicalNow).stage < 1) return [];
          const [x, y] = iso(...plotCellPosition(map.plots[index], i));
          return [[x, y]]; // the stem stands at the cell centre (the sprite is lowered to match, below)
        });
        drawWaterBed(context, plotCorners(map.plots[index]), {weatherMode: activeWeather, index, stems});
        if (!showGrid) continue;
      }
      for (let row = 0; row < plot.height; row += 1) {
        for (let col = 0; col < plot.width; col += 1) {
          const [logicalCol,logicalRow] = plotCellPosition(map.plots[index],row*plot.width+col);
          if (!isWaterPlot(slots)) drawTile(context,soilTile,logicalCol,logicalRow,plotCellScale());
          if (showGrid) {
            const [x, y] = iso(logicalCol, logicalRow);
            drawDiamond(context,x,y,null,'rgba(36,72,63,.54)',map,plotCellScale());
          }
        }
      }
    }
  }

  function plotFrame(plot, color, fill = null) {
    polygon(context, plotCorners(plot), fill, color, 2);
  }

  function fenceObjects(pieces){
    if(!pieces.length)return [];
    const cells=pieces.flatMap(p=>[p.cellA,p.cellB]),cs=cells.map(p=>p[0]),rs=cells.map(p=>p[1]),penRect={c0:Math.min(...cs),c1:Math.max(...cs),r0:Math.min(...rs),r1:Math.max(...rs)};
    return [false,true].flatMap(front=>{
      const group=pieces.filter(p=>p.front===front);if(!group.length)return [];
      const points=group.flatMap(p=>[p.a,p.b]),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const left=Math.floor(Math.min(...xs))-24,top=Math.floor(Math.min(...ys))-32;
      const [layer,brush]=denseLayer(Math.ceil(Math.max(...xs))-left+24,Math.ceil(Math.max(...ys))-top+16);
      brush.translate(-left,-top);for(const piece of group)drawPenFence(brush,piece,activeWeather);
      const at=[front?Math.max(...cs):Math.min(...cs),front?Math.max(...rs):Math.min(...rs)];
      return [{kind:'pen-fence',id:pieces[0].penId+':fence:'+(front?'front':'back'),penId:pieces[0].penId,front,cellA:at,cellB:at,penRect,xy:iso(...at),layer,left,top}];
    });
  }
  function drawBuiltPen(pen,state,clock){
    const residents=habitatResidents(pen,landCreatures(state),creaturePoints,iso);
    // The rail is shared with the garden's east fence, except where that fence opens onto the Bìa Rừng strip.
    const sharedEast=Math.abs(currentStage.right-(pen.col+pen.width))<0.001&&!(currentStage.edgeRight&&pen.row<EDGE_STRIP.rowBottom&&pen.row+pen.height>EDGE_STRIP.rowTop);
    const enclosure=pen;
    const corners=penCorners(enclosure),key=activeWeather+'@'+resolution.layer()+':'+JSON.stringify([corners,residents]);
    let cached=penHabitatLayers.get(pen.id);
    if(cached?.key!==key){
      const left=Math.floor(Math.min(...corners.map(p=>p[0])))-20;
      const top=Math.floor(Math.min(...corners.map(p=>p[1])))-32;
      const right=Math.ceil(Math.max(...corners.map(p=>p[0])))+20;
      const bottom=Math.ceil(Math.max(...corners.map(p=>p[1])))+20;
      const [layer,brush]=denseLayer(right-left,bottom-top);brush.translate(-left,-top);
      drawPenHabitat(brush,{corners,pen:enclosure,iso,weatherMode:activeWeather,personalized:residents.length>0});
      const fences=fenceObjects(penFencePieces(enclosure,iso,{sharedEast}));
      cached={key,layer,left,top,fences};penHabitatLayers.set(pen.id,cached);
    }
    drawLayer(context,cached.layer,cached.left,cached.top);
    return [...cached.fences,...habitatObjects(residents,{penId:pen.id,weatherMode:activeWeather,imageFor,snowFile:winterFile,clock})];
  }

  function drawBuiltPlotBorder(plot,index){
    const corners=plotCorners(plot),key=activeWeather+'@'+resolution.layer()+':'+JSON.stringify(corners);
    let cached=plotBorderLayers.get(index);
    if(cached?.key!==key){
      const left=Math.floor(Math.min(...corners.map(p=>p[0])))-20,top=Math.floor(Math.min(...corners.map(p=>p[1])))-20;
      const width=Math.ceil(Math.max(...corners.map(p=>p[0])))-left+20,height=Math.ceil(Math.max(...corners.map(p=>p[1])))-top+20;
      const [layer,brush]=denseLayer(width,height);brush.translate(-left,-top);
      drawRaisedPlotBorder(brush,corners,{weatherMode:activeWeather,index});
      cached={key,layer,left,top};plotBorderLayers.set(index,cached);
    }
    drawLayer(context,cached.layer,cached.left,cached.top);
  }

  function drawPlotFrames(state, logicalNow, selectedPlot) {
    for (let index = 0; index < map.plots.length; index += 1) {
      const plot = map.plots[index];
      const built = plotIsBuilt(state, index, logicalNow);
      const constructionJob = plotConstruction(state, index);
      const construction = constructionProgress(constructionJob, logicalNow);
      if (!plotIsVisible(state, index, logicalNow)) continue;
      if (construction && !construction.ready) {
        plotFrame(plot, '#b49a66', 'rgba(177,139,92,.06)');
        const [cx, cy] = iso(...resolvedPlotPosition(plot));
        drawProgress(context, cx, cy - 30, construction.progress);
        label(context, `${Math.round(construction.progress * 100)}%`, cx, cy - 46, '#f5d69a', 'bold 10px sans-serif');
      } else if (built || constructionJob) {
        drawBuiltPlotBorder(plot,index);
        if(index===selectedPlot)drawPlotOutline(context,plotCorners(plot),'#f5d69a');
      } else {
        plotFrame(plot, 'rgba(113,130,122,.62)', 'rgba(113,130,122,.035)');
      }
    }
  }

  function drawLayoutSwapPreview(previewLayout) {
    if (!previewLayout || typeof previewLayout !== 'object') return;
    const {kind, sourceSlot, targetSlot} = previewLayout;
    const slots = kind === 'pen' ? authoredSlots.pens : authoredSlots.plots;
    const src = slots?.[sourceSlot];
    const dst = slots?.[targetSlot];
    if (src) {
      const corners = kind === 'pen' ? penCorners(src) : plotCorners(src);
      polygon(context, corners, 'rgba(183,222,224,0.16)', '#b7dee0', 3, true);
      const [sx, sy] = iso(src.col + src.width / 2, src.row + src.height / 2);
      label(context, `NỀN HIỆN TẠI #${sourceSlot + 1}`, sx, sy - 18, '#b7dee0', 'bold 11px sans-serif');
    }
    if (dst && targetSlot !== sourceSlot) {
      const corners = kind === 'pen' ? penCorners(dst) : plotCorners(dst);
      polygon(context, corners, 'rgba(245,214,154,0.24)', '#f5d69a', 3, false);
      const [tx, ty] = iso(dst.col + dst.width / 2, dst.row + dst.height / 2);
      label(context, `⇄ CHUYỂN TỚI NỀN #${targetSlot + 1}`, tx, ty - 18, '#f5d69a', 'bold 12px sans-serif');
    }
  }

  function drawSelection(state, selectedPlot, lineCells) {
    const index = Number(selectedPlot);
    if (!Number.isInteger(index) || index < 0 || index >= map.plots.length || !Array.isArray(state?.plots) || index >= state.plots.length || storedBuildings.has(`plot_${index + 1}`)) return;
    const plot = plotBounds(map.plots[index]);
    context.lineWidth = 2;
    for (const slot of asArray(lineCells)) {
      const slotIndex = Number(slot);
      if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= plot.width * plot.height) continue;
      const [col,row] = plotCellPosition(map.plots[index],slotIndex);
      const [x, y] = iso(col, row);
      drawDiamond(context,x,y,'rgba(245,214,154,.24)','#f5d69a',map,plotCellScale());
    }
  }

  function drawPenLabels(state, logicalNow, objects) {
    const built = openBuiltIds(state);
    for (let index = 0; index < map.pens.length; index += 1) {
      const pen = map.pens[index];
      if (storedBuildings.has(String(pen.id))) continue;
      const isBuilt = built.has(String(pen.id));
      const constructionJob = constructionFor(state, penAliases(pen), 'Chuồng');
      const construction = constructionProgress(constructionJob, logicalNow);
      const queued = Boolean(constructionJob);
      if (!isBuilt && !queued && (Number(state?.level) || 1) < Number(pen.requiredLevel || 1)) continue;
      // A compact wooden sign stands by the west gate, in the empty approach aisle.
      const [x,y]=iso(pen.col-.75,pen.row+pen.height*.5),px=Math.ceil(10*labelScale);
      // Same name as Xây dựng › Bố trí (phiếu #6: «Chuồng 7/8» on the map were «Chuồng mở rộng 1/2» in the list).
      const name=String(pen.id).startsWith('pen_ext_')?`Chuồng mở rộng ${String(pen.id).slice(8)}`:`Chuồng ${index+1}`;
      const text=construction&&!construction.ready?`${name} · ${Math.round(construction.progress*100)}%`:(isBuilt||queued)?name:`Lv ${pen.requiredLevel}`;
      // Season 2: a star for a ready skill, Kneazle's meal-done and sick-soon marks, from the pen's residents.
      const marks=isBuilt&&skillMarks?.pens.size?[...new Set(habitatResidents(pen,landCreatures(state),creaturePoints,iso).flatMap(r=>skillMarks.pens.get(r.species)||[]))]:null;
      if(labelScale>FAR_SIGNS&&construction.ready&&!marks?.length)continue;
      const boxes=plotSign(context,[[text,isBuilt||queued?'#f5d69a':'#a6b1ae']],Math.round(x),Math.round(y),px,null,marks);
      // The plaque stays above the pen's rails, but a creature standing in front of it (feet lower on screen) covers it
      // again (owner 13/11/2026): redraw those creatures clipped to the plaque, so nothing else is painted twice.
      const front=objects.filter(o=>o.item?.kind==='creature'&&o.xy?.[1]>y);
      if(!front.length)continue;
      context.save();context.beginPath();for(const b of boxes)context.rect(...b);context.clip();
      for(const o of front)drawObject(o,logicalNow);
      context.restore();
    }
  }

  // A sprite's picture on the map, from its pivot and bounds.
  const spriteBox = (object) => {
    const a = object.kind === 'decoration' ? earnedDecorArt(object.id, object.facing) : object.kind === 'keepsake' ? KEEPSAKE_ART[object.species] : object.asset;
    if (!a || !object.xy) return null;
    const b = a.bounds || {x: 0, y: 0, w: a.width || 0, h: a.height || 0};
    return {l: object.xy[0] - (a.pivotX ?? (a.width || 0) / 2) + b.x, t: object.xy[1] - (a.pivotY ?? (a.height || 0)) + b.y, w: b.w, h: b.h};
  };
  let statusBoxes = []; // this frame's creatures, then their statuses
  // One status a creature, standing on its head and moving with it (owner 26/12/2026: boxes at a fixed height covered
  // the small, the tall and the flying ones): the gift, the hunger, or the time left to the gift.
  function drawActorOverlay(object, logicalNow, [x, top]) {
    const {entry, item, progress, xy} = object;
    if (!item || !progress) return;
    if(item.kind==='crop'){
      if(progress.mature){context.fillStyle='#f5d69a';context.fillRect(xy[0]-2,xy[1]-48,4,4);}
      return; // Timing belongs to the contextual shelf, not nine overlapping labels.
    }
    if (item.kind !== 'creature') return;
    const readyAt = Number(entry?.meal?.readyAt), eating = Number.isFinite(readyAt) && logicalNow < readyAt;
    if (!eating && !Number.isFinite(readyAt) && entry?.hungry !== true && entry?.needsMeal !== true && (entry?.meal !== null || progress.mature)) return;
    // It steps aside of the other creatures and of the statuses already drawn; kept on the object, as a pen sign redraws it.
    const px = clamp(Math.ceil(9 * labelScale), 8, 12), [w, h] = eating ? [px * 3.6, px * 1.5 + 4] : [28, 37], foot = top - (eating && object.sleeping ? 14 : 0);
    if (object.statusX == null) {
      object.statusX = clearLabelX(x, foot, w, h, statusBoxes);
      statusBoxes.push({l: object.statusX - w / 2, t: foot - h, w, h});
    }
    if (eating) plotTag(context, [[shortTime(readyAt - logicalNow), '#b7dee0']], object.statusX, foot - Math.round(px * .75) - 3, px);
    else if (Number.isFinite(readyAt)) statusBubble('meal', object.statusX, foot, '🍽', '#f5d69a');
    else statusBubble('hungry', object.statusX, foot, '!', '#ed8a45');
  }

  const breathOf=(...a)=>activeWinter&&kit.drawActorBreath(context,...a);

  function drawObject(object, logicalNow, clock = 0) {
    if(object.kind==='festival'){
      const frame=decorFrameAt(object.asset,clock,{seed:object.id,reducedMotion:clock===0});
      drawAsset(frame.file?{...object.asset,file:frame.file,...(frame.atlasRect?{atlasRect:frame.atlasRect}:{})}:object.asset,object.xy[0],object.xy[1]);
      drawHeroMotion(context,object,activeEvent,clock);return;
    }
    if (object.kind === 'store-decor') {
      context.save();
      if (object.preview) context.globalAlpha = 0.65;
      const frameInfo = decorFrameAt(object.asset, clock, {
        facing: object.facing,
        seed: `${object.id}:${object.slot}`,
        reducedMotion: clock === 0,
      });
      const activeAsset = frameInfo.file
        ? {...object.asset, file: frameInfo.file, bounds: frameInfo.bounds ?? object.asset.bounds,...(frameInfo.atlasRect?{atlasRect:frameInfo.atlasRect}:{})}
        : object.asset;
      const needsFallbackFlip = frameInfo.facing === 'right' && !object.asset?.rightFile && !(object.asset?.rightFrames?.length);
      drawAsset(activeAsset, object.xy[0], object.xy[1], null, null, needsFallbackFlip);
      if (shelfNow && object.id === shelfNow.kit.SHELF_ID && !object.preview) drawShelfSlots(object, activeAsset, frameInfo.facing);
      context.restore();
      return;
    }
    // Visitor fx and plot signs draw themselves. Wizard scenery also carries a `draw` (the 17/10 hand-drawn Hagrid
    // and owl): that is only the fallback when its sprite is missing, never the first choice.
    if (object.draw && object.kind !== 'wizard-scenery') return object.draw(context);
    if (object.kind === 'elf') {
      drawAsset({...object.asset, noSnowCap: true}, object.xy[0], object.xy[1], null, null, object.flip);
      if (!object.still) breathOf(object.asset, object.xy, object.flip, object.flip, object.id, clock);
      if (said.id === object.id) {said.xy = object.xy; said.lift = object.sayLift;} // its bubble is drawn last, over the plot labels
      return;
    }
    if (object.kind === 'wizard-scenery') {
      const assetId = object.id === 'fang' ? 'fang' : object.id === 'gardener'
        ? 'gardener_friend'
        : object.id === 'owl'
          ? 'owl_post'
          : object.id === 'greenhouse'
            ? 'herbology_greenhouse'
            : null;
      const asset = assetId && decorAssets.get(assetId);
      if (asset) {
        const greeting = object.id === 'gardener' && reactionUntil > performance.now();
        const headFrom = object.xy[1] + 130 - asset.pivotY; // the bubble heights below were set when Hagrid's pivot was 130
        const activeFrames=object.id==='gardener'?asset.frames.slice(greeting?2:0,greeting?4:2):asset.frames;
        const frameInfo = decorFrameAt({...asset,frames:activeFrames}, clock, {
          facing: 'default',
          seed: object.id,
          greet: false,
          reducedMotion: clock === 0,
        });
        const activeAsset = {...asset,...(frameInfo.file?{file:frameInfo.file}:{}),...(frameInfo.atlasRect?{atlasRect:frameInfo.atlasRect}:{}),...(object.id==='greenhouse'?{seasonalKind:'greenhouse-roof'}:{}),...(object.id==='gardener'?{noSnowCap:true}:{})};
        drawAsset(activeAsset, object.xy[0], object.xy[1]);
        if (object.id === 'gardener') breathOf(activeAsset, object.xy, false, false, 'hagrid', clock);
        if (greeting) { const heart = imageFor(BUBBLE_FILES.heart); if (heart) context.drawImage(heart, Math.round(object.xy[0] - 9), Math.round(headFrom - 136), 18, 16); else label(context, '♥', object.xy[0], headFrom - 128, '#f5d69a', 'bold 16px sans-serif'); }
        if (object.id === 'gardener' && object.speechText) {
          drawHagridSpeechBubble(context, object.xy[0], headFrom, object.speechText, {emphasized: greeting, scale: object.speechScale || 1, align: object.speechScale ? 'right' : 'center', lift: 128});
        }
      } else {
        object.draw(context);
      }
      return;
    }
    if (object.kind === 'pen-fence') { drawLayer(context,object.layer,object.left,object.top); return; }
    if (object.kind === 'boundary-fence') { drawLayer(context,object.layer, object.left, object.top);drawSeasonalFence(context,object,activeWeather,activeEvent,clock,object.baked?'moving':'all'); return; }
    if (object.kind === 'decoration') {
      const asset = earnedDecorArt(object.id, object.facing);
      const image = asset?.file ? (activeWeather === 'snow' ? seasonalImage(asset.file, 'cap') : imageFor(asset.file)) : null;
      drawDecoration(context, object, clock, {asset, image});
      return;
    }
    if (object.kind === 'keepsake') {
      const asset=KEEPSAKE_ART[object.species],image=asset&&(activeWeather==='snow'?seasonalImage(asset.file,'cap'):imageFor(asset.file));
      drawKeepsake(context,object,clock,{asset,image});
      return;
    }
    if (object.kind === 'asset') {
      drawAsset(object.asset, object.xy[0] + (object.drift || 0), object.xy[1] + (object.hop || 0), object.stage > 0 ? object.breeze : null, object.motion, object.facing === 'right'&&!object.authoredFacing);
      if (object.type === 'prop' && object.id === 'hut') {drawHutMotion(context, object.xy[0], object.xy[1], clock);if(!object.asset.winter)drawRoofWeather(context,object,activeWeather,clock);}
      if (object.id === 'orchard-arch') drawArchWeather(context, object, activeWeather, clock, ORCHARD_ARCH_EAVES);
      if (object.id === 'pumpkin-arch') drawArchWeather(context, object, activeWeather, clock, PUMPKIN_ARCH_EAVES);
      if (object.item?.kind === 'creature') breathOf(object.asset, [object.xy[0] + (object.drift || 0), object.xy[1] + (object.hop || 0)], object.facing === 'right' && !object.authoredFacing, object.facing === 'right', object.species, clock);
      if (object.item?.kind === 'crop') drawCropBreeze(context, object);
      if (object.item?.kind === 'creature' && object.motion?.sparkle) {
        drawPixelSparkle(context, object.xy[0] + (object.motion.swayX || 0) * 8, object.xy[1] - 42 + (object.motion.bobY || 0), '#f5d69a', 1);
      }
      const head = headOf(object);
      if (object.item?.kind === 'creature' && duty?.sick.has(object.species)) head[1] = drawCreatureBubble(context, ...head, 'Ốm…', {scale: speechScale})?.top ?? head[1];
      drawActorOverlay(object, logicalNow, head);drawSleepSigns(context,object,clock);
      if (object.guest && object.hungry) drawCreatureBubble(context, ...head, 'Đói…', {scale: speechScale, avoid: sceneryVisible ? {xy: wizardTargets(iso).find((t) => t.id === 'owl')?.xy, asset: decorAssets.get('owl_post')} : null});
      return;
    }
    if (object.kind === 'pen-front') {
      drawPenFront(context, object.pen, object.scaffold);
      return;
    }
    if (object.kind === 'missing-actor') {
      context.save();
      context.strokeStyle = '#e07a9e';
      context.setLineDash?.([5, 4]);
      context.strokeRect(object.xy[0] - 28, object.xy[1] - 48, 56, 48);
      context.setLineDash?.([]);
      context.fillStyle = '#e07a9e';
      context.font = 'bold 9px monospace';
      context.textAlign = 'center';
      context.fillText('MOTION?', object.xy[0], object.xy[1] - 26);
      context.restore();
    }
  }

  function animationAnchors(event, state) {
    if (guestActor && event.species === guestActor.species && event.plot === undefined
      && !asArray(state?.creatures).some((entry) => entry?.species === event.species)) return [iso(guestActor.col, guestActor.row)];
    if (event.species && event.creatureIndex !== undefined) {
      const spot = creaturePoints[landIndex(state, event.creatureIndex)];
      return Array.isArray(spot) ? [iso(spot[0], spot[1])] : [];
    }
    if (event.species && event.plot === undefined) {
      const index = asArray(state?.creatures).findIndex((entry) => entry?.species === event.species);
      const spot = creaturePoints[landIndex(state, index)];
      return Array.isArray(spot) ? [iso(spot[0], spot[1])] : [];
    }
    if (event.plot === undefined || !map.plots[event.plot]) return [];
    const bounds = plotBounds(map.plots[event.plot]);
    const cells = event.cells?.length ? event.cells : [Math.floor((bounds.width * bounds.height) / 2)];
    return cells.map((cell) => iso(...plotCellPosition(map.plots[event.plot],cell)));
  }

  function drawAnimationEffects(state, events) {
    for (const event of events) {
      const anchors = animationAnchors(event, state);
      for (const [x, y] of anchors) {
        if (event.kind === 'eat') drawEatEffect(context, x, y, event.progress);
        else if (event.kind === 'claim') drawClaimEffect(context, x, y, event.progress);
        else if ((event.kind === 'care' || event.kind === 'water') && !authoredEffectEventIds.has(event.id)) {
          drawCareEffect(context, x, y, event.progress, event.kind);
        }
        else if (event.kind === 'plant' || event.kind === 'harvest') {
          const pop = harvestPop(event);
          const item=event.species&&items.get(event.species);
          const duration=item?.clips?.action?.durations?.reduce((sum,ms)=>sum+ms,0)||0;
          const action=duration?animationFrameAt(item,'action',event.progress*duration,{loop:false}):null;
          const ripe = pop && item ? frameAt(item,action?.frame??3,true) : null;
          if (ripe) {
            context.save();
            context.globalAlpha = pop.alpha;
            drawAsset(ripe, x, y + pop.dy);
            context.restore();
          }
          drawPixelSparkle(context, x, y - 8 + (pop?.dy || 0), event.kind === 'plant' ? '#b0bd67' : '#f5d69a', 1);
        }
      }
    }
  }

  let lastOrder = [], lastObjects = [];
  let merSwimNow = null, shelfNow = null, gnomeHits = [], nightHits = [], lastPumpkin = null, lastWorks = null, lastGuest = null, lastHidden = null, interactiveDecor = [], interactiveEarnedDecor = [], interactiveKeepsakes = [], interactivePond = [], interactiveOrchard = [], interactiveActors = [], sceneryVisible=true, reactionUntil=0;
  let lastBuiltPlotCount = 0;
  // Owner 18/11/2026 (level 200): plots and pens put away (decorations.storedBuildings) are not drawn at all, so
  // their ground shows and takes decorations; their creatures stand in the open pens.
  let storedBuildings = new Set();
  const openBuiltIds = (state) => new Set(asArray(state?.built).map((id) => String(typeof id === 'object' ? id?.id : id)).filter((id) => !storedBuildings.has(id)));
  let lastPlotReady = [];

  /** The garden as this layout sets it out, for «Bày gọn» to plan on before anything moves. */
  function sceneFor(layout) {
    // «Bày gọn» (Đại tu Đợt 4): the save names its map; the shared scene carries it to every module that asks where things stand.
    const mapId = mapIdOf(layout), projected = mapLayoutToScene(sceneOnMap(authoredSlots, mapId), layout), extensions = sceneOnMap(EXTENSION_SCENE, mapId).pens;
    return {
      layoutMap: mapId === 'classic' ? undefined : mapId,
      objects: sceneOnMap(AUTHORED_OBJECTS, mapId).objects,
      plots: projected.plots,
      // «Chuồng mở rộng» (phase 2) stand on their own fixed ground after the six movable pens.
      pens: [...projected.pens, ...extensions],
      creatureSpots: [...projected.creatureSpots, ...extensions.flatMap((pen) => pen.spots)],
    };
  }
  function applyLayout(layout) {
    Object.assign(map, sceneFor(layout));
    if (canvas.dataset) canvas.dataset.creatureSpots = JSON.stringify(map.creatureSpots);
  }

  function render(state = {}, options = {}) {
    firstFrameDrawn(); // the backdrop encode waits for this frame (its callbacks run after it)
    const now = finite(options.now, Date.now());
    const clock = finite(options.clock, 0);
    const animationClock = finite(options.animationClock, clock);
    const selectedPlot = Number.isInteger(Number(options.selectedPlot)) ? Number(options.selectedPlot) : 0;
    const lineCells = asArray(options.line);
    const propsVisible = options.propsVisible !== false;
    const grid = options.grid === true;
    const qaActor = options.qaActor ?? null;
    const hagridLine = options.hagridLine || null;
    const tutorialFocus = options.tutorialFocus || null;
    speechScale = Math.max(1, finite(options.speechScale, 1));
    labelScale = Math.max(.8, finite(options.labelScale, 1));
    if (canvas.dataset) canvas.dataset.speechScale = String(speechScale);
    guestActor = options.guestActor || null;
    const atmosphereMode = options.atmosphereMode || 'day';nightRest=atmosphereMode==='night';
    const weatherMode = options.weatherMode || 'clear';
    const eventMode = options.eventMode || 'none';
    // Winter: snow lies even under a clear sky; its scenery is requested only while winter is on.
    if (options.friendsKit && !friends) friends = options.friendsKit;
    if (options.xmasKit && !xmasKit) xmasKit = options.xmasKit;
    if (options.winterKit && !kit) { kit = options.winterKit; if (activeWeather === 'snow') seasonalImages.clear(); }
    // The owner picked the other spring backdrop (or this is a visit): the garden keeps the one it wears until all its pictures are in.
    const nextSpring = options.springKit;
    if (nextSpring && nextSpring !== spring) {
      const files = nextSpring.springFiles(options.atmosphereMode === 'night');
      for (const file of files) imageFor(file);
      if (!springArt || files.every(file => images.has(file))) { spring = nextSpring; springArt = false; }
    }
    // «Trứng rồng thời Lý» (garden-dragon.mjs): options.dragon is this garden's view, or the visited one's (no `bless`).
    const lyKit = propsVisible && options.dragon ? options.dragonKit : null, blessing = lyKit && options.dragon.bless && graphics.effects ? lyKit.blessingTime(clock) : null;
    activeWinter = kit && options.winter?.active ? options.winter : null;
    // Spring rain falls on the bright spring ground, not on the dark forest one.
    const groundWeather = activeWinter && weatherMode === 'clear' ? 'snow' : spring && weatherMode === 'rain' ? 'clear' : weatherMode;
    prepareWeather(groundWeather, activeWinter && groundWeather === 'snow' ? activeWinter.depth : 1, Boolean(kit) && (Boolean(activeWinter) || groundWeather === 'snow'), Boolean(spring) && groundWeather === 'clear', atmosphereMode === 'night');syncBackdropLighting(atmosphereMode,weatherMode,eventMode,Boolean(activeWinter),springWanted);activeEvent=eventMode;
    const creatureFacings = options.creatureFacings ?? state?.creatureFacings ?? {};
    const creatureAffinities = options.creatureAffinities ?? {};
    applyLayout(state?.layout);
    const storeDecorationObjects = decorObjects(options.decorations, decorAssets, iso, options.previewDecoration);
    const earnedDecorationObjects = decorationObjects(state, options);
    const occupiedPoints = [];
    // Only a legacy socket may widen the garden: a free spot is checked against the opened ground, and the
    // piece being placed must never open land the level has not reached (owner 20/10/2026).
    for (const object of storeDecorationObjects) {
      if (object.preview || options.decorations?.positions?.[object.id]) continue;
      occupiedPoints.push([object.col - 1, object.row - 0.5], [object.col + 1, object.row + 0.5]);
    }
    for (const object of earnedDecorationObjects) {
      occupiedPoints.push(
        [object.col - 0.5, object.row - 0.5],
        [object.col + object.width, object.row + object.height],
      );
    }
    // Keepsakes are cosmetic, but a legacy save can contain one from the
    // south aisle before that aisle was unlocked. Keep its horizontal cell in
    // the stage calculation without using authored row 25 to force expansion.
    const keepsakeSource = state?.keepsakes;
    if (!map.layoutMap && keepsakeSource && typeof keepsakeSource === 'object' && !Array.isArray(keepsakeSource)) {
      for (const placement of KEEPSAKE_LEGACY_LAYOUT) {
        const count = Number(keepsakeSource[placement.species]);
        if (Number.isFinite(count) && count > 0) occupiedPoints.push([placement.col + 0.5, 8]);
      }
    }
    currentStage = gardenStage(state, map, occupiedPoints);
    prepareStage(currentStage);
    if (canvas.dataset) {
      canvas.dataset.gardenStage = String(currentStage.id);
      canvas.dataset.stageName = currentStage.name;
      canvas.dataset.atmosphere = String(atmosphereMode);
      canvas.dataset.weather = String(weatherMode);
      canvas.dataset.event = String(eventMode);
      canvas.dataset.worldVersion="24.4";
    }
    animation.setClock(animationClock);
    activeAnimations = animation.active(animationClock, {reducedMotion: clock === 0});
    authoredEffectEventIds = new Set();
    const logicalNow = finite(nowFor(state, now), now);
    duty = options.duty || null; // its art module (kit) is imported by the game only once the duty tier is on
    tiredPlots = options.tiredPlots instanceof Set ? options.tiredPlots : new Set(); // level-160 luân canh: plot indexes
    skillMarks = options.skillMarks ?? null;
    // mở rộng 2 B: {kit: garden-pumpkin, kg, cracked, gnome, place}; `place` finds this garden's free 2×2 (plots, pens and
    // decorations stay off it) on the layout just applied, so the patch never lands on a plot (owner 20/11/2026).
    const pumpkin = lastPumpkin = options.pumpkin ? {...options.pumpkin, patch: options.pumpkin.place?.(map, currentStage, state, options.decorations) ?? options.pumpkin.kit.PUMPKIN_PATCH} : null;
    const gnomes = options.gnomes || null; // mở rộng 2 A: {kit: garden-gnome, spots: [{key, id, seed}], sprites: [{file, xy, flip}]}
    // «Ai vặn cổ gà của bác Hagrid?»: {away, kit: garden-mystery-ui, scene, place → spots}; first, so what follows keeps clear of the henhouse.
    const mystery = options.mystery || null, mysterySpots = mystery?.kit ? mystery.place(map, currentStage, state, options.decorations) : null;
    // Section 4 «Công trình chung»: {kit: garden-works, files: the week's finished parts, place → their 2×2 spots by the hut}.
    const works = lastWorks = options.works?.files?.length ? {...options.works, spots: options.works.place?.(map, currentStage, state, options.decorations) ?? []} : null;
    // Section 5 «Khách quý»: {file, frame, spot: place() → {col,row}} while today's visitor is in this garden.
    const guest = lastGuest = options.guest?.file ? {...options.guest, spot: options.guest.place?.(map, currentStage, state, options.decorations) ?? null} : null;
    // «Tuần lễ của bác Hagrid», a «Săn tìm» week: {species | art, place() → {col, row}}, the day's hidden creature or thing; a tap finds it.
    const hidden = lastHidden = options.hidden && (options.hidden.art || itemFor(options.hidden.species)) ? {...options.hidden, spot: options.hidden.place(map, currentStage, state, options.decorations)} : null;
    shelfNow = options.shelf || null; // mở rộng 2 D: {kit: garden-shelf, view: snapshot.shelf or the host's}
    nightHits = []; merSwimNow = null;
    storedBuildings = new Set(asArray(options.decorations?.storedBuildings));
    const builtPlotCount = Math.min(map.plots.length, asArray(state.plots).length);
    lastBuiltPlotCount = builtPlotCount;
    lastPlotReady = map.plots.map((_, index) => plotIsBuilt(state, index, logicalNow));

    context.imageSmoothingEnabled = false;
    resolution.begin(activeWeather+':'+currentStage.id);
    context.clearRect(0, 0, map.width, map.height);
    // On a spring night the canvas starts empty: the moon goes in last, under everything, through the hole left for it.
    if (!springNight) { context.fillStyle = '#142620'; context.fillRect(0, 0, map.width, map.height); }
    farmSignShown = options.gardenName !== false;
    const terrain = terrainCache(grid, propsVisible);
    if (terrain) context.drawImage(terrain, 0, 0, map.width, map.height);
    drawPlotSoil(state, logicalNow, grid);
    drawV24Ground(context,{weatherMode,clock,iso,stage:currentStage,map,puddle:springArt?spring.drawPuddle:null});
    const hasEdge = currentStage.id === 8, builtIds = openBuiltIds(state);
    resolveCreaturePoints(state, options.decorations, builtIds);
    map.columns = hasEdge ? 46 : 34;
    if (hasEdge) drawEdgeGround(context, builtIds, clock);
    // Dedicated «Vườn Bí Rợ» ceremonial stone-and-oak plinth drawn flat on the ground pass before y-sorted objects.
    if (propsVisible) {
      const [px, py] = iso(...PUMPKIN_YARD_SPOTS.plinth).map(Math.round);
      if (imageFor(PUMPKIN_YARD_ART.plinth.file)) drawAsset({...PUMPKIN_YARD_ART.plinth, seasonalKind: 'ground'}, px, py);
    }
    drawSelection(state, selectedPlot, lineCells);
    drawPlotFrames(state, logicalNow, selectedPlot);
    if (options.previewLayout) drawLayoutSwapPreview(options.previewLayout);
    drawPlacementGrid(context,options.previewDecoration,iso);

    sceneryVisible=propsVisible;
    let matureCropCount = 0;
    for (const plot of asArray(state.plots)) {
      for (const slot of asArray(plot?.slots)) {
        if (slot && growthFor(slot, logicalNow).mature) matureCropCount += 1;
      }
    }
    let readyMealCount = 0;
    let hungryCreatureCount = 0;
    for (const cr of asArray(state.creatures)) {
      if (cr?.meal && Number(cr.meal.readyAt) <= logicalNow) readyMealCount += 1;
      else if (!cr?.meal) hungryCreatureCount += 1;
    }
    const greetingActive = reactionUntil > performance.now();
    // muteHagridSpeech: the tutorial shows Hagrid's line as a screen-space bubble instead.
    const showPeriodicSpeech = !options.muteHagridSpeech && (Boolean(hagridLine) || greetingActive || options.showHagridSpeech === true || (clock > 0 && Math.floor(clock / 4800) % 3 === 0));
    const wizList = propsVisible
      ? wizardObjects(iso, clock, {reactionUntil}).filter((w) => !storedBuildings.has(w.id) && !(w.id === 'gardener' && mystery?.away) && !(w.id === 'fang' && options.guest?.who === 'fang')).map((w) => (
        w.id === 'gardener' && showPeriodicSpeech
          ? {
            ...w,
            speechScale: hagridLine ? speechScale : 1,
            speechText: hagridLine || hagridSpeechFor(state, {
              matureCropCount,
              readyMealCount,
              hungryCreatureCount,
              atmosphereMode,
              weatherMode,
              eventMode,
              greeted: greetingActive,
            }),
          }
          : w
      ))
      : [];
    const cheering = Object.fromEntries(Object.entries(elfCheers).filter(([, until]) => until > performance.now()));
    // Walkers turn back at a placed decoration, the week's works parts and the henhouse (no-overlap rule §4).
    const blocked = [...[...storeDecorationObjects, ...earnedDecorationObjects].map(groundOf).filter(Boolean), ...[...(works?.spots ?? []), ...(mysterySpots?.coop ? [mysterySpots.coop] : [])].map(standRect)];
    elfList = propsVisible ? elfObjects(iso, clock, {night: atmosphereMode === 'night', cheering, work: options.elfWork, blocked}) : [];
    const norbert = propsVisible && options.norbert && norbertObject(iso, clock, {night: atmosphereMode === 'night', cheering: !!cheering.norbert, blocked});
    if (norbert) elfList.push(norbert);
    const fx = propsVisible && friends ? friends.friendObjects(iso, clock, options.now, elfList, {night: atmosphereMode === 'night', winter: !!activeWinter, cheering, all: options.allFriends, blocked}) : [];
    if (propsVisible && xmasKit) fx.push(...xmasKit.hearthObjects(iso, options.xmas, elfList, {clock, decorations: options.decorations, visitSnowman: options.visitSnowman || null}).filter((o) => !(mystery?.away && o.id === 'xmas-carried-tree'))); // December hearth, vớ, egg; S7 part 2 + V27.2 fest by date
    if (lyKit) elfList.push(...lyKit.dragonObjects(iso, clock, options.dragon, {night: atmosphereMode === 'night', cheering: !!cheering.ly, hearth: elfList.some((o) => o.id === 'xmas-hearth'), blocked, image: imageFor}));
    if (mysterySpots) fx.push(...mystery.kit.mysteryObjects(iso, mystery.scene, mysterySpots, elfList, {clock, night: atmosphereMode === 'night', cheering, blocked}));
    const objects = [...boundaryFence, ...(propsVisible ? pumpkinYardObjects(iso, activeWeather) : []), ...(hasEdge && propsVisible && options.orchard ? orchardObjects(options.orchard, logicalNow, clock, activeWeather, atmosphereMode) : []), ...wizList, ...elfList, ...fx, ...storeDecorationObjects];
    if (propsVisible) {
      for (const prop of map.objects ?? []) {
        // Legacy edge-tree anchors straddled the fence; the bounded forest layers own trees now.
        if (prop.id === 'oak' || prop.id === 'pine' || isDefaultDecorHidden(options.decorations, 'scene:' + prop.id) && options.previewDecoration?.itemId !== 'scene:' + prop.id) continue;
        if (prop.id !== 'hut' && !stageContains(currentStage, Number(prop.col), Number(prop.row))) continue;
        if (prop.id === 'pond' && currentStage.pond) continue; // «cái to cái nhỏ kì»: the dug pond replaces the decorative one
        const asset = props.get(prop.id);
        if (!asset) throw new Error(`Không có prop asset ${prop.id}.`);
        const propAt = defaultDecorSpot(options.decorations, 'scene:' + prop.id, options.previewDecoration) ?? [prop.col, prop.row];
        const xy = iso(...propAt);
        const winterProp = winterFile(asset.file);
        const propGround = prop.id === 'pond' ? decorFootprintRect(...propAt, defaultDecorFootprint('scene:pond')) : sceneryGroundRect(prop.id, ...propAt);
        objects.push({kind: 'asset', type: 'prop', id: prop.id, species: prop.id, asset:winterProp?{...asset,file:winterProp,noSnowCap:true,winter:true}:{...asset,seasonalKind:prop.id==='hut'?'roof':['oak','pine'].includes(prop.id)?'tree':'water'}, xy, ground: propGround});
      }
      // «Bờ hồ» (owner 08/11/2026): the built pond stands fixed on its own land (default-decor pondHome); the decorative
      // pond above stays where it was.
      const pondTierNow = pondTier(asArray(state.built).map((id) => String(typeof id === 'object' ? id.id : id)));
      const pondProp = props.get('pond');
      if (pondTierNow) objects.push(...pondWoodlandObjects(iso));
      const nook = pondTierNow ? pondScenery('pond-nook') : null; // «Góc nghỉ» between the paddies and the pond
      if (nook) objects.push({kind: 'asset', type: 'prop', id: 'pond-nook', species: 'pond-nook', asset: {file: nook.file, width: nook.width, height: nook.height, pivotX: nook.pivotX, pivotY: nook.pivotY, noSnowCap: true}, xy: iso(...POND_NOOK.at), ground: POND_NOOK.ground});
      if (pondTierNow && pondProp) objects.push(...pondObjects(pondProp, winterFile(pondProp.file), pondHome(map, POND_TIER_IDS.slice(0, pondTierNow)), pondTierNow, options.pond, asArray(state.creatures).filter((e) => POND_SPECIES.has(e?.species)), clock, logicalNow, creatureFacings));
      objects.push(...merFairyObjects(state, pondTierNow && pondProp ? pondHome(map, POND_TIER_IDS.slice(0, pondTierNow)) : null, pondTierNow, hasEdge && builtIds.has('edge_3'), logicalNow, clock, creatureFacings));
      if (pondTierNow && pondProp && options.nightPond?.visitors.length) objects.push(...nightVisitorObjects(options.nightPond, pondHome(map, POND_TIER_IDS.slice(0, pondTierNow)), pondTierNow, animationClock));
    }

    if(hasEdge&&propsVisible&&builtIds.has('edge_2')){
      let cached=penHabitatLayers.get('pasture');
      if(cached?.key!==activeWeather){cached={key:activeWeather,fences:fenceObjects(penFencePieces({id:'pasture',col:34.5,row:5.5,width:10,height:8},iso,{sharedNorth:true,sharedEast:true}))};penHabitatLayers.set('pasture',cached);}
      objects.push(...cached.fences);
    }

    const builtPenIds = openBuiltIds(state);
    for (const pen of map.pens ?? []) {
      const construction = constructionOverlay(state, logicalNow, penAliases(pen), 'Chuồng');
      const isBuilt = builtPenIds.has(String(pen.id));
      if (construction && !construction.ready) {
        drawPenGround(context, pen, true);
        objects.push({kind: 'pen-front', type: 'scaffold', id: `${pen.id}:scaffold`, pen, scaffold: true, xy: iso(pen.col + pen.width, pen.row + pen.height)});
      } else if (isBuilt) {
        objects.push(...drawBuiltPen(pen,state,clock));
      }
    }

    objects.push(...earnedDecorationObjects, ...keepsakeObjects(state, currentStage, options.decorations, options.previewDecoration));

    for (let plotIndex = 0; plotIndex < builtPlotCount; plotIndex += 1) {
      if (!lastPlotReady[plotIndex]) continue;
      const entryList = asArray(state.plots[plotIndex]?.slots);
      const bounds = plotBounds(map.plots[plotIndex]);
      for (let slot = 0; slot < entryList.length && slot < bounds.width * bounds.height; slot += 1) {
        // 25.0 S5: a dried-out slot shows its dead crop until «Dọn thửa».
        const deadSpecies = duty?.dead.get(plotIndex + ':' + slot);
        const entry = entryList[slot] || (deadSpecies ? {id: 'dead-' + plotIndex + '-' + slot, type: 'crop', species: deadSpecies, plantedAt: 0, growMs: 1} : null);
        if (!entry) continue;
        const [col,row] = plotCellPosition(map.plots[plotIndex],slot);
        const crop = actorObject(blessing !== null && entry.type === 'crop' ? lyKit.blessedEntry(entry, plotIndex, slot, iso(col, row)[0], map.width, blessing) : entry, col, row, logicalNow, clock, {plot: plotIndex, cell: slot});
        // Owner 16/11/2026 «nằm giữa các ô vuông»: a water crop's stems meet the water WATERLINE_LIFT px above its foot,
        // so the sprite drops by that much and its stems stand on the cell centre.
        if (WATER_CROPS.includes(entry.species) && Array.isArray(crop.xy)) crop.xy = [crop.xy[0], crop.xy[1] + WATERLINE_LIFT[entry.species]];
        // Ripe crops in the selected (or tutorial) plot give a short authored tug now and
        // then, saying "ready"; the tutorial repeats it faster. Crops without an action
        // clip fall back to a whole-pixel wiggle in the tutorial only.
        const tutorialPlot = tutorialFocus?.mode === 'harvest' && tutorialFocus.plot === plotIndex;
        if (crop.kind === 'asset' && crop.progress?.mature && clock > 0 && !crop.animation && (tutorialPlot || plotIndex === selectedPlot)) {
          const clip = crop.item?.clips?.action;
          if (clip && new Set(clip.frames).size > 1) {
            const period = tutorialPlot ? 1500 : 3400;
            const shot = animationFrameAt(crop.item, 'action', (clock + stableHash(entry.id ?? slot) % period) % period, {loop: false});
            const tug = shot && !shot.done ? frameAt(crop.item, shot.frame, allowMissingAssets) : null;
            if (tug) crop.asset = tug;
          } else if (tutorialPlot && !crop.hop) {
            crop.hop = [0, -1, -2, -1][Math.floor(clock / 110) % 4];
          }
        }
        const wither = deadSpecies ? 'dead' : duty?.wilt.has(plotIndex + ':' + slot) ? 'wilt' : null;
        if (wither && crop.asset) { crop.asset = {...crop.asset, wither}; crop.breeze = null; }
        objects.push(crop);
      }
    }

    // Pond species (garden expansion §2.1) swim in the pond; land creatures keep the pen spots in their own order.
    // Land creatures keep fixed ground anchors until walk art exists; Kỳ nhông lửa too (it used to leave its pen for a placed fire piece).
    let roamPaths = null, roamHop = 0;
    for (let index = 0, land = 0; index < asArray(state.creatures).length; index += 1) {
      const entry = state.creatures[index];
      if (CREATURE[entry?.species]?.habitat) continue; // pond and grove species draw apart (mer-fairy-scene)
      let spot = creaturePoints[land++];
      if (!Array.isArray(spot) || spot.length < 2 || !entry) continue;
      let facing = creatureFacings[entry.species] === 'right' ? 'right' : 'default';
      // A page without creature-motion-data.js (tests, older embeds) has no sprite for the newer species: a small drawn stand-in.
      if (!items.get(entry.species)) { objects.push(creatureStandIn(entry, spot, index)); continue; }
      // «Thả rông»: out on the paths with the art there is, a small hop a step; past midnight it hides (roam.hide).
      const out = options.roam?.get(entry.species);
      if (out) {
        roamPaths ??= walkable(gardenPaths(map, currentStage?.bottom), currentStage);
        const at = out.hide?.(map, currentStage, state, options.decorations, index) ?? roamSpot({paths: roamPaths, home: spot, until: out.until, now: out.now, index: land, still: !clock});
        if (at) { spot = [at.col, at.row]; roamHop = at.hop || 0; if (at.hop) facing = at.right ? 'right' : 'default'; }
      }
      const actor = actorObject(entry, spot[0], spot[1], logicalNow, clock, {creatureIndex: index, facing, awake: Boolean(out)});
      if (out && !actor.hop) actor.hop = roamHop;
      actor.affinityLevel = Number(creatureAffinities[entry.species]) || 1;
      const coat = options.creatureCoats?.[entry.species];
      if (actor.asset) actor.asset = {...actor.asset, ...(coat ? {coat} : {})};
      objects.push(actor);
    }

    if (guestActor && itemFor(guestActor.species)) {
      const config = CREATURE[guestActor.species];
      const guest = actorObject({type: 'creature', species: guestActor.species, mealsCompleted: config?.mealsToAdult ?? 6, meal: null},
        guestActor.col, guestActor.row, logicalNow, clock, {guest: true});
      guest.hungry = guestActor.hungry === true;
      objects.push(guest);
    }

    if (qaActor) {
      const item = itemFor(qaActor.species);
      const [col, row] = qaActor.col != null && qaActor.row != null
        ? [qaActor.col, qaActor.row]
        : qaActor.position === 'behind' ? [20, 8.5]
          : qaActor.position === 'front' ? [21, 14.5]
            : [20, 11];
      if (item) {
        const asset = frameAt(item, qaActor.frame ?? 4, allowMissingAssets);
        if (asset) objects.push({kind: 'asset', type: 'qa', id: qaActor.species, species: qaActor.species, asset, xy: iso(col, row)});
      }
    }

    // The built pond and its beds count as taken ground for festival props (a cauldron stood on the beds, phase 2), and so do
    // the week's Công trình chung parts (a Hội Ma table stood on the fence stakes, 22/11).
    if(propsVisible){
      const festivalBlockedRects=[
        ...reservedZones(map).map(z=>z.rect),
        ...storeDecorationObjects.map(groundOf),
        ...earnedDecorationObjects.map(groundOf),
        ...objects.filter(o=>o.kind==='pond'||o.kind==='pond-bed'||o.kind==='pond-paddy'||o.kind==='keepsake'||o.kind==='wizard-scenery'||o.id==='hut'||o.id==='pond'||o.id==='pond-nook').map(o=>o.ground||groundOf(o)),
        ...(works?.spots.slice(0,works.files.length).map(P=>({c0:P.col-0.5,c1:P.col+P.cols-0.5,r0:P.row-0.5,r1:P.row+P.rows-0.5}))??[]),
        ...(guest?.spot?[{c0:guest.spot.col-0.5,c1:guest.spot.col+guest.spot.cols-0.5,r0:guest.spot.row-0.5,r1:guest.spot.row+guest.spot.rows-0.5}]:[]),
      ].filter(Boolean);
      objects.push(...festivalObjects({eventMode,stage:currentStage,map,iso,decorAssets,blockedRects:festivalBlockedRects,occupied:[...storeDecorationObjects,...earnedDecorationObjects,...objects.filter((o)=>o.kind==='pond'||o.kind==='pond-bed'||o.kind==='pond-paddy'),...(works?.spots.slice(0,works.files.length).map((P)=>({xy:iso(P.col+(P.cols-1)/2,P.row+(P.rows-1)/2)}))??[])]}));
    }
    // Each plot has a little wooden sign planted at its west corner (owner 05/11/2026), sorted with the sprites: whatever
    // stands in front of it covers it. Built plots say how they are doing: ripe count, or the time to the first ripe crop.
    // Settings «Tên thửa» (21/11/2026) hides these signs; the HUD still names the selected plot.
    const far = labelScale > FAR_SIGNS;
    const beds = map.layoutMap === 'l' ? new Map() : null; // «Chữ L»: one sign for a bed of three; a field the member picked keeps its own
    for (let index = 0; options.plotNames !== false && index < map.plots.length; index += 1) {
      const plot = map.plots[index];
      if (!plotIsVisible(state, index, logicalNow)) continue;
      const px = Math.ceil(11 * labelScale), [x, y] = plotCorners(plot)[3], selected = index === selectedPlot;
      let parts, rule = selected ? '#FFC36B' : null;
      if (!plotIsBuilt(state, index, logicalNow)) {
        const queued = Boolean(plotConstruction(state, index));
        parts = [[queued ? `Thửa ${index + 1}` : `T${index + 1} · Lv ${plot.requiredLevel}`, queued ? '#D6D8BF' : '#A6B1AE']];
      } else {
        const slots = (state.plots?.[index]?.slots ?? []).filter(Boolean);
        const ripe = slots.filter(entry => growthFor(entry, logicalNow).mature).length;
        const left = slots.length && !ripe ? Math.min(...slots.map(entry => entry.plantedAt + (entry.growMs ?? growthFor(entry, logicalNow).growMs) - logicalNow)) : 0;
        if (beds && !selected) {
          const n = bedOf(plot), bed = beds.get(n) ?? {ripe: 0, left: Infinity, planted: 0, plot, marks: [null, null]};
          bed.ripe += ripe; bed.planted += slots.length;
          if (left > 0) bed.left = Math.min(bed.left, left);
          if (plot.col < bed.plot.col) bed.plot = plot;
          bed.marks = [bed.marks[0] || tiredPlots.has(index) && 'tired', bed.marks[1] ?? skillMarks?.plots.get(index)];
          beds.set(n, bed);
          continue;
        }
        parts = [[`Thửa ${index + 1}`, selected ? '#FFC36B' : '#F5D69A'], [ripe ? ` · chín ${ripe}` : slots.length ? ` · ${shortTime(left)}` : '', ripe ? '#FFC36B' : '#A6B1AE']];
        if (ripe) rule = '#FFC36B';
        if (far && ripe) parts = [[`Chín ${ripe}`, '#FFC36B']];
      }
      if (far && !rule) continue;
      const built = plotIsBuilt(state, index, logicalNow);
      const mark = built ? [tiredPlots.has(index) && 'tired', skillMarks?.plots.get(index)] : null; // level 160+: the next harvest is cut; Kneazle: wilts soon
      objects.push({kind: 'sign', id: `sign:${index}`, xy: [x, y], draw: ctx => plotSign(ctx, parts, x, y, px, rule, mark)});
    }
    for (const [n, bed] of beds ?? []) {
      if (bed.plot === map.plots[selectedPlot]) continue;
      if (far && !bed.ripe) continue;
      const px = Math.ceil(11 * labelScale), [x, y] = plotCorners(bed.plot)[3];
      const parts = far ? [[`Chín ${bed.ripe}`, '#FFC36B']] : [[`Luống ${n}`, '#F5D69A'], [bed.ripe ? ` · chín ${bed.ripe}` : bed.planted ? ` · ${shortTime(bed.left)}` : '', bed.ripe ? '#FFC36B' : '#A6B1AE']];
      objects.push({kind: 'sign', id: `sign:bed:${n}`, xy: [x, y], draw: ctx => plotSign(ctx, parts, x, y, px, bed.ripe ? '#FFC36B' : null, bed.marks)});
    }
    // 25.0 S5: ma lùm chewing in the weeds of their plot, in the depth-sorted pass so the night tint covers them.
    gnomeHits = [];
    for (const plotIndex of duty?.gnomes ?? []) {
      const plot = map.plots[plotIndex];
      if (!plot || !plotIsVisible(state, plotIndex, logicalNow)) continue;
      // On the bed's front half, between its centre and its front corner, so crops do not hide it.
      const [cx, cy] = iso(...resolvedPlotPosition(plot)), [fx, fy] = plotCorners(plot, map)[2];
      const x = Math.round(cx + (fx - cx) * 0.55), y = Math.round(cy + (fy - cy) * 0.55), tick = animationClock && clock ? animationClock : 0;
      gnomeHits.push({key: `duty:${plotIndex}`, plot: plotIndex, xy: [x, y + 2]});
      const {drawGnome, drawWeeds, gnomeFile, GNOME_FRAME} = duty.kit, file = gnomeFile(tick);
      // Sorted at the bed's front corner: drawn over every crop of its plot (owner 21/11/2026: it sank under the crops).
      objects.push({kind: 'gnome', id: `gnome:${plotIndex}`, xy: [x, fy + 1], draw: (ctx) => {
        drawWeeds(ctx, x, y, plotIndex);
        if (imageFor(file)) drawAsset({...GNOME_FRAME, file}, x, y + 2);
        else drawGnome(ctx, x, y + 2, tick);
      }});
    }
    for (const plotIndex of options.grass?.plots ?? []) { // «Cỏ sau mưa»: a tuft in the middle of a bare plot
      const plot = map.plots[plotIndex];
      if (!plot || !plotIsVisible(state, plotIndex, logicalNow)) continue;
      const [cx, cy] = iso(...resolvedPlotPosition(plot)), x = Math.round(cx), y = Math.round(cy);
      objects.push({kind: 'fx', id: `grass:${plotIndex}`, xy: [x, y + 2], draw: (ctx) => {
        const {grassTuft, drawWeeds} = options.grass.kit;
        for (const [k, [dx, dy]] of [[6, -14], [-34, -2], [30, 1], [-4, 6], [8, 21]].entries()) { // back to front
          const tuft = grassTuft(plotIndex + k), at = [x + (plotIndex % 2 ? dx : -dx), y + dy];
          if (imageFor(tuft.file)) drawAsset(tuft, ...at); else drawWeeds(ctx, ...at, plotIndex * 3 + dx + 40);
        }
      }});
    }
    // Mở rộng 2 A: toss gnomes wriggle half out of a visible plot (picked by the spot's seed, at a side corner so the
    // duty gnome's front spot stays free); a held or flying gnome is a sprite above everything.
    const openPlots = gnomes ? map.plots.map((_, index) => index).filter((index) => index < builtPlotCount && plotIsVisible(state, index, logicalNow)) : [];
    for (const spot of openPlots.length ? gnomes.spots : []) {
      const {cell, ring} = gnomes.kit.gnomeCell(spot, openPlots.length * 2), reach = Math.max(0.2, 0.5 - ring * 0.2);
      const plotIndex = openPlots[cell >> 1], plot = map.plots[plotIndex];
      const corners = plotCorners(plot, map), [cx, cy] = iso(...resolvedPlotPosition(plot)), [fx, fy] = corners[cell & 1 ? 1 : 3];
      const x = Math.round(cx + (fx - cx) * reach), y = Math.round(cy + (fy - cy) * reach) + 2, tick = animationClock && clock ? animationClock : 0;
      const file = gnomes.kit.gnomeFile(spot.id, Math.floor((tick + spot.seed % 400) / 300) % 2 ? 'wriggle-2' : 'wriggle-1');
      gnomeHits.push({key: spot.key, slot: spot.slot, plot: plotIndex, xy: [x, y]});
      // Like the duty gnome: sorted at the bed's front corner so the plot's crops never cover it.
      objects.push({kind: 'gnome', id: spot.key, xy: [x, corners[2][1] + 1], draw: () => {
        if (imageFor(file)) drawAsset({...gnomes.kit.GNOME_FRAME, file}, x, y);
        else gnomes.kit.drawGnome(context, x, y, tick);
      }});
    }
    for (const sprite of gnomes?.sprites ?? []) {
      const [x, y] = sprite.xy;
      objects.push({kind: 'fx', xy: [x, y + 4000], draw: () => {
        if (imageFor(sprite.file)) drawAsset({...gnomes.kit.GNOME_FRAME, file: sprite.file}, x, y, null, null, !!sprite.flip);
        else gnomes.kit.drawGnome(context, x, y, 1);
      }});
    }
    // Mở rộng 2 B: the week's pumpkin on its dedicated 2×2 bed inside Vườn Bí Rợ west of Hagrid's hut
    // (art: kit.pumpkinFile, else drawn by code); the day's «Đuổi ma lùm» gnome sits on it (gnomeHits key 'pumpkin').
    if (pumpkin) {
      const P = pumpkin.patch, [x, baseY] = iso(P.col + (P.cols - 1) / 2, P.row + (P.rows - 1) / 2).map(Math.round);
      const y = baseY + PUMPKIN_SPRITE_Y_OFFSET;
      const file = pumpkin.kit.pumpkinFile(pumpkin.kg, pumpkin.cracked);
      objects.push({
        kind: 'pumpkin',
        id: 'pumpkin',
        xy: [x, y],
        picture: {...pumpkin.kit.PUMPKIN_FRAME, file},
        cellA: [P.col - 0.5, P.row - 0.5],
        cellB: [P.col + P.cols - 0.5, P.row + P.rows - 0.5],
        draw: () => {
          if (imageFor(file)) drawAsset({...pumpkin.kit.PUMPKIN_FRAME, file}, x, y);
          else pumpkin.kit.drawPumpkin(context, x, y, pumpkin.kg, pumpkin.cracked);
          if (pumpkin.kg !== null && !pumpkin.cracked) drawPumpkinSparkles(context, x, y - 16, clock, activeWeather);
        },
      });
      if (pumpkin.gnome && gnomes?.kit) {
        // Peek mischievously beside the upper-right vines of the pumpkin plinth (100% clear of the pumpkin face and archway).
        const gx = x + 36, gy = y - 42, tick = animationClock && clock ? animationClock : 0, gfile = gnomes.kit.gnomeFile('gnome_common', Math.floor(tick / 300) % 2 ? 'wriggle-2' : 'wriggle-1');
        gnomeHits.push({key: 'pumpkin', xy: [gx, gy]});
        objects.push({kind: 'gnome', id: 'gnome:pumpkin', xy: [gx, gy + 1], feet: [P.col + 0.1, P.row - 1.1], draw: () => {
          if (imageFor(gfile)) drawAsset({...gnomes.kit.GNOME_FRAME, file: gfile}, gx, gy);
          else gnomes.kit.drawGnome(context, gx, gy, tick);
        }});
      }
    }
    if (options.plotNames !== false && propsVisible) {
      const [sx, sy] = iso(...PUMPKIN_YARD_SPOTS.sign).map(Math.round);
      const px = Math.ceil(11 * labelScale);
      let parts, rule = null;
      if (pumpkin) {
        if (pumpkin.claim) {
          parts = [['Bí rợ', '#FFC36B'], [' · Nhận thưởng', '#FFC36B']];
          rule = '#FFC36B';
        } else if (pumpkin.kg === null) {
          parts = [['Vườn Bí Rợ', pumpkin.weighed ? '#F5D69A' : '#FFC36B'], [pumpkin.weighed ? ' · Đã cân' : ' · Gieo bí', pumpkin.weighed ? '#A6B1AE' : '#FFC36B']];
          rule = pumpkin.weighed ? null : '#FFC36B';
        } else if (pumpkin.cracked) {
          parts = [['Bí rợ', '#F5D69A'], [` · ${pumpkin.kit.kgText(pumpkin.kg)} · nứt`, '#A6B1AE']];
        } else if (pumpkin.weighed) {
          parts = [['Bí rợ', '#F5D69A'], [` · ${pumpkin.kit.kgText(pumpkin.kg)}`, '#A6B1AE']];
        } else {
          parts = [['Bí rợ', pumpkin.careDue ? '#FFC36B' : '#F5D69A'], [` · ${pumpkin.kit.kgText(pumpkin.kg)}`, pumpkin.careDue ? '#FFC36B' : '#F5D69A']];
          if (pumpkin.careDue) rule = '#FFC36B';
        }
      } else {
        const locked = Number(state?.level || 1) < 30;
        parts = [['Vườn Bí Rợ', locked ? '#A6B1AE' : '#F5D69A'], [locked ? ' · Lv 30' : '', '#A6B1AE']];
      }
      if (!far || rule) objects.push({kind: 'sign', id: 'sign:pumpkin', xy: [sx, sy], feet: PUMPKIN_YARD_SPOTS.sign, draw: ctx => plotSign(ctx, parts, sx, sy, px, rule)});
    }
    // Section 4: each finished part of the week's project on its own 2×2 beside the hut (nothing drawn until its art loads).
    works?.spots.forEach((P, i) => {
      const file = works.files[i], [x, y] = iso(P.col + (P.cols - 1) / 2, P.row + (P.rows - 1) / 2).map(Math.round);
      if (file) objects.push({kind: 'works', id: 'works:' + i, xy: [x, y], picture: {...works.kit.WORKS_FRAME, file}, cellA: [P.col - 0.5, P.row - 0.5], cellB: [P.col + 1.5, P.row + 1.5], draw: () => { if (imageFor(file)) drawAsset({...works.kit.WORKS_FRAME, file}, x, y); }});
    });
    // Section 5: today's visitor stands in the middle of its free 2×2 near the hut (nothing drawn until its art loads).
    if (guest?.spot) {
      const P = guest.spot, [x, y] = iso(P.col + 0.5, P.row + 0.5).map(Math.round);
      guest.xy = [x, y];
      objects.push({kind: 'guest', id: 'guest:' + guest.who, xy: [x, y], picture: {...guest.frame, file: guest.file}, cellA: [P.col - 0.5, P.row - 0.5], cellB: [P.col + 1.5, P.row + 1.5], draw: () => { if (imageFor(guest.file)) drawAsset({...guest.frame, file: guest.file, noSnowCap: true}, x, y); }});
    }
    if (hidden?.art) {
      const {spot, art} = hidden, [x, y] = hidden.xy = iso(spot.col, spot.row).map(Math.round);
      objects.push({kind: 'works', id: 'week:hidden', xy: [x, y], picture: art, cellA: [spot.col - 0.5, spot.row - 0.5], cellB: [spot.col + 0.5, spot.row + 0.5], draw: () => { if (imageFor(art.file)) drawAsset(art, x, y); }});
    } else if (hidden) {
      const actor = actorObject({type: 'creature', species: hidden.species, mealsCompleted: CREATURE[hidden.species]?.mealsToAdult ?? 6, meal: null}, hidden.spot.col, hidden.spot.row, logicalNow, clock, {guest: true});
      hidden.xy = actor.xy;
      objects.push({...actor, hidden: true});
    }
    // Decorations sort by their footprint and characters, crops and creatures by their feet (depthSort).
    for (const object of objects) object.ground ??= groundOf(object);
    // «Ruộng nước» paddies are flat ground: drawn before anything stands, so a neighbouring tray never covers a crop's base.
    const paddy = (object) => object.kind === 'pond-paddy';
    objects.splice(0, objects.length, ...depthSort(objects.filter(paddy)), ...depthSort(objects.filter((object) => !paddy(object))));
    railNeighbours(objects);
    interactiveDecor=objects.filter(o=>o.kind==='store-decor'&&!o.preview);
    interactiveEarnedDecor=objects.filter(o=>o.kind==='decoration');
    interactiveKeepsakes=objects.filter(o=>o.kind==='keepsake');
    interactivePond=objects.filter(o=>o.kind==='pond'||o.kind==='pond-paddy');
    interactiveOrchard=objects.filter(o=>o.type==='prop'&&String(o.id).startsWith('orchard-'));
    interactiveActors=objects.filter(o=>o.item?.kind==='creature'&&!o.hidden).map(o=>({species:o.species,xy:[o.xy[0]+(o.drift||0),o.xy[1]+(o.hop||0)],asset:o.asset,facing:o.facing,authoredFacing:o.authoredFacing,affinityLevel:o.affinityLevel,guest:o.guest===true}));
    lastOrder = objects.map((object) => ({id: object.id ?? object.species, x: object.xy?.[0] ?? 0, y: object.xy?.[1] ?? 0, type: object.type, species: object.species}));
    lastObjects = objects;
    // A decoration drawn over a creature standing behind it fades, so the creature stays visible (owner 17/11/2026:
    // «tượng che mất con vong mã»): sprite boxes from pivot + bounds, faded when it covers over 15 % of the creature.
    statusBoxes = objects.filter((o) => o.item?.kind === 'creature').flatMap((o) => { const box = spriteBox(o); return box ? [{...box, l: box.l + (o.drift || 0), t: box.t + (o.hop || 0)}] : []; });
    const behind = [];
    for (const object of objects) {
      if (object.item?.kind === 'creature') { const box = spriteBox(object); if (box?.w && box.h) behind.push(box); continue; }
      object.xray = false;
      if (!behind.length || (object.kind !== 'store-decor' && object.kind !== 'decoration' && object.kind !== 'festival')) continue;
      const d = spriteBox(object);
      if (d) object.xray = behind.some((c) => {
        const w = Math.min(c.l + c.w, d.l + d.w) - Math.max(c.l, d.l), h = Math.min(c.t + c.h, d.t + d.h) - Math.max(c.t, d.t);
        return w > 0 && h > 0 && w * h > c.w * c.h * 0.15;
      });
    }
    for (const object of objects) {
      if (!object.xray) { drawObject(object, logicalNow, clock); continue; }
      context.save(); context.globalAlpha = 0.5; drawObject(object, logicalNow, clock); context.restore();
    }
    if (options.plotNames !== false) drawPenLabels(state, logicalNow, objects); // Settings «Tên thửa, chuồng» (owner 21/11/2026)
    drawAnimationEffects(state, activeAnimations);
    if (tutorialFocus && map.plots[tutorialFocus.plot]) drawTutorialFocus(context, plotCorners(map.plots[tutorialFocus.plot], map), clock);
    const sBounds = stageWorldBounds(map, currentStage);
    // Owner 27/10/2026: the four slanted sun shafts read as stray stripes over the garden; removed.
    // Winter fence lanterns glow through the atmosphere overlay.
    const lanterns = activeWinter && propsVisible ? kit.winterFenceLights(boundaryFence) : [];
    const statueLights = kit && atmosphereMode !== 'day' ? litStatues(objects, clock) : [];
    if (atmosphereMode !== 'day' || (weatherMode && weatherMode !== 'clear')) {
      drawAtmosphereOverlay(context, map.width, map.height, {
        mode: atmosphereMode,
        spring: springWanted,
        drops: !springArt,
        effects: graphics.effects,
        weatherMode,
        clock,
        objects: lanterns.length ? [...objects, ...lanterns.map((light) => ({kind: 'winter-lantern', xy: [light.x, light.y], light}))] : objects,
        stageBounds: sBounds,
      });
    }
    if (springNight) { spring.drawMoon(context, imageFor); spring.drawLamps(context, imageFor, spring.lampSpots(forestExitTrail(map, boundaryFence.find((piece) => piece.gate)?.cellA[1] ?? currentStage.bottom), 10, map.width)); spring.drawFenceLamps(context, boundaryFence, imageFor); }
    if (springArt && weatherMode === 'rain') spring.drawRain(context, map.width, map.height, clock, springNight);
    if (springArt && graphics.effects) { spring.drawFalls(context, clock); spring.drawPetals(context, sBounds, clock, {night: springNight, rain: weatherMode === 'rain'}); spring.drawSky(context, imageFor, map.width, clock); }
    if (blessing !== null) lyKit.drawBlessing(context, imageFor, map.width, map.height, clock, blessing, iso, atmosphereMode === 'night'); else if (lyKit && options.dragon.egg?.hatched && graphics.effects && clock > 0) lyKit.drawDragon(context, imageFor, map.width, clock);
    if (activeWinter) kit.drawWinterLayer(context, {width: map.width, height: map.height, lanterns: graphics.effects ? lanterns : [], mode: atmosphereMode, clock, fog: graphics.effects});
    for (const {object, glow, lit, box} of statueLights) { kit.drawStatueAura?.(context,object,clock); context.save(); context.globalAlpha=glow.opacity; context.drawImage(lit, box.l, box.t, box.w, box.h); context.restore(); }
    if(atmosphereMode!=='day')for(const object of objects){
      const lit=object.kind==='decoration'?{...object,asset:earnedDecorArt(object.id,object.facing)}:object,options={clock,mode:atmosphereMode,hd:resolution.stats().density>1,drawAsset};
      drawDecorIllumination(context,lit,options);drawCreatureEmber(context,object,options);
    }
    if (eventMode && eventMode !== 'none') {
      drawEventOverlay(context, map.width, map.height, {
        eventMode,
        clock,
        stageBounds: sBounds,
      });
    }
    if (propsVisible && xmasKit) for (const spark of xmasKit.newYearFireworks(iso, options.xmas, {clock, now: options.now})) spark.draw(context);
    if (clock > 0) drawToyEffects(context, clock);
    // «Đốt vườn»: options.fire is the server's garden.fire while it burns.
    if (options.fire) {
      if (fireCache?.stage !== currentStage.id) fireCache = {stage: currentStage.id, spots: fireSpots(currentStage, iso)};
      drawGardenFire(context, {spots: fireCache.spots, clock: animationClock && clock ? animationClock : 0, width: map.width, height: map.height});
      if (canvas.dataset) canvas.dataset.fire = options.fire.mode;
    } else if (canvas.dataset?.fire) delete canvas.dataset.fire;

    // A tapped gia tinh or friend says its line in a bubble over its head (owner 05/11/2026).
    if (said.xy && said.until > performance.now()) drawHagridSpeechBubble(context, said.xy[0], said.xy[1], said.text, {lift: said.lift ?? 72, scale: labelScale});
    drawnOnce = true;
    if (loading === 0) for (const file of [...outOfView]) imageFor(file, false);
  }

  function groundOf(object) {
    const point = ([col, row]) => ({c0: col, c1: col, r0: row, r1: row});
    if (object.kind === 'decoration') return decorFootprintRect(...object.at, object.footprint, object.facing);
    if (object.kind === 'store-decor') return decorFootprintRect(object.col, object.row, decorFootprint(object.id), object.facing);
    if (object.kind === 'wizard-scenery' && object.id === 'greenhouse') {
      const [col, row] = worldToGrid(object.xy[0], object.xy[1], map);
      return sceneryGroundRect('herbology_greenhouse', col, row);
    }
    if(object.cellA&&object.cellB)return {c0:Math.min(object.cellA[0],object.cellB[0]),c1:Math.max(object.cellA[0],object.cellB[0]),r0:Math.min(object.cellA[1],object.cellB[1]),r1:Math.max(object.cellA[1],object.cellB[1])};
    if (object.feet) return point(object.feet);
    if (object.item || (object.kind === 'wizard-scenery' && object.id !== 'greenhouse')) return point(worldToGrid(object.xy[0], object.xy[1], map));
    return null;
  }

  function pick(clientX, clientY) {
    const rect = typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null;
    const world = clientToWorld(clientX, clientY, rect, map.width, map.height);
    // Mở rộng 2 C: a night visitor sits on the pond, so it wins over the water and the beds.
    const night = nightHits.find(({xy}) => Math.abs(world.x - xy[0]) <= 26 && world.y >= xy[1] - 64 && world.y <= xy[1] + 10);
    if (night) return {kind: 'night-visitor', id: night.id, visitor: night.kind};
    const hr = Math.max(26, rect && map.width ? 26 * map.width / rect.width : 26); // at least ~44 CSS px on a zoomed-out phone
    if (lastHidden?.xy && Math.abs(world.x - lastHidden.xy[0]) <= hr && world.y >= lastHidden.xy[1] - hr * 1.6 && world.y <= lastHidden.xy[1] + hr * 0.5) return {kind: 'hidden'};
    const big = elfList.find((e) => e.big && images.has(e.asset.file) && Math.abs(world.x - e.xy[0]) <= hr && world.y >= e.xy[1] - hr * 1.6 && world.y <= e.xy[1] + hr * 0.5);
    if (big) return {kind: 'elf', id: big.id};
    const g = lastGuest?.xy && lastGuest.frame, gb = g?.bounds;
    if (gb && world.x >= lastGuest.xy[0] - g.pivotX + gb.x - 6 && world.x <= lastGuest.xy[0] - g.pivotX + gb.x + gb.w + 6 && world.y >= lastGuest.xy[1] - g.pivotY + gb.y - 6 && world.y <= lastGuest.xy[1] - g.pivotY + gb.y + gb.h + 4) return {kind: 'guest', who: lastGuest.who};
    const hit = pickFromWorld(world.x, world.y, lastBuiltPlotCount, map);
    const plotHit = hit && lastPlotReady[map.plots.findIndex((plot) => (plot.id ?? map.plots.indexOf(plot)) === hit.plot)] ? hit : null;
    const pet = [...interactiveActors].reverse().find(actor => {
      const {xy, asset} = actor, bounds = asset.bounds ?? {x: 0, y: 0, w: asset.width, h: asset.height};
      const left = actor.facing === 'right' && !actor.authoredFacing ? xy[0] + asset.pivotX - bounds.x - bounds.w : xy[0] - asset.pivotX + bounds.x, top = xy[1] - asset.pivotY + bounds.y;
      return world.x >= left - 5 && world.x <= left + bounds.w + 5 && world.y >= top - 5 && world.y <= top + bounds.h + 5;
    });
    // Placement lets a piece share a sliver of a plot on screen; a tap on a crop cell under its padded box
    // still belongs to the crop.
    if (!plotHit) for (const actor of [...interactiveDecor].reverse()) {
      const {xy, asset, facing} = actor;
      const b = (facing === 'right' && asset.rightBounds)
        ? asset.rightBounds
        : (asset.bounds ?? {x: 0, y: 0, w: asset.width, h: asset.height});
      const left = xy[0] - asset.pivotX + b.x;
      const top = xy[1] - asset.pivotY + b.y;
      if (world.x >= left - 5 && world.x <= left + b.w + 5 && world.y >= top - 5 && world.y <= top + b.h + 5) {
        if (pet && pet.xy[1] >= xy[1]) break; // the creature stands in front of it
        return {kind: 'decoration', itemId: actor.id, slot: actor.slot, facing: actor.facing, xy: actor.xy};
      }
    }
    // The tutorial guest is tiny on phones: accept taps within ~44 CSS px of it.
    const cssScale=rect&&map.width?rect.width/map.width:1;
    for(const actor of interactiveActors){
      if(!actor.guest)continue;
      const r=Math.max(30,26/cssScale);
      if(Math.abs(world.x-actor.xy[0])<=r&&world.y>=actor.xy[1]-r*1.6&&world.y<=actor.xy[1]+r*.5)return {kind:'creature',species:actor.species,guest:true};
    }
    if (pet) return {kind: 'creature', species: pet.species, ...(pet.guest ? {guest: true} : {})};
    for(const elf of [...elfList].sort((a,b)=>b.xy[1]-a.xy[1])){
      if(!images.has(elf.asset.file))continue; // art still loading: nothing to tap yet
      const {xy,asset,flip}=elf,b=asset.bounds,left=flip?xy[0]+asset.pivotX-b.x-b.w:xy[0]-asset.pivotX+b.x,top=xy[1]-asset.pivotY+b.y;
      if(world.x>=left-5&&world.x<=left+b.w+5&&world.y>=top-5&&world.y<=top+b.h+5)return {kind:'elf',id:elf.id,friend:elf.friend};
    }
    if(sceneryVisible)for(const target of wizardTargets(iso).filter(t=>!storedBuildings.has(t.id)).sort((a,b)=>b.xy[1]-a.xy[1])){
      const b=target.hitbox;if(world.x>=b.left&&world.x<=b.right&&world.y>=b.top&&world.y<=b.bottom)return {kind:'wizard',id:target.id};
    }
    if (plotHit) return plotHit;
    for (const kp of [...interactiveKeepsakes].reverse()) {
      const [kx, ky] = kp.xy;
      if (world.x >= kx - 18 && world.x <= kx + 18 && world.y >= ky - 38 && world.y <= ky + 6) {
        return {kind: 'keepsake', species: kp.species, count: kp.count};
      }
    }
    for (const decor of [...interactiveEarnedDecor].reverse()) {
      const [dx, dy] = decor.xy;
      const asset = earnedDecorArt(decor.id, decor.facing);
      const bounds = asset?.bounds ?? {x: 0, y: 0, w: asset?.width ?? 96, h: asset?.height ?? 112};
      const pivotX = Number.isFinite(Number(asset?.pivotX)) ? Number(asset.pivotX) : 48;
      const pivotY = Number.isFinite(Number(asset?.pivotY)) ? Number(asset.pivotY) : 96;
      const left = dx - pivotX + bounds.x;
      const top = dy - pivotY + bounds.y;
      if (world.x >= left - 5 && world.x <= left + bounds.w + 5 && world.y >= top - 5 && world.y <= top + bounds.h + 5) {
        return {kind: 'earned-decoration', itemId: decor.id, label: decor.label, facing: decor.facing};
      }
    }
    // «Ruộng nước» paddies belong to the pond: a tap on one opens the pond dock like a tap on the water.
    const [tapCol, tapRow] = worldToGrid(world.x, world.y, map);
    if (interactivePond.some(({rect: r}) => r && tapCol >= r.c0 && tapCol <= r.c1 && tapRow >= r.r0 && tapRow <= r.r1)) return {kind: 'pond', itemId: 'scene:pond', section: 'beds'};
    for (const {xy, asset: a} of interactivePond) {
      if (!a) continue;
      const b = a.bounds ?? {x: 0, y: 0, w: a.width, h: a.height}, left = xy[0] - a.pivotX + b.x, top = xy[1] - a.pivotY + b.y;
      if (world.x >= left && world.x <= left + b.w && world.y >= top && world.y <= top + b.h) return {kind: 'pond', itemId: 'scene:pond'};
    }
    // Dedicated «Vườn Bí Rợ» bay west of Hagrid's hut: tapping anywhere inside the bay or on the giant pumpkin opens it.
    const patch = lastPumpkin?.patch ?? PUMPKIN_BED;
    const [pkX, pkY] = iso(patch.col + (patch.cols - 1) / 2, patch.row + (patch.rows - 1) / 2);
    if (inPumpkinYard(tapCol, tapRow)
      || (tapCol >= patch.col - 0.5 && tapCol < patch.col + patch.cols - 0.5 && tapRow >= patch.row - 0.5 && tapRow < patch.row + patch.rows - 0.5)
      || (Math.abs(world.x - pkX) <= 60 && world.y >= pkY - 104 && world.y <= pkY + 24)) return {kind: 'pumpkin'};
    // A part is a tall sprite (the lantern gate rises ~1.5 cells): its ground cells or the body drawn above them open the frame.
    // ponytail: a fixed body box (±44 px, 104 px up) instead of per-pixel alpha; tighten per part if a neighbour's tap is stolen.
    if (lastWorks?.spots.some(P => {
      if (tapCol >= P.col - 0.5 && tapCol < P.col + P.cols - 0.5 && tapRow >= P.row - 0.5 && tapRow < P.row + P.rows - 0.5) return true;
      const [x, y] = iso(P.col + (P.cols - 1) / 2, P.row + (P.rows - 1) / 2);
      return Math.abs(world.x - x) <= 44 && world.y >= y - 104 && world.y <= y + 8;
    })) return {kind: 'works'};
    for (const {id, xy, asset: a} of [...interactiveOrchard].sort((u, v) => v.xy[1] - u.xy[1])) {
      const left = xy[0] - a.pivotX, top = xy[1] - a.pivotY;
      if (world.x >= left && world.x <= left + a.width && world.y >= top && world.y <= top + a.height) {
        if (id === 'orchard-press') return {kind: 'orchard', open: 'brew'};
        if (id === 'orchard-basket') return {kind: 'orchard', open: 'shake'};
        const m = /^orchard-(\d+)$/.exec(id);
        return m ? {kind: 'orchard', spot: Number(m[1])} : {kind: 'orchard'};
      }
    }
    return null;
  }

  return {
    render,
    resolution:resolution.stats,
    setQuality:(value)=>{resolution.setEnabled(value);terrainCaches.clear();},
    // Cài đặt «Đồ họa» or the auto step-down: a new density rebuilds the ground cache at that density.
    setGraphics:(level)=>{const next=QUALITY[level]||QUALITY.high;if(next===graphics)return;graphics=next;resolution.setLimits({maxDensity:graphics.maxDensity,hdMB:graphics.hdMB});terrainCaches.clear();},
    pick,
    // Mở rộng 2 A: the toss or duty gnome under a pointer ({key, slot | plot, xy} in world px), and pointer → world.
    /** Where a placed piece (bought, earned or keepsake) shows on the map: {l,t,w,h}. */
    decorBox:id=>{const o=lastObjects.find(o=>o.id===id&&!o.preview&&['store-decor','decoration','keepsake'].includes(o.kind));return o?spriteBox(o):null;},
    creaturePoint:species=>interactiveActors.find(a=>a.species===species)?.xy??null,
    gnomeAt:(clientX,clientY)=>{
      const rect=canvas.getBoundingClientRect(),w=clientToWorld(clientX,clientY,rect,map.width,map.height),r=Math.max(18,22/(rect.width/map.width||1));
      return [...gnomeHits].sort((a,b)=>b.xy[1]-a.xy[1]).find(g=>Math.abs(w.x-g.xy[0])<=r&&w.y>=g.xy[1]-r*2&&w.y<=g.xy[1]+r*.5)||null;
    },
    toWorld:(clientX,clientY)=>{const w=clientToWorld(clientX,clientY,canvas.getBoundingClientRect(),map.width,map.height);return [w.x,w.y];},
    greet:()=>{reactionUntil=performance.now()+2600;},
    cheerElf:(id)=>{elfCheers[id]=performance.now()+CHEER_MS;},
    cheerAllElves:()=>{const until=performance.now()+CHEER_MS;for(const e of elfList)if(!e.still)elfCheers[e.id]=until;},
    herdActors:()=>({
      creatures:interactiveActors.map(a=>({species:a.species,xy:a.xy,affinityLevel:a.affinityLevel||0})),
      elves:elfList.filter(e=>!e.still).map(e=>({id:e.id,xy:e.xy})),
    }),
    say:(id,text)=>{said={id,text,until:performance.now()+3600};},
    animate: (kind, target = {}) => animation.animate(kind, target),
    react: (before, after, options = {}) => animation.react(before, after, options),
    animations: () => animation.events(),
    order: () => lastOrder,
    // What stood on the last frame, in drawing order: ground, picture and grid point (audit-overlaps.mjs).
    standing: () => lastObjects.map((o) => ({id: o.id ?? o.species, kind: o.kind, species: o.species, ground: o.ground, rect: o.rect, at: o.xy && worldToGrid(...o.xy, map), asset: o.picture ?? (o.kind === 'decoration' ? earnedDecorArt(o.id, o.facing) : o.asset)})),
    gridMetrics: () => gardenObjectMetrics(map,motion,[...decorAssets.values()],DECORATION_LAYOUT),
    growthBounds: () => stageWorldBounds(map, currentStage),
    fitBounds: (narrow) => fitBounds(map, currentStage, narrow),
    growthStage: () => currentStage,
    sceneFor: (layout) => ({...map, ...sceneFor(layout)}),
    // A real ground is on screen (not the plain backdrop fill while the stored ground is looked up or built).
    // The cover lifts once the ground is in and the sprites the first frames asked for have landed, at most ART_WAIT_MS
    // (4 s held the cover on a garden whose sprites were still revalidating, owner 07/12/2026 «load vẫn chậm»).
    groundShown: () => shownTerrain !== null && (loading === 0 || performance.now() - (groundAt ??= performance.now()) > ART_WAIT_MS),
    // Every picture the garden has asked for so far is in (or given up): the closed trays may use the line now.
    artSettled: () => drawnOnce && loading === 0 && !outOfView.size && resolution.stats().pending === 0 && [...requestedFiles].every((file) => images.has(file) || missing.has(file)),
    images,
    loaded: images.size,
    missing: [...missing],
    map,
  };
}
