# Hagrid — danh sách hình lệch lưới (2026-12-24)

Tạo bởi `node garden-v05/audit-grid-fit.mjs` theo [guideline khớp ô](grid-fit-guideline.md). Số đo là pixel thế giới ở zoom 1, đo từ phần có màu (alpha > 0) của file đang chạy trong game. Không sửa tay file này.

Đã đo 374 món (689 hình, tính cả hai hướng xoay). Lệch: **57 món** — nặng 6, vừa 12, nhẹ 39. Đạt: 317.

Cột «Tạo lại»: canvas rộng × cao, pivot (x, y) = điểm chân, khung mực tối đa rộng × cao. Vẽ lại hoặc xuất lại từ master ở kích thước đó; không thu nhỏ ảnh đã xuất. «Hoặc nền» là nền nhỏ nhất vừa hình hiện tại, chỉ dùng khi chủ dự án muốn giữ nguyên hình (đổi catalog + server, không áp cho save cũ).

## Đồ trang trí cửa hàng (mua) — 30 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Lâu đài tuyết phép thuật `nx_snow_hogwarts_castle` | 3×4 · 224×112 | 213×276 · 224×304 · (112,288) | cao hơn trần 52 px (hướng trái) | hạ chiều cao | 224×256 · (112,240) · ≤ 173×224 | — |
| nặng | Thông Noel quấn dây xoắn `nw_fir_spiral` | 3×3 · 192×96 | 180×255 · 192×288 · (96,272) | cao hơn trần 31 px (hướng trái) | hạ chiều cao | 192×256 · (96,240) · ≤ 158×224 | — |
| nặng | Thông tán tầng gắn sao `nw_fir_stars` | 3×3 · 192×96 | 180×277 · 192×304 · (96,288) | cao hơn trần 53 px (hướng trái) | hạ chiều cao | 192×256 · (96,240) · ≤ 146×224 | — |
| vừa | Tháp canh Lòng Dũng Cảm `nh_gryffindor_courage_watchtower` | 3×3 · 192×96 | 180×239 · 192×272 · (96,256) | cao hơn trần 15 px (hướng phải) | hạ chiều cao | 192×256 · (96,240) · ≤ 169×224 | — |
| vừa | Vòm gậy kẹo đón khách `nw_candy_arch` | 1×3 · 128×64 | 120×126 · 128×256 · (64,240) | 39% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 128×160 · (64,144) · ≤ 120×126 | — |
| vừa | Cổng nấm hai người lùn `nw_gnome_gateway` | 1×3 · 128×64 | 120×116 · 128×256 · (64,240) | 32% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 128×144 · (64,128) · ≤ 120×116 | — |
| vừa | Vòm cành thông Hogwarts `nw_hogwarts_gate` | 1×3 · 128×64 | 117×130 · 128×256 · (64,240) | 47% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 128×160 · (64,144) · ≤ 117×130 | — |
| vừa | Cánh cửa Phòng Chứa Bí Mật `sp_chamber_serpent_door` | 1×3 · 128×64 | 114×108 · 128×128 · (64,112) | 33% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 128×128 · (64,112) · ≤ 114×108 | — |
| vừa | Sách Quái Vật về Quái Vật `sp_monster_book` | 1×1 · 64×32 | 56×59 · 64×80 · (32,64) | 31% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 64×80 · (32,64) · ≤ 56×59 | — |
| vừa | Tháp Hogwarts mái nhọn phủ tuyết `nw_hogwarts_turret` | 2×2 · 128×64 | 112×235 · 128×272 · (64,256) | cao hơn trần 11 px (hướng trái) | hạ chiều cao | 128×256 · (64,240) · ≤ 107×224 | — |
| vừa | Vòm nhựa ruồi nơ lớn `nw_holly_arch` | 1×3 · 128×64 | 110×103 · 128×256 · (64,240) | 46% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 128×128 · (64,112) · ≤ 110×103 | — |
| vừa | Cái Xoay Thời Gian `sp_time_turner` | 1×1 · 64×32 | 52×92 · 64×112 · (32,96) | 37% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 64×112 · (32,96) · ≤ 52×92 | — |
| vừa | Chiếc Cốc Lửa `sp_goblet_fire` | 1×1 · 64×32 | 51×139 · 64×160 · (32,144) | cao hơn trần 11 px (hướng trái) | hạ chiều cao | 64×160 · (32,144) · ≤ 47×128 | — |
| vừa | Bàn Tay Vẻ Vang `sp_hand_glory` | 1×1 · 64×32 | 44×140 · 64×160 · (32,144) | cao hơn trần 12 px (hướng trái) | hạ chiều cao | 64×160 · (32,144) · ≤ 40×128 | — |
| nhẹ | Chậu mai trước chòi `ev_week_tet` | 1×1 · 64×32 | 62×84 · 64×96 · (32,80) | pivot-không-ở-chân 6; mực chạm mép canvas (hướng trái) | nới canvas | 64×112 · (32,96) · giữ 62×84 | — |
| nhẹ | Ụ đất của Đào mỏ `ev_week_niffler` | 1×1 · 64×32 | 54×54 · 64×96 · (32,80) | pivot-không-ở-chân 14 (hướng trái) | nới canvas | 64×80 · (32,64) · giữ 54×54 | — |
| nhẹ | Hộp ngủ đông của Quái Tôm `ev_week_skrewt` | 1×1 · 64×32 | 51×51 · 64×96 · (32,80) | pivot-không-ở-chân 12 (hướng trái) | nới canvas | 64×80 · (32,64) · giữ 51×51 | — |
| nhẹ | Gốc cây Que Xạo `ev_week_bowtruckle` | 1×1 · 64×32 | 48×72 · 64×96 · (32,80) | pivot-không-ở-chân 5 (hướng trái) | nới canvas | 64×96 · (32,80) · giữ 48×72 | — |
| nhẹ | Bàn hồ sơ của Buckbeak `ev_week_buckbeak` | 1×1 · 64×32 | 47×80 · 64×96 · (32,80) | pivot-không-ở-chân 11 (hướng trái) | nới canvas | 64×112 · (32,96) · giữ 47×80 | — |
| nhẹ | Thùng nhu trùng `ev_week_flobber` | 1×1 · 64×32 | 46×57 · 64×96 · (32,80) | pivot-không-ở-chân 12 (hướng trái) | nới canvas | 64×80 · (32,64) · giữ 46×57 | — |
| nhẹ | Bàn trà của gia tinh `ev_week_kitchen` | 1×1 · 64×32 | 45×63 · 64×96 · (32,80) | pivot-không-ở-chân 10 (hướng trái) | nới canvas | 64×96 · (32,80) · giữ 45×63 | — |
| nhẹ | Mô hình chòi bác Hagrid `ev_works_hut` | 1×1 · 64×32 | 44×59 · 64×96 · (32,80) | pivot-không-ở-chân 4 (hướng trái) | nới canvas | 64×80 · (32,64) · giữ 44×59 | — |
| nhẹ | Giá mũ bịt tai `ev_week_sprout` | 1×1 · 64×32 | 43×77 · 64×96 · (32,80) | pivot-không-ở-chân 9 (hướng trái) | nới canvas | 64×112 · (32,96) · giữ 43×77 | — |
| nhẹ | Biển gỗ Halloween `hw_halloween_sign` | 1×1 · 64×32 | 35×84 · 64×112 · (32,96) | chỉ phủ 55% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 64×128 · (32,112) · ≥ 39×94 | — |
| nhẹ | Đèn lồng dơi `hw_bat_lantern` | 1×1 · 64×32 | 34×86 · 64×112 · (32,96) | chỉ phủ 53% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 64×128 · (32,112) · ≥ 39×99 | — |
| nhẹ | Giàn đèn nhện `hw_spider_light_garland` | 1×2 · 96×48 | 50×60 · 96×80 · (48,64) | chỉ phủ 52% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 96×96 · (48,80) · ≥ 58×70 | — |
| nhẹ | Cổng Halloween bằng rễ cây `hw_root_halloween_gate` | 3×1 · 128×64 | 59×83 · 128×144 · (64,128) | chỉ phủ 46% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 128×128 · (64,112) · ≥ 77×108 | — |
| nhẹ | Tượng Buckbeak nhỏ `ev_works_buckbeak` | 1×1 · 64×32 | 29×65 · 64×96 · (32,80) | chỉ phủ 45% bề ngang nền; pivot-không-ở-chân 5 (hướng trái) | vẽ to hơn (tuỳ chọn) | 64×112 · (32,96) · ≥ 39×87 | — |
| nhẹ | Đèn lồng bác Hagrid `ev_works_lantern` | 1×1 · 64×32 | 27×69 · 64×96 · (32,80) | chỉ phủ 42% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 64×128 · (32,112) · ≥ 39×100 | — |
| nhẹ | Nến lơ lửng `decor_floating_candles` | 1×1 · 64×32 | 25×84 · 80×104 · (40,88) | chỉ phủ 39% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 64×160 · (32,144) · ≥ 39×128 | — |

## Đồ trang trí mặc định (mở theo cấp) — 7 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nhẹ | Cổng ba vòm `decoration-91` | 1×2 · 96×48 | 52×64 · 96×112 · (48,96) | chỉ phủ 54% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 96×96 · (48,80) · ≥ 58×71 | — |
| nhẹ | Giàn cành cho Que Xạo `decoration-19` | 2×1 · 96×48 | 51×77 · 96×112 · (48,96) | chỉ phủ 53% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 96×112 · (48,96) · ≥ 58×88 | — |
| nhẹ | Mẫu chòi nghỉ bờm bạc `decoration-83` | 1×2 · 96×48 | 51×78 · 96×112 · (48,96) | chỉ phủ 53% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 96×112 · (48,96) · ≥ 58×89 | — |
| nhẹ | Cầu đậu cánh lớn `decoration-67` | 1×2 · 96×48 | 50×80 · 96×112 · (48,96) | chỉ phủ 52% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 96×128 · (48,112) · ≥ 58×93 | — |
| nhẹ | Tủ trưng bày đồ Đào mỏ nhặt `decoration-27` | 2×1 · 96×48 | 48×80 · 96×112 · (48,96) | chỉ phủ 50% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 96×128 · (48,112) · ≥ 58×97 | — |
| nhẹ | Giàn dây leo cạnh ao `decoration-47` | 2×1 · 96×48 | 48×69 · 96×112 · (48,96) | chỉ phủ 50% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 96×112 · (48,96) · ≥ 58×83 | — |
| nhẹ | Vòm cây cho Kỳ lân `decoration-81` | 1×2 · 96×48 | 24×78 · 96×112 · (48,96) | chỉ phủ 25% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 96×224 · (48,208) · ≥ 58×189 | — |

## Công trình và cảnh cố định — 2 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Lều Hagrid `hut` | 3×3 · 192×96 | 248×200 · 256×224 · (128,216) | tràn trái 28, phải 28 px | vẽ nhỏ lại | 192×208 · (96,160) · ≤ 184×148 | — |
| vừa | Bác Hagrid `gardener_friend` | 1×1 · 64×32 | 75×91 · 112×140 · (56,130) | tràn trái 10, phải 1 px | vẽ nhỏ lại | 64×96 · (32,80) · ≤ 56×68 | 2×1 |

## Tượng kỷ vật — 14 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nhẹ | Tượng Ma da `keepsake_kappa` | 1×1 · 64×32 | 34×44 · 56×56 · (28,50) | chỉ phủ 53% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×50 | — |
| nhẹ | Tượng Chó đuôi nĩa `keepsake_crup` | 1×1 · 64×32 | 33×44 · 56×56 · (28,50) | chỉ phủ 52% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×52 | — |
| nhẹ | Tượng Chim lông rực `keepsake_fwooper` | 1×1 · 64×32 | 33×44 · 56×56 · (28,50) | chỉ phủ 52% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×52 | — |
| nhẹ | Tượng Thủy quái `keepsake_grindylow` | 1×1 · 64×32 | 32×44 · 56×56 · (28,50) | chỉ phủ 50% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×54 | — |
| nhẹ | Tượng Chim ẩn hiện `keepsake_diricawl` | 1×1 · 64×32 | 30×44 · 56×56 · (28,50) | chỉ phủ 47% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Rồng `keepsake_dragon` | 1×1 · 64×32 | 30×44 · 56×56 · (28,50) | chỉ phủ 47% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Ngựa lùn `keepsake_porlock` | 1×1 · 64×32 | 30×44 · 56×56 · (28,50) | chỉ phủ 47% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Chó ba đầu `keepsake_three-headed-dog` | 1×1 · 64×32 | 30×44 · 56×56 · (28,50) | chỉ phủ 47% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Mèo đốm `keepsake_kneazle` | 1×1 · 64×32 | 28×44 · 56×56 · (28,50) | chỉ phủ 44% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×61 | — |
| nhẹ | Tượng Kỳ lân `keepsake_unicorn` | 1×1 · 64×32 | 28×44 · 56×56 · (28,50) | chỉ phủ 44% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×61 | — |
| nhẹ | Tượng Que Xạo `keepsake_bowtruckle` | 1×1 · 64×32 | 27×44 · 56×56 · (28,50) | chỉ phủ 42% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×64 | — |
| nhẹ | Tượng Bằng-Mã `keepsake_hippogriff` | 1×1 · 64×32 | 27×44 · 56×56 · (28,50) | chỉ phủ 42% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×64 | — |
| nhẹ | Tượng Bê trăng `keepsake_mooncalf` | 1×1 · 64×32 | 25×44 · 56×56 · (28,50) | chỉ phủ 39% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×69 | — |
| nhẹ | Tượng Vong mã `keepsake_thestral` | 1×1 · 64×32 | 24×44 · 56×56 · (28,50) | chỉ phủ 38% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×72 | — |

## Cổng lễ hội — 1 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Cổng bí ngô Halloween `hero-halloween` | 2×2 · 128×64 | 156×148 · 160×160 · (80,154) | tràn trái 14, phải 14 px | vẽ nhỏ lại | 128×160 · (64,128) · ≤ 120×114 | 3×2 |

## Cây trồng (giai đoạn chín) — 3 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Tảo bạc `silverkelp` | 1×1 · 64×32 | 53×53 · 64×96 · (32,80) | chân-lơ-lửng 13 | nới canvas | 64×80 · (32,64) · giữ 53×53 | — |
| nhẹ | Bông-đòng-đưa `flitterbloom` | 1×1 · 64×32 | 34×31 · 64×96 · (32,80) | chỉ phủ 53% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×64 · (32,48) · ≥ 39×36 | — |
| nhẹ | Củ u `bubotuber` | 1×1 · 64×32 | 29×33 · 64×96 · (32,80) | chỉ phủ 45% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×64 · (32,48) · ≥ 39×44 | — |
