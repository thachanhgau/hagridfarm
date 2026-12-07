import {decorSpot, decorFacingFor} from './decor-runtime.mjs?v=27.1.10';
import {defaultDecorFootprint, defaultDecorSpot} from './default-decor.mjs?v=27.1.10';
import {decorSpotProblem, defaultDecorHome} from './decor-placement-ui.mjs?v=27.1.10';

export async function changeDefaultDecorationVisibility(ctx, itemId, visible) {
  const decorations = ctx.getDecorations?.() ?? {};
  if (visible) {
    const state = ctx.getState?.();
    const stage = ctx.getStage?.();
    const next = {...decorations, hiddenDefaults: (decorations.hiddenDefaults ?? []).filter(id => id !== itemId)};
    // 1. Check whether the restored default's own spot is now covered by a bought item, moved default, plot, pen, or reserved zone.
    const home = defaultDecorSpot(decorations, itemId) ?? defaultDecorHome(itemId, ctx.map, stage, state?.decorationRotations, state?.built);
    if (home) {
      const facing = state?.decorationRotations?.[itemId] === 'right' ? 'right' : 'default';
      const clash = decorSpotProblem(home[0], home[1], {
        map: ctx.map, stage, state, decorations: next, itemId, facing, footprint: defaultDecorFootprint(itemId), assetOf: ctx.assetOf,
      });
      if (clash && /Chồng|đồ trang trí của vườn|thửa|chuồng|kỷ vật|Bí Rợ|lò sưởi|bàn tiệc|hồ/.test(clash)) {
        ctx.notify?.(`Vị trí cũ đang có món đã mua hoặc trang trí đang bày (${clash}) Hãy chọn «Đặt» để chuyển sang chỗ trống hoặc dời món đó trước.`);
        return {ok: false};
      }
    }
    // 2. Also preserve the legacy check: putting a default back must never invalidate any currently placed bought piece.
    for (const raw of decorations.placements ?? []) {
      const id = typeof raw === 'object' && raw ? raw.itemId ?? raw.id : raw;
      const at = id && decorSpot(decorations, id);
      if (!at) continue;
      const options = {map: ctx.map, stage, state, itemId: id, facing: decorFacingFor(decorations, id), asset: ctx.assetOf?.(id), iso: ctx.iso, assetOf: ctx.assetOf};
      if (!decorSpotProblem(...at, {...options, decorations}) && decorSpotProblem(...at, {...options, decorations: next})) {
        ctx.notify?.('Vị trí cũ đang có món đã mua hoặc trang trí đang bày. Hãy dời món đó trước khi đặt lại.');
        return {ok: false};
      }
    }
  }
  return ctx.run(null, visible ? 'Đã đặt lại trang trí của vườn.' : 'Đã cất trang trí · con có thể đặt món đã mua vào chỗ trống.', {action: 'setDefaultDecorationVisibility', itemId, visible});
}
