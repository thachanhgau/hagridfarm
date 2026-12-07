// Garden expansion phase 3 «Vườn Cây Cổ Thụ»: the upgraded orchard dock, tree maturity tiers (1→4),
// Trái Hoàng Kim procs, 1-click Mua & Trồng, «Rung cây hái lộc» and «Hầm ủ quả» shortcuts.
// Everything comes from snapshot.orchard (server garden-orchard-core); this module renders it and emits actions.
import {el, button, num, duration, itemDisplayName, itemArtVisual, packTotal} from './ui-utils.mjs?v=27.1.10';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.10';

const EDGE_STEPS = 3;
export const SAPLINGS = Object.freeze({apple: {label: 'Táo', item: 'sapling_apple'}, pear: {label: 'Lê', item: 'sapling_pear'}, plum: {label: 'Mận', item: 'sapling_plum'}});

/** «Việc bác Hagrid nhờ» card line: step N of M and the price (0 Galleons; the crops show as chips). */
export const edgeStepText = (step, total, galleons = 0) => `Việc bác Hagrid nhờ · bước ${step}/${total} · ${num(galleons)} Galleons`;

const ripeAt = (tree, now) => Boolean(tree && (tree.ripe || Number(tree.readyAt) <= now));

/** From the unlock level until the orchard stands: Hagrid's next request and the steps done. */
export const edgeProgress = (edge, level) => (!edge || level < edge.unlockLevel || edge.step >= EDGE_STEPS ? null : {next: `edge_${edge.step + 1}`, text: `${edge.step}/${EDGE_STEPS}`});

/** Six pits: empty, growing (with readyAt + tier metadata) or ripe. */
export const treeTiles = (orchard, now) => (orchard?.trees || []).map((tree, index) => (!tree ? {index, state: 'empty'}
 : {
  index, state: ripeAt(tree, now) ? 'ripe' : 'growing', kind: tree.kind, readyAt: Number(tree.readyAt),
  ...(Number.isSafeInteger(tree.tier) ? {tier: tree.tier, tierLabel: tree.tierLabel, harvests: tree.harvests || 0, fruit: tree.fruit, goldenPct: tree.goldenPct, nextTierAt: tree.nextTierAt ?? null} : {}),
 }));

export const ripeCount = (orchard, now) => treeTiles(orchard, now).filter(t => t.state === 'ripe').length;

/** Whether any magical fruit brew is currently craftable and under today's cap. */
export const canBrewAny = (orchard, inventory) => Boolean((orchard?.brews || []).some(b => (b.used || 0) < b.cap
 && Object.entries(b.cost || {}).every(([id, need]) => (inventory?.[id] || 0) >= need)));

/** Sapling kinds to pick from with their stock; the selection falls to one in stock. */
export function saplingChoices(orchard, selected) {
 const choices = Object.entries(SAPLINGS).map(([id, s]) => ({id, label: s.label, count: Number(orchard?.saplings?.[id]) || 0}));
 const id = choices.find(c => c.id === selected && c.count)?.id ?? choices.find(c => c.count)?.id ?? selected ?? 'apple';
 return {choices, selected: id};
}

/** Toast after «Hái quả»: «Táo ×4 · Lê ×4». */
export const harvestText = items => Object.entries(items || {}).filter(([, n]) => n > 0).map(([id, n]) => `${itemDisplayName(id, id)} ×${num(n)}`).join(' · ');

/** Celebratory toast including Trái Hoàng Kim, Nước phép, XP and tier-ups. */
export function harvestSummaryText(receipt) {
 const base = harvestText(receipt?.items);
 if (!base) return 'Đã hái quả.';
 const extras = [];
 if (receipt?.golden?.length) extras.push(`✨ ${receipt.golden.length} Trái Hoàng Kim (×2!)`);
 if (receipt?.boost) extras.push(`+${num(receipt.boost)} Nước phép`);
 if (receipt?.xp) extras.push(`+${num(receipt.xp)} XP`);
 if (receipt?.tieredUp?.length) extras.push(receipt.tieredUp.map(u => `Hố ${u.spot + 1} lên ${u.label}!`).join(', '));
 return extras.length ? `${base} · ${extras.join(' · ')}` : base;
}

/**
 * Header facts for pit `index` (null when out of range): the tree's state, clock, yield (tier-aware),
 * same-kind count, and whole-orchard ripe count / next ripe time for «Hái».
 */
export function pitInfo(orchard, index, now) {
 const tiles = treeTiles(orchard, now), tile = tiles[index];
 if (!tile) return null;
 const growing = tiles.filter(t => t.state === 'growing');
 return {
  ...tile, perHarvest: Number(tile.fruit ?? orchard.fruitPerTree) || 0, treeMs: Number(orchard.treeMs) || 0,
  sameKind: tile.kind ? tiles.filter(t => t.kind === tile.kind).length : 0,
  ripeTotal: tiles.filter(t => t.state === 'ripe').length,
  nextRipeAt: growing.length ? Math.min(...growing.map(t => t.readyAt)) : null,
 };
}

/** Pit to show when nothing valid is picked: the first ripe tree, else the first tree, else pit 0. */
export const defaultPit = tiles => {const ripe = tiles.findIndex(t => t.state === 'ripe'); return ripe >= 0 ? ripe : Math.max(0, tiles.findIndex(t => t.state !== 'empty'));};

const tierStars = tier => (tier >= 4 ? '★★★★' : tier === 3 ? '★★★' : tier === 2 ? '★★' : '');

/**
 * The upgraded «Vườn Cây Cổ Thụ» dock.
 * Supports: tier badges, golden-fruit chance, 1-click Mua & Trồng when out of saplings,
 * «Rung cây hái lộc» mini-game button, «Ủ quả» workshop button, and map-synced pit selection.
 */
export function createOrchardDock({dock, act, onBuy, onQuickBuy, onShake, onBrew}) {
 let sapling = 'apple', chosen = false, pit = null, confirm = null, last = null, tray = null;
 const art = (key, size, fallback) => itemArtVisual(key, size) || pixelIcon(fallback, size >= 32 ? 2 : 1);
 const stat = (name, value, label, cls = '') => el('span', {class: 'stat' + (cls ? ' ' + cls : ''), title: label, 'aria-label': label}, [pixelIcon(name, 1), value]);
 const timer = at => el('span', {'data-until': at, 'data-prefix': '', text: duration(at - last.now)});
 const tool = (name, short, label, fn, extra = '', disabled = false) => {
  const b = button('', fn, {class: 'orchard-tool' + extra, 'aria-label': label, title: label, disabled});
  b.append(pixelIcon(name, 2), el('span', {text: short}));
  return b;
 };

 function render(ctx) {
  last = ctx;
  const {orchard, now} = ctx;
  dock.classList.toggle('orchard-sow', Boolean(orchard));
  if (!orchard) {dock.replaceChildren(); tray = null; return;}
  const tiles = treeTiles(orchard, now), pick = saplingChoices(orchard, sapling);
  if (!chosen) sapling = pick.selected;
  if (!tiles[pit]) pit = defaultPit(tiles);
  const info = pitInfo(orchard, pit, now);
  if (info.state === 'empty') confirm = null;
  const name = SAPLINGS[info.kind]?.label ?? info.kind, fruit = n => `${num(n)} ${itemDisplayName(info.kind, name)}`;
  const shakeReady = Boolean(orchard.shake?.available);
  const shakeDone = Boolean(orchard.shake?.doneToday);
  const hasTrees = tiles.some(t => t.state !== 'empty');
  const brewReady = canBrewAny(orchard, ctx.inventory);

  let portrait, titleNode, facts, side = null, go;
  if (info.state === 'empty') {
   const s = SAPLINGS[sapling], have = pick.choices.find(c => c.id === sapling)?.count || 0;
   const storeRow = (ctx.catalog || []).find(i => i.id === s.item);
   const unitPrice = storeRow ? packTotal(storeRow, 1) : 120;
   const canAfford = !Number.isFinite(ctx.galleons) || ctx.galleons >= unitPrice;
   portrait = art(s.item, 48, 'seed');
   titleNode = el('strong', {text: `Cây ${s.label.toLowerCase()} non`});
   facts = pick.choices.map(c => {
    const b = button('', () => {sapling = c.id; chosen = true; render(ctx);}, {'aria-pressed': String(c.id === sapling), 'aria-label': `Cây ${c.label.toLowerCase()} non · ${num(c.count)}`, title: `Cây ${c.label.toLowerCase()} non`});
    b.append(art(SAPLINGS[c.id].item, 32, 'seed'), el('span', {class: 'orchard-badge', 'aria-hidden': 'true', text: num(c.count)}));
    return b;
   });
   if (have) side = tool('shop', 'Mua', 'Mua cây non ở Cửa hàng', () => onBuy?.());
   if (have) {
    go = {glyph: 'sow', label: 'Trồng', fn: () => act({action: 'orchard', kind: 'plant', spot: info.index, sapling}, `Trồng cây ${s.label.toLowerCase()} · hố ${info.index + 1}.`)};
   } else if (onQuickBuy) {
    go = {
     glyph: 'coin', label: `Mua ${num(unitPrice)} G`, disabled: !canAfford,
     aria: canAfford ? `Mua cây ${s.label.toLowerCase()} non (${num(unitPrice)} G) và trồng ngay` : `Cần ${num(unitPrice)} G để mua cây non`,
     fn: canAfford ? () => onQuickBuy(s.item, sapling, info.index) : null,
    };
   } else {
    go = {glyph: 'shop', label: 'Mua', fn: () => onBuy?.()};
   }
  } else {
   const ripe = info.state === 'ripe', stock = Number(ctx.inventory?.[info.kind]) || 0;
   const tier = info.tier || 1, tierLabel = info.tierLabel || 'Cây non';
   portrait = art(ripe ? info.kind : 'sapling_' + info.kind, 48, 'orchard');
   titleNode = el('strong', {class: 'orchard-tree-title'}, [
    el('span', {text: `Cây ${name.toLowerCase()}`}),
    el('em', {class: `orchard-tier-pill tier-${tier}`, text: tier >= 4 ? `★ ${tierLabel}` : `Bậc ${tier} · ${tierLabel}`}),
   ]);
   facts = [
    ripe ? stat('check', 'Chín', 'Đã chín') : stat('clock', timer(info.readyAt), 'Chín sau ' + duration(info.readyAt - now)),
    ...(info.perHarvest ? [stat('fruit', '×' + num(info.perHarvest), `Mỗi lần hái ${fruit(info.perHarvest)}`)] : []),
    ...(info.goldenPct ? [stat('star', `${info.goldenPct}%`, `Tỷ lệ Trái Hoàng Kim (×2 quả + Nước phép): ${info.goldenPct}%`, 'is-gold')] : []),
    ...(info.nextTierAt ? [stat('orchard', `${num(info.harvests || 0)}/${num(info.nextTierAt)}`, `Tiến độ lên bậc tiếp theo: ${num(info.harvests || 0)}/${num(info.nextTierAt)} vụ`)] : []),
    ...(ctx.inventory ? [stat('chest', num(stock), `Kho: ${fruit(stock)}`)] : []),
   ];
   const felling = confirm === info.index;
   side = tool('close', felling ? 'Chặt?' : 'Chặt',
    felling ? `Xác nhận chặt cây ${name.toLowerCase()} (Bậc ${tier}) · hố ${info.index + 1}` : `Chặt cây ${name.toLowerCase()} · hố ${info.index + 1}`,
    felling ? () => {confirm = null; act({action: 'orchard', kind: 'fell', spot: info.index}, `Đã chặt cây ${name.toLowerCase()}.`);} : () => {confirm = info.index; render(ctx);},
    felling ? ' is-confirm' : '');
   go = info.ripeTotal ? {glyph: 'harvest', label: `Hái ×${info.ripeTotal}`, fn: () => act({action: 'orchard', kind: 'harvest'}, 'Hái quả.')}
    : {glyph: 'clock', wait: info.nextRipeAt};
  }

  const primary = button('', go.fn || (() => {}), {
   class: 'primary orchard-go', id: 'orchardHarvest', disabled: !go.fn || Boolean(go.disabled),
   'aria-label': go.aria || (go.wait ? 'Hái · chín sau ' + duration(go.wait - now) : go.label),
  });
  primary.append(pixelIcon(go.glyph, 1), go.wait ? timer(go.wait) : el('span', {text: go.label}));

  const pits = tiles.map(t => {
   const stars = t.state !== 'empty' ? tierStars(t.tier || 1) : '';
   const b = button('', () => {pit = t.index; confirm = null; render(ctx);}, {
    'aria-pressed': String(t.index === info.index),
    class: (t.state === 'ripe' ? 'is-ripe' : t.state === 'empty' ? 'is-empty' : '') + (t.tier >= 4 ? ' is-ancient' : ''),
    'aria-label': t.state === 'empty' ? `Hố ${t.index + 1} · trống` : `Hố ${t.index + 1} · ${SAPLINGS[t.kind]?.label ?? t.kind} · Bậc ${t.tier || 1} · ${t.state === 'ripe' ? 'chín' : 'còn ' + duration(t.readyAt - now)}`,
   });
   if (t.state === 'empty') b.append(pixelIcon('plus', 2));
   else {
    b.append(
     art(t.state === 'ripe' ? t.kind : 'sapling_' + t.kind, 40, 'orchard'),
     ...(stars ? [el('span', {class: 'orchard-pit-stars', 'aria-hidden': 'true', text: stars})] : []),
     el('span', {class: 'orchard-badge', 'aria-hidden': 'true', text: t.state === 'ripe' ? 'Chín' : duration(t.readyAt - now)}),
    );
   }
   return b;
  });

  const featureButtons = [];
  if (onShake) {
   const b = button('', () => onShake(), {
    id: 'orchardShakeBtn', class: 'orchard-feat-btn' + (shakeReady ? ' is-ready' : ''),
    disabled: !hasTrees || shakeDone,
    title: !hasTrees ? 'Trồng ít nhất 1 cây để rung cây hái lộc' : shakeReady ? 'Rung cây hái lộc (1 lần miễn phí/ngày!)' : 'Hôm nay đã rung cây rồi',
    'aria-label': shakeReady ? 'Rung cây hái lộc' : 'Đã rung cây hôm nay',
   });
   b.append(pixelIcon('star', 1), el('span', {text: shakeDone ? 'Đã rung' : 'Rung cây'}));
   featureButtons.push(b);
  }
  if (onBrew) {
   const b = button('', () => onBrew(), {
    id: 'orchardBrewBtn', class: 'orchard-feat-btn is-brew' + (brewReady ? ' is-ready' : ''),
    title: 'Hầm ủ quả phép bác Hagrid (Táo / Lê / Mận)',
    'aria-label': 'Hầm ủ quả phép',
   });
   b.append(pixelIcon('craft', 1), el('span', {text: 'Ủ quả'}));
   featureButtons.push(b);
  }

  const scrolled = tray?.scrollLeft || 0;
  tray = el('div', {class: 'item-tray orchard-tray', role: 'group', 'aria-label': 'Hố cây'}, pits);
  const featWrap = featureButtons.length ? el('div', {class: 'orchard-feature-actions'}, featureButtons) : null;
  dock.replaceChildren(
   el('div', {class: 'dock-portrait', 'aria-hidden': 'true'}, [portrait]),
   el('div', {class: 'seed-caption'}, [titleNode, info.state === 'empty' ? el('div', {class: 'item-tray orchard-pick', role: 'group', 'aria-label': 'Chọn cây non'}, facts) : el('span', {}, facts)]),
   ...(side ? [side] : []),
   primary,
   el('div', {class: 'seed-side'}, [tray, ...(featWrap ? [featWrap] : [])]),
  );
  tray.scrollLeft = scrolled;
 }

 return {
  render,
  rerender: () => last && render(last),
  selectPit: idx => {if (Number.isInteger(idx) && idx >= 0) {pit = idx; confirm = null; if (last) render(last);}},
  cancelConfirm: () => {confirm = null;},
 };
}
