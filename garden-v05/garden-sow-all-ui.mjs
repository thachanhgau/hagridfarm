// Bùa chăm vườn huyền thoại (level 250+, 7 days): «Gieo cả vườn» multi-crop even-split planner & dialog.
// Pure planner mirrors HPVN functions/games/garden-plant-all-core.js planPlantAll so the preview matches the server.
import { $, el, button, num, realHours, icon, visualItemIcon, closeOnBackdrop, packTotal } from "./ui-utils.mjs?v=27.1.25";
import { pixelIcon, iconButton } from "./pixel-icons.mjs?v=27.1.25";
import { DB, CROP } from "./balance-data.mjs?v=27.1.25";
import { passTimeLeft } from "./premium-products.mjs?v=27.1.25";
import { waterPer } from "./water-crop-art.mjs?v=27.1.25";

export const SOW_ALL_LEVEL = 250;
const PLOT_ROWS = Object.freeze([[0, 1, 2], [3, 4, 5], [6, 7, 8]]);
const MAX_SPECIES_PER_PLOT = 3;
const MAX_SELECTED_CROPS = 24;

function freeCellsByRow(plot, now) {
 const cooldowns = plot?.cooldowns || [];
 const rows = [];
 for (const row of PLOT_ROWS) {
  const open = row.filter(i => !plot.slots?.[i] && !(cooldowns[i] > now));
  if (open.length) rows.push(open);
 }
 return rows;
}

export function countOpenGardenPlots(state, storedBuildings = [], now = 0) {
 const stored = new Set(Array.isArray(storedBuildings) ? storedBuildings : []);
 let openPlots = 0;
 let freeCells = 0;
 const plots = state?.plots || [];
 for (let p = 0; p < plots.length; p += 1) {
  if (stored.has(`plot_${p + 1}`)) continue;
  const rows = freeCellsByRow(plots[p], now);
  if (rows.length > 0) {
   openPlots += 1;
   for (const r of rows) freeCells += r.length;
  }
 }
 return { openPlots, freeCells };
}

/**
 * Deterministic mirror of server planPlantAll (garden-plant-all-core.js) plus per-species
 * ideal vs supply-bounded breakdown so the modal can highlight seed/water shortages live.
 */
export function planPlantAllClient({
 state,
 storedBuildings = [],
 speciesList = [],
 supplies = null,
 waterOf = waterPer,
 now = 0,
}) {
 const stored = new Set(Array.isArray(storedBuildings) ? storedBuildings : []);
 const plots = (state?.plots || []).map((plot, plotIndex) => ({
  plotIndex,
  stored: stored.has(`plot_${plotIndex + 1}`),
  slots: [...(plot?.slots || [])],
  cooldowns: plot?.cooldowns || [],
 }));
 const openPlots = plots.filter(p => !p.stored && freeCellsByRow(p, now).length > 0);
 const openCells = openPlots.reduce((sum, p) => sum + freeCellsByRow(p, now).reduce((s, r) => s + r.length, 0), 0);
 const limited = supplies !== null && supplies !== undefined;
 const remainingSeeds = Object.fromEntries(speciesList.map(sp => [sp, limited ? Math.max(0, Number(supplies?.seeds?.[sp] ?? 0)) : Infinity]));
 let remainingWater = limited ? Math.max(0, Number(supplies?.water ?? 0)) : Infinity;

 const bySpecies = new Map(speciesList.map(sp => [sp, {
  plots: new Set(),
  idealPlots: new Set(),
  cells: 0,
  idealCells: 0,
  haveSeeds: limited ? Math.max(0, Number(supplies?.seeds?.[sp] ?? 0)) : null,
  shortSeeds: 0,
 }]));
 const steps = [];
 let totalWaterNeeded = 0;
 let idealWaterNeeded = 0;
 let plannedCells = 0;

 const canPlaceOnPlot = (plot, species) => {
  const kinds = new Set(plot.slots.filter(Boolean).map(slot => slot.species));
  return kinds.has(species) || kinds.size < MAX_SPECIES_PER_PLOT;
 };

 const sowRow = (plot, cells, species) => {
  const entry = bySpecies.get(species);
  const perCellWater = Math.max(0, Number(waterOf(species)) || 0);
  entry.idealCells += cells.length;
  entry.idealPlots.add(plot.plotIndex);
  idealWaterNeeded += cells.length * perCellWater;

  const haveSeeds = remainingSeeds[species] ?? 0;
  const maxByWater = perCellWater > 0 ? Math.floor(remainingWater / perCellWater) : cells.length;
  const take = Math.min(cells.length, haveSeeds, maxByWater);
  if (take <= 0) return 0;
  const chosen = cells.slice(0, take);
  for (const i of chosen) plot.slots[i] = { type: "crop", species };
  if (limited) {
   remainingSeeds[species] -= take;
   remainingWater -= take * perCellWater;
  }
  steps.push({ plotIndex: plot.plotIndex, cells: chosen, species });
  entry.cells += take;
  entry.plots.add(plot.plotIndex);
  plannedCells += take;
  totalWaterNeeded += take * perCellWater;
  return take;
 };

 if (openPlots.length > 0 && speciesList.length > 0) {
  if (speciesList.length <= openPlots.length) {
   const base = Math.floor(openPlots.length / speciesList.length);
   const rem = openPlots.length % speciesList.length;
   let cursor = 0;
   for (let sIndex = 0; sIndex < speciesList.length; sIndex += 1) {
    const share = base + (sIndex < rem ? 1 : 0);
    const assigned = openPlots.slice(cursor, cursor + share);
    cursor += share;
    const primary = speciesList[sIndex];
    for (const plot of assigned) {
     const sp = canPlaceOnPlot(plot, primary) ? primary : speciesList.find(cand => canPlaceOnPlot(plot, cand));
     if (!sp) continue;
     for (const row of freeCellsByRow(plot, now)) sowRow(plot, row, sp);
    }
   }
  } else {
   const workRows = [];
   for (const plot of openPlots) {
    for (const cells of freeCellsByRow(plot, now)) workRows.push({ plot, cells });
   }
   let idx = 0;
   for (const item of workRows) {
    let picked = null;
    for (let tries = 0; tries < speciesList.length; tries += 1) {
     const cand = speciesList[(idx + tries) % speciesList.length];
     if (canPlaceOnPlot(item.plot, cand)) {
      picked = cand;
      idx = (idx + tries + 1) % speciesList.length;
      break;
     }
    }
    if (picked) sowRow(item.plot, item.cells, picked);
   }
  }
 }

 const shortSeedIds = [];
 for (const [sp, entry] of bySpecies) {
  if (limited && entry.idealCells > entry.haveSeeds) {
   entry.shortSeeds = entry.idealCells - entry.haveSeeds;
   shortSeedIds.push(sp);
  }
 }
 const haveWater = limited ? Math.max(0, Number(supplies?.water ?? 0)) : null;
 const shortWater = limited ? Math.max(0, idealWaterNeeded - haveWater) : 0;

 return {
  steps,
  openPlots: openPlots.length,
  openCells,
  plannedCells,
  bySpecies,
  totalWaterNeeded,
  idealWaterNeeded,
  haveWater,
  shortWater,
  shortSeedIds,
 };
}

function shortHours(h) {
 const m = Math.round(h * 60), H = Math.floor(m / 60), r = m % 60;
 return !m ? "0" : m < 60 ? `${m}p` : !r && H >= 24 && H % 24 === 0 ? `${H / 24}n` : `${H}g${r ? String(r).padStart(2, "0") : ""}`;
}

export function openSowAllDialog({
 state,
 getState = () => state,
 items,
 wallet,
 connected,
 decorations,
 initialSeed = null,
 now = Date.now(),
 busy = false,
 onBuyCharm = null,
 onPlantAll,
 onOpenStore,
 onOpenSeedStore,
 returnFocus = document.activeElement,
}) {
 document.getElementById("sowAllSheet")?.remove();
 const storedBuildings = decorations?.storedBuildings || [];
 const curState = () => getState() || state;
 const curSnap = () => wallet?.snapshot;
 const curSupplies = () => (connected ? curSnap()?.garden?.supplies || { seeds: {}, water: 0 } : null);
 const curCharmUntil = () => Number(curSnap()?.garden?.premium?.passes?.sow_charm || 0);
 const isCharmActive = () => !connected || curCharmUntil() > Date.now();
 const charmCatalogItem = () => curSnap()?.catalog?.find(i => i.id === "sow_charm") || { id: "sow_charm", price: 200000, durationDays: 7 };

 const selected = [];
 const seedDefaultSelection = () => {
  if (selected.length || !initialSeed) return;
  const unlocked = DB.crops.filter(c => c.level <= curState().level);
  const sup = curSupplies();
  if (unlocked.some(c => c.id === initialSeed) && (!connected || (sup?.seeds?.[initialSeed] || 0) > 0)) {
   selected.push(initialSeed);
  }
 };
 seedDefaultSelection();
 let inStockOnly = false;
 let submitting = false;
 let buyError = "";

 const dialog = el("dialog", {
  id: "sowAllSheet",
  class: "owl-letter sow-all-sheet",
  "aria-labelledby": "sowAllTitle",
 });
 const body = el("div", { class: "sow-all-body" });
 const close = () => {
  if (submitting) return;
  if (dialog.open) dialog.close();
 };
 dialog.addEventListener("close", () => {
  dialog.remove();
  (returnFocus?.isConnected ? returnFocus : $("plantAllButton"))?.focus();
 });
 dialog.append(
  el("div", { class: "popover-heading" }, [
   el("h2", { id: "sowAllTitle", text: "Gieo cả vườn" }),
   iconButton("close", "Đóng gieo cả vườn", close, { class: "gp-close" }),
  ]),
  body,
 );
 closeOnBackdrop(dialog, close);
 ($("gameShell") || document.body).append(dialog);

 function renderLocked() {
  const openStats = countOpenGardenPlots(curState(), storedBuildings, now);
  const snap = curSnap();
  const item = charmCatalogItem();
  const price = packTotal(item, 1);
  const days = Number(item.durationDays || 7);
  const spendable = Number(snap?.wallet?.spendable ?? 0);
  const hasWallet = !connected || Boolean(snap);
  const short = connected && snap ? Math.max(0, price - spendable) : 0;
  const canBuyNow = Boolean(onBuyCharm) && hasWallet && short === 0 && !submitting && !busy;

  const buyBtn = button("", async () => {
   if (!onBuyCharm) {
    close();
    onOpenStore?.("premium");
    return;
   }
   if (!canBuyNow) return;
   submitting = true;
   buyError = "";
   renderLocked();
   try {
    await onBuyCharm();
    submitting = false;
    seedDefaultSelection();
    if (dialog.isConnected) {
     if (isCharmActive()) renderActive();
     else renderLocked();
    }
   } catch (e) {
    submitting = false;
    buyError = e?.message || "Chưa mua được bùa, thử lại nhé.";
    if (dialog.isConnected) renderLocked();
   }
  }, { class: "primary sow-go-btn", disabled: Boolean(onBuyCharm) && !canBuyNow });

  const btnText = !onBuyCharm
   ? "Mở Cửa hàng › Cao cấp"
   : submitting
    ? "Đang mua & kích hoạt…"
    : !hasWallet
     ? "Đang nối ví Gringotts…"
     : short > 0
      ? `Thiếu ${num(short)} Galleons`
      : `Mua & kích hoạt · ${num(price)} G`;
  if (onBuyCharm && hasWallet) buyBtn.append(pixelIcon("coin", 1));
  buyBtn.append(el("span", { text: btnText }));

  body.replaceChildren(
   el("div", { class: "sow-locked-card" }, [
    el("div", { class: "sow-locked-art" }, [visualItemIcon(items, "sow_charm", { size: 68, kind: "pass" })]),
    el("strong", { class: "sow-locked-title", text: "Bùa chăm vườn huyền thoại" }),
    el("span", {
     class: "sow-locked-meta",
     text: `Hiệu lực ${days} ngày · ${num(price)} Galleons${item.sale ? ` (−${item.sale.percent}%)` : ""} · Cấp 250+`,
    }),
    el("p", {
     class: "sow-locked-copy",
     text: `Kích hoạt bùa để trồng đồng loạt toàn bộ ${openStats.openPlots} thửa đất trống (${num(openStats.freeCells)} ô) chỉ với 1 lần chạm. Chọn 1 hoặc nhiều loại nông sản, vườn tự chia đều các thửa cho bạn.`,
    }),
    connected && snap ? el("span", {
     class: `sow-locked-balance${short > 0 ? " is-short" : ""}`,
     text: short > 0 ? `Ví hiện có: ${num(spendable)} G · thiếu ${num(short)} G` : `Ví hiện có: ${num(spendable)} Galleons`,
    }) : null,
    buyError ? el("p", { class: "sow-locked-error", role: "alert", text: buyError }) : null,
    el("div", { class: "sow-locked-actions" }, [buyBtn]),
   ]),
  );
 }

 function renderActive() {
  const scrolled = body.querySelector(".sow-all-grid")?.scrollTop || 0, tapped = document.activeElement?.dataset?.sowCrop;
  const activeState = curState();
  const supplies = curSupplies();
  const charmUntil = curCharmUntil();
  const unlockedCrops = DB.crops.filter(c => c.level <= activeState.level);
  const plan = planPlantAllClient({ state: activeState, storedBuildings, speciesList: selected, supplies, now });
  const visibleCrops = inStockOnly && connected
   ? unlockedCrops.filter(c => (supplies?.seeds?.[c.id] || 0) > 0 || selected.includes(c.id))
   : unlockedCrops;

  const banner = el("div", { class: "sow-all-banner" }, [
   el("div", { class: "sow-all-banner-art" }, [visualItemIcon(items, "sow_charm", { size: 40, kind: "pass" })]),
   el("div", { class: "sow-all-banner-copy" }, [
    el("div", { class: "sow-all-banner-head" }, [
     el("strong", { text: "Bùa chăm vườn huyền thoại" }),
     el("span", { class: "sow-all-timer", text: connected ? passTimeLeft(charmUntil) : "Xem thử" }),
    ]),
    el("small", {
     text: `Đang trống ${plan.openPlots} thửa (${num(plan.openCells)} ô)${connected ? ` · Nước tưới: ${num(supplies?.water || 0)}` : ""}`,
    }),
   ]),
  ]);

  const toolbar = el("div", { class: "sow-all-toolbar" }, [
   el("span", { class: "sow-all-sel-count", text: selected.length ? `Đã chọn ${selected.length} loại · tự chia đều` : "Chạm chọn 1 hoặc nhiều loại cây" }),
   el("div", { class: "sow-all-tools" }, [
    ...(connected ? [button(inStockOnly ? "Hiện tất cả" : "Chỉ có hạt", () => { inStockOnly = !inStockOnly; renderActive(); }, { class: "gp-chip", "aria-pressed": String(inStockOnly) })] : []),
    ...(selected.length ? [button("Bỏ chọn", () => { selected.length = 0; renderActive(); }, { class: "gp-chip" })] : []),
   ]),
  ]);

  const grid = el("div", { class: "sow-all-grid", role: "group", "aria-label": "Chọn loại nông sản để gieo cả vườn" });
  for (const crop of visibleCrops) {
   const isSelected = selected.includes(crop.id);
   const have = connected ? Number(supplies?.seeds?.[crop.id] ?? 0) : null;
   const split = plan.bySpecies.get(crop.id);
   const plotCount = split?.idealPlots?.size || 0;
   const shareLabel = split ? (plotCount >= 1 && split.idealCells === plotCount * 9 ? `${plotCount} thửa` : `${split.idealCells} ô`) : "";
   const tile = el("button", {
    type: "button",
    class: `sow-crop-tile${isSelected ? " is-selected" : ""}${connected && have === 0 ? " is-empty-stock" : ""}`,
    "aria-pressed": String(isSelected),
    "data-sow-crop": crop.id,
    onclick: () => {
     const idx = selected.indexOf(crop.id);
     if (idx >= 0) selected.splice(idx, 1);
     else if (selected.length < MAX_SELECTED_CROPS) selected.push(crop.id);
     renderActive();
    },
   }, [
    have !== null ? el("span", { class: `sow-stock-badge${have === 0 ? " is-zero" : ""}`, text: `×${num(have)}` }) : null,
    isSelected && shareLabel ? el("span", { class: "sow-share-badge", text: shareLabel }) : null,
    el("div", { class: "sow-crop-art" }, [visualItemIcon(items, crop.id, { size: 38, kind: "harvest" })]),
    el("strong", { class: "sow-crop-name", text: crop.label }),
    el("small", { class: "sow-crop-time", text: shortHours(realHours(crop, activeState.level)) }),
   ]);
   grid.append(tile);
  }
  if (!visibleCrops.length) {
   grid.append(el("p", { class: "empty", text: "Kho chưa còn hạt giống nào. Bấm «Hiện tất cả» hoặc ghé Cửa hàng mua thêm nhé." }));
  }

  const summary = el("div", { class: "sow-all-summary" });
  if (!selected.length) {
   summary.append(el("p", { class: "meta", text: `Chọn 1 loại để phủ kín cả ${plan.openPlots} thửa, hoặc chọn nhiều loại để tự chia đều các thửa trống.` }));
  } else {
   const pills = el("div", { class: "sow-split-pills" });
   for (const sp of [...selected].reverse()) { // one row to swipe, the newest pick first: the window keeps its height
    const info = plan.bySpecies.get(sp);
    const label = CROP[sp]?.label || sp;
    const plotsText = info.plots.size ? `${info.plots.size} thửa · ` : "";
    const shortNote = info.shortSeeds > 0 ? ` (thiếu ${num(info.shortSeeds)} hạt)` : "";
    pills.append(el("span", { class: `sow-split-pill${info.shortSeeds > 0 ? " is-short" : ""}`, text: `${label}: ${plotsText}${info.cells} ô${shortNote}` }));
   }
   summary.append(pills);
   const waterText = plan.shortWater > 0
    ? `Thiếu ${num(plan.shortWater)} nước tưới (cần ${num(plan.idealWaterNeeded)}, có ${num(plan.haveWater)})`
    : `Tổng dự kiến: ${num(plan.plannedCells)}/${num(plan.openCells)} ô · tốn ${num(plan.totalWaterNeeded)} nước`;
   summary.append(el("p", { class: `sow-water-line${plan.shortWater > 0 || plan.shortSeedIds.length ? " is-warn" : ""}`, text: waterText }));
  }

  const footer = el("div", { class: "sow-all-footer" });
  if (connected && plan.shortSeedIds.length) {
   footer.append(button("Mua hạt thiếu", () => {
    close();
    onOpenSeedStore?.(plan.shortSeedIds);
   }, { class: "sow-restock-btn" }));
  } else if (connected && plan.shortWater > 0) {
   footer.append(button("Mua nước", () => {
    close();
    onOpenStore?.("water");
   }, { class: "sow-restock-btn" }));
  }

  const goText = submitting
   ? "Đang gieo toàn vườn…"
   : !selected.length
    ? "Chọn giống để gieo"
    : plan.plannedCells <= 0
     ? "Không đủ hạt hoặc nước"
     : `Gieo ${num(plan.plannedCells)} ô · ${selected.length} loại`;
  const goBtn = button("", async () => {
   if (submitting || busy || !selected.length || plan.plannedCells <= 0) return;
   submitting = true;
   renderActive();
   try {
    await onPlantAll([...selected], plan);
    submitting = false;
    close();
   } catch {
    submitting = false;
    if (dialog.isConnected) renderActive();
   }
  }, { class: "primary sow-go-btn", disabled: submitting || busy || !selected.length || plan.plannedCells <= 0 });
  goBtn.append(pixelIcon("sow", 1), el("span", { text: goText }));
  footer.append(goBtn);

  body.replaceChildren(banner, toolbar, grid, summary, footer);
  // the list is new: back to where the player was
  grid.scrollTop = scrolled;
  if (tapped) grid.querySelector(`[data-sow-crop="${tapped}"]`)?.focus({ preventScroll: true });
 }

 if (isCharmActive()) renderActive();
 else renderLocked();
 dialog.showModal();
 dialog.querySelector(".gp-close")?.focus();
}
