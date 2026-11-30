// V27.2 Playful Garden FX: Interactive Toy Decor, Còi Bạc Gọi Đàn Thú (Herd Whistle),
// Noel Snow/Confetti bursts & 31/12 Tap-Anywhere House Fireworks. Pure 2D pixel FX; zero external assets.

export const HOUSE_COLORS = Object.freeze({
  gryffindor: Object.freeze(['#C75B4B', '#FFC36B', '#FFF0C2']),
  slytherin: Object.freeze(['#4CA86B', '#D6E4DC', '#9EE6B8']),
  ravenclaw: Object.freeze(['#5B9AE0', '#E2B866', '#D4EAFF']),
  hufflepuff: Object.freeze(['#F0C24B', '#FFF0B8', '#6B5D4D']),
  default: Object.freeze(['#F5D69A', '#B7DEE0', '#E07A9E']),
});

const bursts = [];
const MAX_BURSTS = 36;

function pushBurst(entry) {
  bursts.push(entry);
  if (bursts.length > MAX_BURSTS) bursts.splice(0, bursts.length - MAX_BURSTS);
  return entry;
}

export function decorToyReaction(itemId = '', label = '') {
  const hay = `${itemId} ${label}`.toLowerCase();
  if (/cauldron|brew|potion|vạc|nồi/.test(hay)) {
    return { kind: 'bubble', sound: 'bubble', colors: ['#6FE6D8', '#A9E5C2', '#FFE59E'], text: `🫧 ${label || 'Vạc thuốc'} sủi bọt lấp lánh mùi bơ và thảo dược!` };
  }
  if (/mandrake|nhân sâm|nhansam/.test(hay)) {
    return { kind: 'wiggle', sound: 'care', colors: ['#E07A9E', '#FFE299'], glyph: 'Ééé!', text: `🌱 ${label || 'Nhân sâm'} rụt đầu kêu «Ééé!» rồi cười khúc khích.` };
  }
  if (/lantern|candle|lamp|torch|hearth|fire|đèn|nến|lửa|brazi/.test(hay)) {
    return { kind: 'spark', sound: 'buy', colors: ['#FFC36B', '#FFF0B8', '#FF9F4A'], text: `✨ ${label || 'Đèn phép'} bừng sáng ấm áp cả góc vườn!` };
  }
  if (/xmas|snow|tree|pine|bell|wreath|tuyết|thông|chuông|noel|sleigh|santa|sock/.test(hay)) {
    return { kind: 'snow', sound: 'snow', colors: ['#E8F0ED', '#B7DEE0', '#FFC36B'], text: `❄ ${label || 'Đồ Giáng sinh'} rung nhẹ thả bụi tuyết lấp lánh!` };
  }
  if (/broom|bus|owl|cart|chổi|xe|cú|tent|lều|gate|arch|cổng/.test(hay)) {
    return { kind: 'twinkle', sound: 'owl', colors: ['#B7DEE0', '#F5D69A', '#E07A9E'], text: `🪄 ${label || 'Món đồ phép'} khẽ rung lên đầy hào hứng!` };
  }
  return { kind: 'spark', sound: 'rotate', colors: ['#F5D69A', '#B7DEE0', '#FFC36B'], text: `✨ ${label || 'Món trang trí'} tỏa tia phép lấp lánh!` };
}

export function triggerDecorToy(itemId, xy, label = '', now = performance.now()) {
  const reaction = decorToyReaction(itemId, label);
  if (Array.isArray(xy) && xy.length >= 2) {
    const count = reaction.kind === 'bubble' ? 9 : 11;
    const pts = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + ((i % 3) * 0.17);
      return {
        vx: Math.cos(angle) * (reaction.kind === 'bubble' ? 14 : 26),
        vy: reaction.kind === 'bubble' ? -(22 + (i % 4) * 9) : Math.sin(angle) * 20 - 22,
        color: reaction.colors[i % reaction.colors.length],
        size: reaction.kind === 'bubble' ? (i % 2 ? 4 : 3) : 3,
      };
    });
    pushBurst({ kind: reaction.kind, x: xy[0], y: xy[1] - 32, start: now, duration: 950, glyph: reaction.glyph || null, pts });
  }
  return reaction;
}

export function triggerHerdCall({ creatures = [], elves = [] } = {}, now = performance.now()) {
  let cCount = 0;
  let eCount = 0;
  for (const c of creatures) {
    if (!Array.isArray(c?.xy)) continue;
    const gold = Number(c.affinityLevel || 0) >= 6;
    pushBurst({
      kind: 'cheer',
      x: c.xy[0],
      y: c.xy[1] - 42,
      start: now + (cCount % 4) * 55,
      duration: 1200,
      glyph: gold ? '★' : '♥',
      color: gold ? '#FFE28A' : '#FF9FB2',
      pts: [
        { vx: -16, vy: -30, color: gold ? '#FFC36B' : '#FFF0C2', size: 3 },
        { vx: 16, vy: -34, color: gold ? '#FFF0B8' : '#E07A9E', size: 3 },
        { vx: 0, vy: -42, color: '#B7DEE0', size: 2 },
      ],
    });
    cCount += 1;
  }
  for (const e of elves) {
    if (!Array.isArray(e?.xy)) continue;
    pushBurst({
      kind: 'cheer',
      x: e.xy[0],
      y: e.xy[1] - 48,
      start: now + (eCount % 3) * 60,
      duration: 1150,
      glyph: '♪',
      color: '#B7DEE0',
      pts: [
        { vx: -12, vy: -28, color: '#F5D69A', size: 2 },
        { vx: 12, vy: -30, color: '#B7DEE0', size: 2 },
      ],
    });
    eCount += 1;
  }
  return { creatures: cCount, elves: eCount };
}

export function spawnSnowBurst(xy, now = performance.now()) {
  if (!Array.isArray(xy)) return null;
  const colors = ['#FFFFFF', '#E8F0ED', '#B7DEE0', '#FFC36B'];
  const pts = Array.from({ length: 12 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 12;
    return { vx: Math.cos(a) * (18 + (i % 3) * 8), vy: Math.sin(a) * 16 - 24, color: colors[i % colors.length], size: i % 3 === 0 ? 4 : 3 };
  });
  return pushBurst({ kind: 'snow', x: xy[0], y: xy[1] - 26, start: now, duration: 950, glyph: '❄', color: '#E8F0ED', pts });
}

export function spawnConfettiBurst(xy, now = performance.now()) {
  if (!Array.isArray(xy)) return null;
  const colors = ['#C75B4B', '#FFC36B', '#68B888', '#B7DEE0', '#FFF0C2'];
  const pts = Array.from({ length: 18 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 18;
    return { vx: Math.cos(a) * (24 + (i % 4) * 10), vy: Math.sin(a) * 24 - 36, color: colors[i % colors.length], size: i % 2 === 0 ? 4 : 3 };
  });
  return pushBurst({ kind: 'confetti', x: xy[0], y: xy[1] - 32, start: now, duration: 1250, glyph: '★', color: '#FFE59E', pts });
}

export function spawnTapFirework(xy, house = 'default', now = performance.now()) {
  if (!Array.isArray(xy)) return null;
  const palette = HOUSE_COLORS[house] || HOUSE_COLORS.default;
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 16;
    const speed = i % 2 === 0 ? 52 : 34;
    return { vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 12, color: palette[i % palette.length], size: i % 2 === 0 ? 4 : 3 };
  });
  return pushBurst({ kind: 'firework', x: xy[0], y: xy[1] - 64, start: now, duration: 1350, pts, color: palette[0] });
}

export function drawToyEffects(ctx, now = performance.now()) {
  if (!bursts.length || !ctx) return;
  ctx.save();
  for (let i = bursts.length - 1; i >= 0; i -= 1) {
    const b = bursts[i];
    if (now < b.start) continue;
    const k = (now - b.start) / b.duration;
    if (k >= 1) { bursts.splice(i, 1); continue; }
    const alpha = Math.max(0, 1 - k * k);
    ctx.globalAlpha = alpha;
    if (b.kind === 'firework') {
      if (k < 0.22) {
        const rk = k / 0.22;
        const rx = Math.round(b.x);
        const ry = Math.round(b.y + 56 * (1 - rk));
        ctx.fillStyle = '#FFF0C2';
        ctx.fillRect(rx - 1, ry - 4, 3, 7);
        continue;
      }
      const ek = (k - 0.22) / 0.78;
      for (const p of b.pts) {
        const px = Math.round(b.x + p.vx * ek);
        const py = Math.round(b.y + p.vy * ek + 26 * ek * ek);
        ctx.fillStyle = p.color;
        ctx.fillRect(px, py, p.size, p.size);
      }
      continue;
    }
    for (const p of b.pts || []) {
      const gravity = b.kind === 'bubble' ? -8 : b.kind === 'confetti' ? 38 : 18;
      const px = Math.round(b.x + p.vx * k);
      const py = Math.round(b.y + p.vy * k + gravity * k * k);
      ctx.fillStyle = p.color;
      ctx.fillRect(px, py, p.size, p.size);
      if (b.kind === 'bubble') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px, py, 1, 1);
      }
    }
    if (b.glyph) {
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#231F2E';
      ctx.fillText(b.glyph, Math.round(b.x) + 1, Math.round(b.y - 10 - k * 24) + 1);
      ctx.fillStyle = b.color || '#FFE59E';
      ctx.fillText(b.glyph, Math.round(b.x), Math.round(b.y - 10 - k * 24));
    }
  }
  ctx.restore();
}

export function activeToyBurstCount() { return bursts.length; }
export function clearToyBursts() { bursts.length = 0; }
