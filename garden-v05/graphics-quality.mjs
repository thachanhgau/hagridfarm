// Mức đồ họa (tải nhẹ Đợt 5, 07/12/2026): Nhẹ / Vừa / Đẹp. «Tự động» picks one from the device on entry, then steps down
// once the first frames show the device cannot keep the 10-frame loop. A choice in Cài đặt overrides it.
// low: density 1 (no HD), no glows, fireflies, falling weather or winter fog, 5 frames a second.
// medium: density up to 1.25, HD images up to 8 MB. high: as before Đợt 5 (density 2 desktop, 1.25 phone; HD 48/24 MB).
export const QUALITY_LEVELS = Object.freeze(['low', 'medium', 'high']);
export const QUALITY = Object.freeze({
  low: Object.freeze({label: 'Nhẹ', maxDensity: 1, hdMB: 0, effects: false, frameMs: 200}),
  medium: Object.freeze({label: 'Vừa', maxDensity: 1.25, hdMB: 8, effects: true, frameMs: 100}),
  high: Object.freeze({label: 'Đẹp', maxDensity: 2, hdMB: null, effects: true, frameMs: 100}),
});
export const normalizeGraphics = (value) => (value === 'auto' || QUALITY[value] ? value : 'auto');

// navigator.deviceMemory is Android/Chrome only (GB, rounded down, capped at 8); Safari leaves it undefined.
export function pickQuality({memory, cores, mobile = false} = {}) {
  if ((memory > 0 && memory <= 2) || (cores > 0 && cores <= 2)) return 'low';
  if (mobile || (memory > 0 && memory <= 4) || (cores > 0 && cores <= 4)) return 'medium';
  return 'high';
}
export const lowerQuality = (level) => QUALITY_LEVELS[Math.max(0, QUALITY_LEVELS.indexOf(level) - 1)];

// Frame times (ms) from the first ~3 s of drawing: a median over 40 ms leaves too little of the 100 ms frame for touch
// and the UI. Needs 10 samples so one slow ground build is not read as a slow device.
export function tooSlow(samples, limitMs = 40) {
  if (samples.length < 10) return false;
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[sorted.length >> 1] > limitMs;
}
