// «Bày gọn» (Đại tu Đợt 4, 24/12/2026): what pressing the button moves, worked out before anything is sent. The page draws
// this plan over the garden as the preview and sends its `moves`; server garden-tidy-core.js checks and applies the same list.
// Rule: whatever the member placed stays where it is unless a field, pen, path or prop of the new map needs that ground.
import {defaultDecorFootprint, defaultDecorSpot} from './default-decor.mjs?v=27.1.24';
import {defaultDecorHome} from './decor-placement-ui.mjs?v=27.1.24';
import {decorSpot} from './decor-runtime.mjs?v=27.1.24';
import {button, el} from './ui-utils.mjs?v=27.1.24';
import {auditGardenOverlaps, evaluateDecorSpot, planOverlapResolution} from './garden-spatial-registry.mjs?v=27.1.24';

const builtIds = state => (state.built ?? []).map(b => (typeof b === 'object' ? b?.id : b));
const ownedDefaults = state => [
  ...(state.decorations ?? []),
  ...Object.entries(state.keepsakes ?? {}).filter(([, n]) => Number(n) > 0).map(([id]) => `keepsake:${id}`),
  ...(builtIds(state).includes('pond_1') ? [] : ['scene:pond']),
];
const count = moves => ({moves: moves.map(({itemId, isDefault, to, facing}) => ({itemId, isDefault, to, ...(facing !== undefined && {facing})})),
  relocated: moves.filter(m => m.to).length, stashed: moves.filter(m => !m.to).length});

/** The decorations after `moves`, as the server leaves them. */
export function withMoves(decorations, moves) {
  const out = structuredClone(decorations ?? {}), hidden = new Set(out.hiddenDefaults ?? []);
  out.placements ??= []; out.positions ??= {}; out.rotations ??= {}; out.defaultPositions ??= {};
  for (const {itemId, isDefault, to, facing} of moves) {
    if (isDefault) {
      if (to) { hidden.delete(itemId); out.defaultPositions[itemId] = [...to]; } else hidden.add(itemId);
    } else if (to) {
      out.positions[itemId] = [...to];
      if (facing) out.rotations[itemId] = facing;
    } else {
      out.placements[out.placements.indexOf(itemId)] = null;
      delete out.positions[itemId];
    }
  }
  out.hiddenDefaults = [...hidden];
  return out;
}

/** Old map → «Chữ L». `scene` and `stage` are the garden on the new map. */
export function planTidy({scene, stage, state, decorations, assetOf = null}) {
  const hidden = new Set(decorations.hiddenDefaults ?? []);
  const waiting = ownedDefaults(state).filter(id => !hidden.has(id) && !defaultDecorSpot(decorations, id)); // never moved: they go to their new homes
  const ctx = {map: scene, stage, state, assetOf};
  const conflicts = auditGardenOverlaps({...ctx, decorations: {...decorations, hiddenDefaults: [...hidden, ...waiting]}});
  const cleared = withMoves(decorations, conflicts.map(c => ({itemId: c.id, isDefault: c.isDefault, to: null})));
  for (const id of waiting) {
    const at = defaultDecorHome(id, scene, stage, state.decorationRotations, builtIds(state)), footprint = defaultDecorFootprint(id);
    const facing = state.decorationRotations?.[id] === 'right' ? 'right' : 'default';
    if (at && !evaluateDecorSpot(at[0], at[1], {...ctx, decorations: cleared, itemId: id, facing, footprint}).ok)
      conflicts.push({id, isDefault: true, label: id, at, facing, footprint});
  }
  return count(planOverlapResolution({...ctx, conflicts, decorations}));
}

/** «Trả về như cũ»: the arrangement kept in `backup`, with pieces put out since then on the spots they have now. */
export function restoredDecorations({state, decorations, backup}) {
  const old = backup.decorations, owned = new Set(decorations.owned ?? []), back = new Set(old.placements.filter(id => owned.has(id)));
  const later = (decorations.placements ?? []).filter(id => id && !back.has(id));
  const had = new Set(backup.defaults), newer = new Set(ownedDefaults(state).filter(id => !had.has(id)));
  const pick = (from, ids) => Object.fromEntries(Object.entries(from ?? {}).filter(([id]) => ids.has(id)));
  return {later, newer, decorations: {...decorations,
    placements: [...old.placements.map(id => (back.has(id) ? id : null)), ...later],
    positions: {...pick(old.positions, back), ...Object.fromEntries(later.map(id => [id, decorSpot(decorations, id)]))},
    rotations: {...decorations.rotations, ...pick(old.rotations, back)},
    defaultPositions: {...pick(old.defaultPositions, had), ...pick(decorations.defaultPositions, newer)},
    hiddenDefaults: [...(old.hiddenDefaults ?? []).filter(id => had.has(id)), ...(decorations.hiddenDefaults ?? []).filter(id => newer.has(id))]}};
}

/** «Chữ L» → old map. An old piece goes back exactly; only later pieces, or one a newer building now covers, look for room. */
export function planRestore({scene, stage, state, decorations, backup, assetOf = null}) {
  const plan = restoredDecorations({state, decorations, backup}), known = new Set(backup.built);
  const conflicts = auditGardenOverlaps({map: scene, stage, state, decorations: plan.decorations, assetOf}).filter(c =>
    plan.later.includes(c.id) || plan.newer.has(c.id) || /^(?:plot|pen)_/.test(c.blockedById ?? '') && !known.has(c.blockedById));
  return {...count(planOverlapResolution({map: scene, stage, state, decorations: plan.decorations, conflicts, assetOf})), decorations: plan.decorations};
}

/** The preview's bar: what will happen in one line, «Thôi» and the button that does it. The garden behind it is the preview. */
export function showTidyBar({op, plan, onConfirm, onClose}) {
  const tidy = op === 'tidy', status = el('span', {class: 'decor-bar-where', role: 'status', text: [
    plan.relocated ? `Dời ${plan.relocated} món` : '', plan.stashed ? `cất ${plan.stashed} món vào kho` : '',
  ].filter(Boolean).join(' · ').replace(/^c/, 'C') || 'Đồ đang bày giữ nguyên chỗ'});
  const close = () => { bar.remove(); document.body.classList.remove('placing-decor'); onClose(); };
  const back = button('Thôi', close), go = button(tidy ? 'Bày gọn' : 'Trả về như cũ', async () => {
    back.disabled = go.disabled = true;
    try { await onConfirm(); close(); } catch (e) { back.disabled = go.disabled = false; status.textContent = e.message; }
  }, {class: 'primary decor-bar-apply'});
  const bar = el('div', {class: 'decor-bar tidy-bar', role: 'dialog', 'aria-labelledby': 'tidyTitle'}, [
    el('div', {class: 'decor-bar-text'}, [el('strong', {id: 'tidyTitle', text: tidy ? 'Xem trước vườn bày gọn' : 'Xem trước vườn như cũ'}), status]),
    el('div', {class: 'decor-bar-row'}, [back, go]),
  ]);
  document.getElementById('gameShell').append(bar);
  document.body.classList.add('placing-decor');
  go.focus({preventScroll: true});
}
