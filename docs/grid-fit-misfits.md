# Hagrid — danh sách hình lệch lưới (2026-12-24)

Tạo bởi `node garden-v05/audit-grid-fit.mjs` theo [guideline khớp ô](grid-fit-guideline.md). Số đo là pixel thế giới ở zoom 1, đo từ phần có màu (alpha > 0) của file đang chạy trong game. Không sửa tay file này.

Đã đo 375 món (689 hình, tính cả hai hướng xoay). Lệch: **46 món** — nặng 6, vừa 5, nhẹ 35. Đạt: 329.

Cột «Tạo lại»: canvas rộng × cao, pivot (x, y) = điểm chân, khung mực tối đa rộng × cao. Vẽ lại hoặc xuất lại từ master ở kích thước đó; không thu nhỏ ảnh đã xuất. «Hoặc nền» là nền nhỏ nhất vừa hình hiện tại, chỉ dùng khi chủ dự án muốn giữ nguyên hình (đổi catalog + server, không áp cho save cũ).

## Đồ trang trí cửa hàng (mua) — 17 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Lâu đài tuyết phép thuật `nx_snow_hogwarts_castle` | 3×4 · 224×112 | 213×276 · 224×304 · (112,288) | cao hơn trần 52 px (hướng trái). Bệ hạ cho làm to (21/11/2026) | hạ chiều cao | 224×256 · (112,240) · ≤ 173×224 | — |
| nặng | Thông Noel quấn dây xoắn `nw_fir_spiral` | 3×3 · 192×96 | 180×255 · 192×288 · (93,275) | cao hơn trần 31 px (hướng trái). Bệ hạ cho làm to (21/11/2026) | hạ chiều cao | 192×256 · (96,240) · ≤ 158×224 | — |
| nặng | Thông tán tầng gắn sao `nw_fir_stars` | 3×3 · 192×96 | 180×277 · 192×304 · (91,289) | cao hơn trần 53 px (hướng trái). Bệ hạ cho làm to (21/11/2026) | hạ chiều cao | 192×256 · (96,240) · ≤ 146×224 | — |
| vừa | Tháp canh Lòng Dũng Cảm `nh_gryffindor_courage_watchtower` | 3×3 · 192×96 | 180×239 · 192×272 · (96,246) | cao hơn trần 15 px (hướng phải). Bệ hạ cho làm to (21/11/2026) | hạ chiều cao | 192×256 · (96,240) · ≤ 169×224 | — |
| vừa | Tháp Hogwarts mái nhọn phủ tuyết `nw_hogwarts_turret` | 2×2 · 128×64 | 112×235 · 128×272 · (72,250) | cao hơn trần 11 px (hướng trái). Bệ hạ cho làm to (21/11/2026) | hạ chiều cao | 128×256 · (64,240) · ≤ 107×224 | — |
| vừa | Chiếc Cốc Lửa `sp_goblet_fire` | 1×1 · 64×32 | 51×139 · 64×160 · (32,136) | cao hơn trần 11 px (hướng trái). Bảo vật cao, chỉ vượt trần 11 px | hạ chiều cao | 64×160 · (32,144) · ≤ 47×128 | — |
| vừa | Bàn Tay Vẻ Vang `sp_hand_glory` | 1×1 · 64×32 | 44×140 · 64×160 · (33,137) | cao hơn trần 12 px (hướng trái). Bảo vật cao, chỉ vượt trần 12 px | hạ chiều cao | 64×160 · (32,144) · ≤ 40×128 | — |
| nhẹ | Chậu mai trước chòi `ev_week_tet` | 1×1 · 64×32 | 62×84 · 64×96 · (29,82) | mực chạm mép canvas (hướng trái). Hình sát mép ảnh, không bị cắt | nới canvas | 64×112 · (32,96) · giữ 62×84 | — |
| nhẹ | Thông nghiêng treo chuông `nw_fir_bells` | 3×3 · 192×96 | 180×216 · 192×256 · (88,247) | tâm-đế-lệch 16 (hướng trái). Cây nghiêng: tán đã kín cột nên gốc không dời thêm được | nới canvas | 192×240 · (96,224) · giữ 180×216 | — |
| nhẹ | Thông ôm tổ cú `nw_fir_nest` | 3×3 · 192×96 | 180×199 · 192×256 · (104,225) | tâm-đế-lệch 14 (hướng trái). Cây nghiêng: tán đã kín cột nên gốc không dời thêm được | nới canvas | 192×224 · (96,208) · giữ 180×199 | — |
| nhẹ | Biển gỗ Halloween `hw_halloween_sign` | 1×1 · 64×32 | 35×84 · 64×112 · (28,94) | chỉ phủ 55% bề ngang nền (hướng phải). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×128 · (32,112) · ≥ 39×94 | — |
| nhẹ | Đèn lồng dơi `hw_bat_lantern` | 1×1 · 64×32 | 34×86 · 64×112 · (37,87) | chỉ phủ 53% bề ngang nền (hướng phải). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×128 · (32,112) · ≥ 39×99 | — |
| nhẹ | Giàn đèn nhện `hw_spider_light_garland` | 1×2 · 96×48 | 50×60 · 96×80 · (48,70) | chỉ phủ 52% bề ngang nền (hướng trái). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 96×96 · (48,80) · ≥ 58×70 | — |
| nhẹ | Cổng Halloween bằng rễ cây `hw_root_halloween_gate` | 3×1 · 128×64 | 59×83 · 128×144 · (65,133) | chỉ phủ 46% bề ngang nền (hướng phải). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 128×128 · (64,112) · ≥ 77×108 | — |
| nhẹ | Tượng Buckbeak nhỏ `ev_works_buckbeak` | 1×1 · 64×32 | 29×65 · 64×96 · (32,81) | chỉ phủ 45% bề ngang nền (hướng trái). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×112 · (32,96) · ≥ 39×87 | — |
| nhẹ | Đèn lồng bác Hagrid `ev_works_lantern` | 1×1 · 64×32 | 27×69 · 64×96 · (30,80) | chỉ phủ 42% bề ngang nền (hướng trái). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×128 · (32,112) · ≥ 39×100 | — |
| nhẹ | Nến lơ lửng `decor_floating_candles` | 1×1 · 64×32 | 25×84 · 80×104 · (41,85) | chỉ phủ 39% bề ngang nền (hướng trái). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×160 · (32,144) · ≥ 39×128 | — |

## Đồ trang trí mặc định (mở theo cấp) — 6 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nhẹ | Cổng ba vòm `decoration-91` | 2×1 · 96×48 | 52×64 · 96×112 · (48,101) | chỉ phủ 54% bề ngang nền (hướng trái). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 96×96 · (48,80) · ≥ 58×71 | — |
| nhẹ | Giàn cành cho Que Xạo `decoration-19` | 1×2 · 96×48 | 51×77 · 96×112 · (47,105) | chỉ phủ 53% bề ngang nền (hướng phải). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 96×112 · (48,96) · ≥ 58×88 | — |
| nhẹ | Mẫu chòi nghỉ bờm bạc `decoration-83` | 1×2 · 96×48 | 51×78 · 96×112 · (49,107) | chỉ phủ 53% bề ngang nền (hướng phải). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 96×112 · (48,96) · ≥ 58×89 | — |
| nhẹ | Cầu đậu cánh lớn `decoration-67` | 2×1 · 96×48 | 50×80 · 96×112 · (49,102) | chỉ phủ 52% bề ngang nền (hướng trái). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 96×128 · (48,112) · ≥ 58×93 | — |
| nhẹ | Tủ trưng bày đồ Đào mỏ nhặt `decoration-27` | 2×1 · 96×48 | 48×80 · 96×112 · (48,103) | chỉ phủ 50% bề ngang nền (hướng trái). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 96×128 · (48,112) · ≥ 58×97 | — |
| nhẹ | Giàn dây leo cạnh ao `decoration-47` | 2×1 · 96×48 | 48×69 · 96×112 · (48,105) | chỉ phủ 50% bề ngang nền (hướng trái). Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 96×112 · (48,96) · ≥ 58×83 | — |

## Công trình và cảnh cố định — 3 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Lều Hagrid `hut` | 3×3 · 192×96 | 248×200 · 256×224 · (128,216) | tâm-đế-lệch 73; tràn trái 28, phải 28 px. Đợt 3: bảng chân đế công trình | vẽ nhỏ lại | 192×208 · (96,160) · ≤ 184×148 | — |
| vừa | Bác Hagrid `gardener_friend` | 1×1 · 64×32 | 75×91 · 112×140 · (52,117) | tràn trái 6, phải 5 px. Nhân vật, đứng một điểm; đèn cầm tay chìa ra | vẽ nhỏ lại | 64×96 · (32,80) · ≤ 56×68 | 2×1 |
| nhẹ | Ao trang trí `pond` | 2×3 · 160×80 | 152×96 · 160×100 · (80,99) | tâm-đế-lệch 5. Đợt 3: bảng chân đế công trình | nới canvas | 160×128 · (80,112) · giữ 152×96 | — |

## Tượng kỷ vật — 16 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nhẹ | Tượng Ma da `keepsake_kappa` | 1×1 · 64×32 | 34×44 · 56×56 · (28,44) | chỉ phủ 53% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×50 | — |
| nhẹ | Tượng Chó đuôi nĩa `keepsake_crup` | 1×1 · 64×32 | 33×44 · 56×56 · (29,43) | chỉ phủ 52% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×52 | — |
| nhẹ | Tượng Chim lông rực `keepsake_fwooper` | 1×1 · 64×32 | 33×44 · 56×56 · (31,44) | chỉ phủ 52% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×52 | — |
| nhẹ | Tượng Thủy quái `keepsake_grindylow` | 1×1 · 64×32 | 32×44 · 56×56 · (28,44) | chỉ phủ 50% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×54 | — |
| nhẹ | Tượng Nàng tiên `keepsake_fairy` | 1×1 · 64×32 | 32×44 · 56×56 · (28,48) | chỉ phủ 50% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×54 | — |
| nhẹ | Tượng Chim ẩn hiện `keepsake_diricawl` | 1×1 · 64×32 | 30×44 · 56×56 · (28,45) | chỉ phủ 47% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Rồng `keepsake_dragon` | 1×1 · 64×32 | 30×44 · 56×56 · (28,44) | chỉ phủ 47% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Ngựa lùn `keepsake_porlock` | 1×1 · 64×32 | 30×44 · 56×56 · (28,44) | chỉ phủ 47% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Chó ba đầu `keepsake_three-headed-dog` | 1×1 · 64×32 | 30×44 · 56×56 · (28,45) | chỉ phủ 47% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×80 · (32,64) · ≥ 39×57 | — |
| nhẹ | Tượng Mèo đốm `keepsake_kneazle` | 1×1 · 64×32 | 28×44 · 56×56 · (28,45) | chỉ phủ 44% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×61 | — |
| nhẹ | Tượng Kỳ lân `keepsake_unicorn` | 1×1 · 64×32 | 28×44 · 56×56 · (28,45) | chỉ phủ 44% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×61 | — |
| nhẹ | Tượng Người cá `keepsake_merfolk` | 1×1 · 64×32 | 28×44 · 56×56 · (27,45) | chỉ phủ 44% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×61 | — |
| nhẹ | Tượng Que Xạo `keepsake_bowtruckle` | 1×1 · 64×32 | 27×44 · 56×56 · (29,46) | chỉ phủ 42% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×64 | — |
| nhẹ | Tượng Bằng-Mã `keepsake_hippogriff` | 1×1 · 64×32 | 27×44 · 56×56 · (28,45) | chỉ phủ 42% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×64 | — |
| nhẹ | Tượng Bê trăng `keepsake_mooncalf` | 1×1 · 64×32 | 25×44 · 56×56 · (28,45) | chỉ phủ 39% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×69 | — |
| nhẹ | Tượng Vong mã `keepsake_thestral` | 1×1 · 64×32 | 24×44 · 56×56 · (28,46) | chỉ phủ 38% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×96 · (32,80) · ≥ 39×72 | — |

## Cổng lễ hội — 1 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Cổng bí ngô Halloween `hero-halloween` | 2×2 · 128×64 | 156×148 · 160×160 · (80,130) | tâm-đế-lệch 8; tràn trái 14, phải 14 px. Đợt 3: cổng rộng hơn nền 2×2 | vẽ nhỏ lại | 128×160 · (64,128) · ≤ 120×114 | 3×2 |

## Cây trồng (giai đoạn chín) — 3 món

| Mức | Món | Nền (ô · px) | Hình hiện tại (mực · canvas · pivot) | Lỗi | Cách sửa | Tạo lại: canvas · pivot · khung mực | Hoặc nền |
|---|---|---|---|---|---|---|---|
| nặng | Tảo bạc `silverkelp` | 1×1 · 64×32 | 53×53 · 64×96 · (32,80) | chân-lơ-lửng 13. Rong mọc từ mặt nước, chân ở mực nước | nới canvas | 64×80 · (32,64) · giữ 53×53 | — |
| nhẹ | Bông-đòng-đưa `flitterbloom` | 1×1 · 64×32 | 34×31 · 64×96 · (32,80) | chỉ phủ 53% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×64 · (32,48) · ≥ 39×36 | — |
| nhẹ | Củ u `bubotuber` | 1×1 · 64×32 | 29×33 · 64×96 · (32,80) | chỉ phủ 45% bề ngang nền. Hình nhỏ hơn ô, đứng đúng giữa nền | vẽ to hơn (tuỳ chọn) | 64×64 · (32,48) · ≥ 39×44 | — |
