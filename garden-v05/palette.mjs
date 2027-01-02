// The only colours the garden may draw with (docs/art-bible.md, section 3).
// SPRITE_PALETTE is the authored sprite set shared by every asset manifest;
// SCENE_EXTENSION covers terrain, snow and magic effects the sprites never needed.
// palette.test.mjs fails if any runtime module uses a hex colour outside PALETTE.
export const SPRITE_PALETTE = Object.freeze([
  '#231F2E', '#4A3042', '#735044', '#A57554', // gỗ · da · bóng tối
  '#41465C', '#687486', '#A6B1AE', '#D6D8BF', // đá · kim loại · kem
  '#24483F', '#3F6A45', '#71934B', '#B0BD67', // cỏ · lá
  '#8B4A3F', '#C97952', '#E7AE73', '#F5D69A', // đất · ánh ấm
  '#874056', '#C75B4B', '#ED8A45', '#FFC36B', // lửa · bí ngô
  '#3E3B70', '#6961A6', '#70A8B6', '#B7DEE0', // phép · đêm · nước
]);

export const SCENE_EXTENSION = Object.freeze([
  '#142620', // rừng đêm sâu
  '#4A3C2C', // nâu đất trung tính
  '#5D6046', '#777044', // ô liu tối · ô liu
  '#B49A66', // đá lối đi · rơm
  '#E8F0ED', // tuyết · điểm sáng trắng
  '#B378FF', // phép tím sáng
  '#E07A9E', // hồng: tim, hoa
]);

// Mùa xuân 2027: trời ngày và đêm, đồi núi, hoa đào, đường gạch đỏ, vàng của rồng. Only garden-spring.mjs and garden-dragon.mjs draw with these.
export const SPRING_EXTENSION = Object.freeze([
  '#BED9EF', '#34457F', '#655663', '#84747A', '#6F8C48', '#84A552', '#96B65E', '#A9C671',
  '#4B3D4E', '#A39394', '#BDAFA8', '#4F6B3A', '#8CC4DE', '#B4DCEC', '#D8EFF5', '#F4FBFA',
  '#FDF3C8', '#5F5A58', '#857F76', '#A59D8B', '#C2B99F', '#DCD5BD', '#6E3B34', '#94503F',
  '#B4654A', '#CB7F5B', '#E0A077', '#7C9A4C', '#B7A582', '#DDD0AC', '#EBE1C4', '#F6BECB',
  '#F2EEDC', '#DC86A4', '#FFF0F2', '#FFF3B8', '#F4CF5C', '#CF9636', '#EEF3B4', '#B9D06A',
  '#5F7D33', '#F3C391', '#D98A5A', '#8F4A38', '#A9BBE6', '#FBFDF4', '#8EA4DC', '#EEF7FC',
  '#C3D0F4', '#FFFFFF', '#F2FAFD', '#68843F', '#8FBAD6', '#BCDCEC', '#6E2638', '#A93440',
  '#D94F4A', '#F08A6A', '#3A4A22', '#5F6E2C', '#8A9A3A', '#9C4C74', '#5F7D42', '#FFE08A',
  '#F3B63F', '#6F4A1C',
]);

// Làng quê ngày Tết: đất đường làng, mương nước, màu trời quanh nền. Only garden-village.mjs draws with these.
export const VILLAGE_EXTENSION = Object.freeze([
  '#7A5A41', '#93704F', '#AB875F', '#C2A077', '#D9BD92', '#5F8F93', '#8CB7B2', '#8DB45A', '#33465F',
]);

export const PALETTE = Object.freeze([...SPRITE_PALETTE, ...SCENE_EXTENSION, ...SPRING_EXTENSION, ...VILLAGE_EXTENSION]);
