# Hagrid — danh sách hình lệch lưới (2026-12-24)

Tạo bởi `node garden-v05/audit-grid-fit.mjs` theo [guideline khớp ô](grid-fit-guideline.md). Số đo là pixel thế giới ở zoom 1, đo từ phần có màu (alpha > 0) của file đang chạy trong game. Không sửa tay file này.

Đã đo 373 món (687 hình, tính cả hai hướng xoay). Lệch: **76 món** — nặng 19, vừa 27, nhẹ 30. Đạt: 297.

Cột «Tạo lại»: canvas rộng × cao, pivot (x, y) = điểm chân, khung mực tối đa rộng × cao. Vẽ lại hoặc xuất lại từ master ở kích thước đó; không thu nhỏ ảnh đã xuất. «Hoặc nền» là nền nhỏ nhất vừa hình hiện tại, chỉ dùng khi chủ dự án muốn giữ nguyên hình (đổi catalog + server, không áp cho save cũ).

## Đồ trang trí cửa hàng (mua) — 47 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Lâu đài tuyết phép thuật `nx_snow_hogwarts_castle` | 3×4 · 224×112 | 213×276 · 224×304 · (112,288) | cao hơn trần 52 px (hướng trái) | hạ chiều cao | 224×256 · (112,240) · ≤ 173×224 | — |
| nặng | Hang tơ Aragog `sp_aragog_hollow` | 2×2 · 128×64 | 120×89 · 128×144 · (73,108) | tràn trái 5 px; chân-lấn-ô-trước 4 (hướng trái) | căn lại tâm | 128×112 · (64,96) · giữ 120×89 | — |
| nặng | Xe trượt ông già Noel `nw_santa_sled` | 2×2 · 128×64 | 120×137 · 128×256 · (90,251) | tràn trái 22 px (hướng phải) | căn lại tâm | 128×160 · (64,144) · giữ 120×137 | — |
| nặng | Thông Noel quấn dây xoắn `nw_fir_spiral` | 3×3 · 192×96 | 180×255 · 192×288 · (93,275) | cao hơn trần 31 px (hướng trái) | hạ chiều cao | 192×256 · (96,240) · ≤ 158×224 | — |
| nặng | Thông nghiêng treo chuông `nw_fir_bells` | 3×3 · 192×96 | 180×216 · 192×256 · (73,247) | tràn phải 17 px (hướng trái) | căn lại tâm | 192×240 · (96,224) · giữ 180×216 | — |
| nặng | Thông ôm tổ cú `nw_fir_nest` | 3×3 · 192×96 | 180×199 · 192×256 · (118,225) | tràn trái 16 px (hướng trái) | căn lại tâm | 192×224 · (96,208) · giữ 180×199 | — |
| nặng | Thông tán tầng gắn sao `nw_fir_stars` | 3×3 · 192×96 | 180×277 · 192×304 · (91,289) | cao hơn trần 53 px (hướng trái) | hạ chiều cao | 192×256 · (96,240) · ≤ 146×224 | — |
| nặng | Nhím tuyết cõng táo `nw_snow_hedgehog` | 2×2 · 128×64 | 120×129 · 128×256 · (42,236) | tràn phải 18 px (hướng phải) | căn lại tâm | 128×160 · (64,144) · giữ 120×129 | — |
| nặng | Gấu tuyết ôm cá `nw_snow_bear` | 2×2 · 128×64 | 120×136 · 128×256 · (70,217) | chân-lấn-ô-trước 7; 36% chân đế nằm ngoài nền (hướng phải) | vẽ lại chân đế | 128×160 · (64,144) · ≤ 120×136 | — |
| nặng | Thông bánh macaroon `nw_candy_tree` | 2×2 · 128×64 | 120×143 · 128×256 · (61,217) | chân-lấn-ô-trước 7 (hướng trái) | nới canvas | 128×176 · (64,160) · giữ 120×143 | — |
| nặng | Vòm gậy kẹo đón khách `nw_candy_arch` | 3×1 · 128×64 | 120×126 · 128×256 · (58,240) | 51% chân đế nằm ngoài nền (hướng phải) | vẽ lại chân đế | 128×160 · (64,144) · ≤ 120×126 | — |
| nặng | Ghế gỗ uốn của Noel `nw_santa_bench` | 2×2 · 128×64 | 119×110 · 128×256 · (69,220) | chân-lấn-ô-trước 4; 34% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 128×144 · (64,128) · ≤ 119×110 | — |
| nặng | Tuần lộc quấn khăn của Noel `nw_santa_reindeer` | 2×2 · 128×64 | 118×128 · 128×256 · (43,231) | tràn phải 16 px (hướng phải) | căn lại tâm | 128×160 · (64,144) · giữ 118×128 | — |
| nặng | Đàn hạc băng cánh lá `nw_harp_frost` | 2×2 · 128×64 | 118×152 · 128×256 · (82,240) | tràn trái 13 px (hướng trái) | căn lại tâm | 128×176 · (64,160) · giữ 118×152 | — |
| nặng | Vòm nhựa ruồi nơ lớn `nw_holly_arch` | 1×3 · 128×64 | 110×103 · 128×256 · (55,236) | 54% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 128×128 · (64,112) · ≤ 110×103 | — |
| nặng | Cái Xoay Thời Gian `sp_time_turner` | 1×1 · 64×32 | 52×92 · 64×112 · (45,78) | tràn trái 7 px; 69% chân đế nằm ngoài nền (hướng trái) | căn lại tâm | 64×112 · (32,96) · giữ 52×92 | — |
| vừa | Tượng mèo đen bằng gỗ `hw_wooden_black_cat` | 1×1 · 64×32 | 66×98 · 72×104 · (32,89) | tràn phải 5 px (hướng trái) | căn lại tâm | 68×128 · (34,112) · giữ 66×98 | — |
| vừa | Giếng có ma ló đầu `hw_ghost_well` | 2×2 · 128×64 | 132×183 · 176×192 · (96,179) | tràn trái 10 px (hướng trái) | căn lại tâm | 134×208 · (67,192) · giữ 132×183 | — |
| vừa | Tháp canh Lòng Dũng Cảm `nh_gryffindor_courage_watchtower` | 3×3 · 192×96 | 180×239 · 192×272 · (96,246) | cao hơn trần 15 px (hướng phải) | hạ chiều cao | 192×256 · (96,240) · ≤ 169×224 | — |
| vừa | Hươu băng bên cây thông `nw_hogwarts_stag` | 2×2 · 128×64 | 120×138 · 128×256 · (73,226) | tràn trái 5 px (hướng trái) | căn lại tâm | 128×160 · (64,144) · giữ 120×138 | — |
| vừa | Thỏ tuyết ôm củ cà rốt `nw_snow_hare` | 2×2 · 128×64 | 120×215 · 128×256 · (51,225) | tràn phải 9 px (hướng trái) | căn lại tâm | 128×240 · (64,224) · giữ 120×215 | — |
| vừa | Tuần lộc bánh gừng `nw_gingerbread_reindeer` | 2×2 · 128×64 | 120×157 · 128×256 · (78,222) | tràn trái 10 px; 32% chân đế nằm ngoài nền (hướng trái) | căn lại tâm | 128×192 · (64,176) · giữ 120×157 | — |
| vừa | Võng vớ gia tinh `nw_elf_hammock` | 2×2 · 128×64 | 120×115 · 128×256 · (77,232) | tràn trái 9 px (hướng phải) | căn lại tâm | 128×144 · (64,128) · giữ 120×115 | — |
| vừa | Cổng nấm hai người lùn `nw_gnome_gateway` | 1×3 · 128×64 | 120×116 · 128×256 · (56,236) | 34% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 128×144 · (64,128) · ≤ 120×116 | — |
| vừa | Bánh khúc cây nấm đường `nw_yule_log` | 2×2 · 128×64 | 119×89 · 128×256 · (55,236) | tràn phải 5 px (hướng trái) | căn lại tâm | 128×112 · (64,96) · giữ 119×89 | — |
| vừa | Cáo tuyết cuộn đuôi `nw_snow_fox` | 2×2 · 128×64 | 118×146 · 128×256 · (74,233) | tràn trái 5 px (hướng trái) | căn lại tâm | 128×176 · (64,160) · giữ 118×146 | — |
| vừa | Đài nước băng cánh hoa `nw_frozen_fountain` | 2×2 · 128×64 | 118×166 · 128×256 · (76,234) | tràn trái 7 px (hướng phải) | căn lại tâm | 128×192 · (64,176) · giữ 118×166 | — |
| vừa | Cụm nấm hình đầu lâu `hw_skull_mushrooms` | 1×1 · 64×32 | 56×63 · 64×96 · (23,68) | tràn phải 5 px (hướng trái) | căn lại tâm | 64×96 · (32,80) · giữ 56×63 | — |
| vừa | Ông già Noel đánh chuông `nw_santa_bell` | 1×1 · 64×32 | 56×61 · 64×160 · (23,138) | tràn phải 5 px (hướng trái) | căn lại tâm | 64×96 · (32,80) · giữ 56×61 | — |
| vừa | Tháp Hogwarts mái nhọn phủ tuyết `nw_hogwarts_turret` | 2×2 · 128×64 | 112×235 · 128×272 · (72,250) | cao hơn trần 11 px (hướng trái) | hạ chiều cao | 128×256 · (64,240) · ≤ 107×224 | — |
| vừa | Cú đưa thư quàng khăn `nw_hogwarts_owl` | 1×1 · 64×32 | 56×73 · 64×160 · (23,137) | tràn phải 5 px (hướng trái) | căn lại tâm | 64×96 · (32,80) · giữ 56×73 | — |
| vừa | Vòng tầm gửi nơ rủ `nw_mistletoe_bow` | 1×1 · 64×32 | 56×66 · 64×160 · (42,130) | tràn trái 6 px (hướng trái) | căn lại tâm | 64×96 · (32,80) · giữ 56×66 | — |
| vừa | Đèn sao năm cánh trên cành `nw_star_lantern` | 1×1 · 64×32 | 56×76 · 64×160 · (41,136) | tràn trái 5 px (hướng trái) | căn lại tâm | 64×96 · (32,80) · giữ 56×76 | — |
| vừa | Người lùn rung chuông đồng `nw_gnome_bell` | 1×1 · 64×32 | 55×72 · 64×160 · (21,139) | tràn phải 6 px (hướng trái) | căn lại tâm | 64×96 · (32,80) · giữ 55×72 | — |
| vừa | Đèn lồng dơi `hw_bat_lantern` | 1×1 · 64×32 | 52×85 · 64×112 · (44,88) | tràn trái 6 px (hướng trái) | căn lại tâm | 64×112 · (32,96) · giữ 52×85 | — |
| vừa | Chiếc Cốc Lửa `sp_goblet_fire` | 1×1 · 64×32 | 51×139 · 64×160 · (32,136) | cao hơn trần 11 px (hướng trái) | hạ chiều cao | 64×160 · (32,144) · ≤ 47×128 | — |
| vừa | Bàn Tay Vẻ Vang `sp_hand_glory` | 1×1 · 64×32 | 44×140 · 64×160 · (33,137) | cao hơn trần 12 px (hướng trái) | hạ chiều cao | 64×160 · (32,144) · ≤ 40×128 | — |
| vừa | Cổng tầm gửi Giáng sinh `nx_mistletoe_gate` | 3×1 · 128×64 | 88×96 · 128×256 · (47,242) | 49% chân đế nằm ngoài nền (hướng phải) | vẽ lại chân đế | 128×128 · (64,112) · ≤ 88×96 | — |
| vừa | Hàng rào chổi lá nhựa ruồi `nx_holly_broom_fence` | 1×3 · 128×64 | 88×97 · 128×256 · (80,237) | 35% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 128×128 · (64,112) · ≤ 88×97 | — |
| vừa | Vòm sao lam đồng `nh_ravenclaw_constellation_arch` | 3×1 · 128×64 | 88×106 · 128×256 · (49,239) | 34% chân đế nằm ngoài nền (hướng phải) | vẽ lại chân đế | 128×128 · (64,112) · ≤ 88×106 | — |
| nhẹ | Chậu mai trước chòi `ev_week_tet` | 1×1 · 64×32 | 62×84 · 64×96 · (29,82) | mực chạm mép canvas (hướng trái) | nới canvas | 64×112 · (32,96) · giữ 62×84 | — |
| nhẹ | Biển gỗ Halloween `hw_halloween_sign` | 1×1 · 64×32 | 35×84 · 64×112 · (28,94) | chỉ phủ 55% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 64×128 · (32,112) · ≥ 39×94 | — |
| nhẹ | Giàn đèn nhện `hw_spider_light_garland` | 1×2 · 96×48 | 50×60 · 96×80 · (48,70) | chỉ phủ 52% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 96×96 · (48,80) · ≥ 58×70 | — |
| nhẹ | Cổng Halloween bằng rễ cây `hw_root_halloween_gate` | 3×1 · 128×64 | 59×83 · 128×144 · (65,133) | chỉ phủ 46% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 128×128 · (64,112) · ≥ 77×108 | — |
| nhẹ | Tượng Buckbeak nhỏ `ev_works_buckbeak` | 1×1 · 64×32 | 29×65 · 64×96 · (32,81) | chỉ phủ 45% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 64×112 · (32,96) · ≥ 39×87 | — |
| nhẹ | Đèn lồng bác Hagrid `ev_works_lantern` | 1×1 · 64×32 | 27×69 · 64×96 · (30,80) | chỉ phủ 42% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 64×128 · (32,112) · ≥ 39×100 | — |
| nhẹ | Nến lơ lửng `decor_floating_candles` | 1×1 · 64×32 | 25×84 · 80×104 · (41,85) | chỉ phủ 39% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 64×160 · (32,144) · ≥ 39×128 | — |

## Đồ trang trí mặc định (mở theo cấp) — 7 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| vừa | Cầu đậu cánh lớn `decoration-67` | 2×1 · 96×48 | 62×73 · 96×112 · (59,96) | 34% chân đế nằm ngoài nền (hướng trái) | vẽ lại chân đế | 96×96 · (48,80) · ≤ 62×73 | — |
| nhẹ | Cổng ba vòm `decoration-91` | 1×2 · 96×48 | 52×64 · 96×112 · (49,101) | chỉ phủ 54% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 96×96 · (48,80) · ≥ 58×71 | — |
| nhẹ | Giàn cành cho Que Xạo `decoration-19` | 2×1 · 96×48 | 51×77 · 96×112 · (47,104) | chỉ phủ 53% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 96×112 · (48,96) · ≥ 58×88 | — |
| nhẹ | Mẫu chòi nghỉ bờm bạc `decoration-83` | 1×2 · 96×48 | 51×78 · 96×112 · (49,107) | chỉ phủ 53% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 96×112 · (48,96) · ≥ 58×89 | — |
| nhẹ | Tủ trưng bày đồ Đào mỏ nhặt `decoration-27` | 2×1 · 96×48 | 48×80 · 96×112 · (48,103) | chỉ phủ 50% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 96×128 · (48,112) · ≥ 58×97 | — |
| nhẹ | Giàn dây leo cạnh ao `decoration-47` | 2×1 · 96×48 | 48×69 · 96×112 · (48,105) | chỉ phủ 50% bề ngang nền (hướng trái) | vẽ to hơn (tuỳ chọn) | 96×112 · (48,96) · ≥ 58×83 | — |
| nhẹ | Vòm cây cho Kỳ lân `decoration-81` | 1×2 · 96×48 | 24×78 · 96×112 · (49,113) | chỉ phủ 25% bề ngang nền (hướng phải) | vẽ to hơn (tuỳ chọn) | 96×224 · (48,208) · ≥ 58×189 | — |

## Công trình và cảnh cố định — 3 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Lều Hagrid `hut` | 3×3 · 192×96 | 248×200 · 256×224 · (128,216) | tâm-đế-lệch 73; tràn trái 28, phải 28 px | vẽ nhỏ lại | 192×208 · (96,160) · ≤ 184×148 | — |
| vừa | Bác Hagrid `gardener_friend` | 1×1 · 64×32 | 75×91 · 112×140 · (57,117) | tràn trái 11 px | vẽ nhỏ lại | 64×96 · (32,80) · ≤ 56×68 | 2×1 |
| nhẹ | Ao trang trí `pond` | 2×3 · 160×80 | 152×96 · 160×100 · (80,99) | tâm-đế-lệch 5 | nới canvas | 160×128 · (80,112) · giữ 152×96 | — |

## Tượng kỷ vật — 14 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nhẹ | Tượng Ma da `keepsake_kappa` | 1×1 · 64×32 | 34×44 · 56×56 · (28,44) | chỉ phủ 53% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×50 | — |
| nhẹ | Tượng Chó đuôi nĩa `keepsake_crup` | 1×1 · 64×32 | 33×44 · 56×56 · (29,43) | chỉ phủ 52% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×52 | — |
| nhẹ | Tượng Chim lông rực `keepsake_fwooper` | 1×1 · 64×32 | 33×44 · 56×56 · (31,44) | chỉ phủ 52% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×52 | — |
| nhẹ | Tượng Thủy quái `keepsake_grindylow` | 1×1 · 64×32 | 32×44 · 56×56 · (28,44) | chỉ phủ 50% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×54 | — |
| nhẹ | Tượng Chim ẩn hiện `keepsake_diricawl` | 1×1 · 64×32 | 30×44 · 56×56 · (28,45) | chỉ phủ 47% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Rồng `keepsake_dragon` | 1×1 · 64×32 | 30×44 · 56×56 · (28,44) | chỉ phủ 47% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Ngựa lùn `keepsake_porlock` | 1×1 · 64×32 | 30×44 · 56×56 · (28,44) | chỉ phủ 47% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Chó ba đầu `keepsake_three-headed-dog` | 1×1 · 64×32 | 30×44 · 56×56 · (28,45) | chỉ phủ 47% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Mèo đốm `keepsake_kneazle` | 1×1 · 64×32 | 28×44 · 56×56 · (28,45) | chỉ phủ 44% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×61 | — |
| nhẹ | Tượng Kỳ lân `keepsake_unicorn` | 1×1 · 64×32 | 28×44 · 56×56 · (28,45) | chỉ phủ 44% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×61 | — |
| nhẹ | Tượng Que Xạo `keepsake_bowtruckle` | 1×1 · 64×32 | 27×44 · 56×56 · (29,46) | chỉ phủ 42% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×64 | — |
| nhẹ | Tượng Bằng-Mã `keepsake_hippogriff` | 1×1 · 64×32 | 27×44 · 56×56 · (28,45) | chỉ phủ 42% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×64 | — |
| nhẹ | Tượng Bê trăng `keepsake_mooncalf` | 1×1 · 64×32 | 25×44 · 56×56 · (28,45) | chỉ phủ 39% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×69 | — |
| nhẹ | Tượng Vong mã `keepsake_thestral` | 1×1 · 64×32 | 24×44 · 56×56 · (28,46) | chỉ phủ 38% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×72 | — |

## Cổng lễ hội — 2 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Cổng bí ngô Halloween `hero-halloween` | 2×2 · 128×64 | 156×148 · 160×160 · (72,130) | tràn trái 6, phải 22 px | vẽ nhỏ lại | 128×160 · (64,128) · ≤ 120×114 | 3×2 |
| vừa | Cổng lễ hội Giáng sinh `hero-yule` | 2×2 · 128×64 | 120×178 · 128×183 · (55,154) | tràn phải 5 px | căn lại tâm | 128×224 · (64,192) · giữ 120×178 | — |

## Cây trồng (giai đoạn chín) — 3 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Tảo bạc `silverkelp` | 1×1 · 64×32 | 53×53 · 64×96 · (32,80) | chân-lơ-lửng 13 | nới canvas | 64×80 · (32,64) · giữ 53×53 | — |
| nhẹ | Bông-đòng-đưa `flitterbloom` | 1×1 · 64×32 | 34×31 · 64×96 · (32,80) | chỉ phủ 53% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×64 · (32,48) · ≥ 39×36 | — |
| nhẹ | Củ u `bubotuber` | 1×1 · 64×32 | 29×33 · 64×96 · (32,80) | chỉ phủ 45% bề ngang nền | vẽ to hơn (tuỳ chọn) | 64×64 · (32,48) · ≥ 39×44 | — |
