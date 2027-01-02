# Khu Vườn Hagrid — Art bible

> **Trạng thái:** ĐÃ DUYỆT 17/10/2026 (chủ dự án: "đồng ý và làm tiếp"), các đề xuất [CẦN QUYẾT] được chấp nhận như ghi · 17/10/2026 · Claude Code (Anthropic)
> Áp dụng cho mọi asset mới, dù do người vẽ, Codex, Claude hay công cụ tạo ảnh làm ra. Mục **[CẦN QUYẾT]** là đề xuất.
> Số liệu "hiện trạng" đo từ `motion-data.js`, `level-assets.js`, `motion-care-data.js` và mã nguồn ngày 17/10/2026.

## 1. Năm luật cứng

1. **1 pixel nguồn = 1 pixel trong game ở zoom 1.** Không scale lẻ. Zoom camera chỉ dùng hệ số nguyên khi có thể, luôn `imageSmoothingEnabled = false` và `image-rendering: pixelated`.
2. **Chỉ dùng 32 màu chuẩn** (mục 3): 24 màu sprite + 8 màu cảnh. Thời tiết, đêm và lễ hội đổi **ánh sáng** (lớp phủ, tint), không thêm màu mới vào sprite.
3. **Nguồn sáng trên–trái.** Mặt hướng trái/trên sáng hơn, bóng đổ xuống phải–dưới. (Đã đối chiếu với lều Hagrid và Bằng Mã.)
4. **Viền tối chọn lọc:** viền ngoài dùng `#231F2E` hoặc màu tối nhất trong ramp của vật; không viền đen thuần, không viền trắng.
5. **Ảnh minh hoạ không vào cảnh chơi.** Tranh khổ lớn (bìa, màn chọn lễ hội/thời tiết) đặt trong UI. Mọi thứ đứng trong vườn phải là sprite theo luật 1–4.

## 2. Lưới và phối cảnh

- Isometric 2:1, ô **64 × 32 px** (`tileWidth`/`tileHeight` trong `scene-data`).
- **Khóa tọa độ trước khi tạo hình (chủ dự án 15/11/2026):** khóa footprint, canvas, pivot, vector trục và điểm kiểm chứng; tạo từ guide tọa độ, rồi đối chiếu cạnh thật ở kích thước native. Đạt footprint không đồng nghĩa đạt góc vẽ. Xem [cổng khóa tọa độ](grid-fit-guideline.md#41-khóa-tọa-độ-và-góc-camera-bắt-buộc).
- Thửa đất 3 × 3 ô (9 chỗ trồng); chuồng 5 × 3 ô (2 chỗ sinh vật).
- Mọi sprite có **pivot ở chân**, tức điểm chạm đất. Thứ tự vẽ theo `y` của pivot.
- Vật lớn (2 × 2 ô trở lên) đặt cách rào ít nhất 0,9 ô để thân không đè lên rào (đã sửa ở V24.9).
- **Nền mới (04/11/2026):** không bao giờ lặp một ô nền. Cỏ hiện vẽ bằng mảng ngẫu nhiên theo seed (`meadow-ground.mjs`); nền mới vẽ tay (tuyết, băng, cát) thì làm bộ 16 Wang góc cho 2 loại nền, mép khớp nhau theo màu góc, để ghép không thấy lặp.
- **Hình mới phải khớp ô (27/10/2026):** [guideline khớp ô lưới](grid-fit-guideline.md) — phần có màu nằm trong cột rộng W = (cột + hàng) × 32 px của nền, bảng canvas/pivot/khung mực theo từng nền, kiểm bằng `audit-grid-fit.mjs`. [Danh sách hình đang lệch](grid-fit-misfits.md).
- Chuẩn lưới 26/10/2026: [quy tắc và kích thước từng vật](garden-grid-20261026.md).
  Mọi thửa, chuồng, footprint và pixel dùng chung `garden-grid.mjs`; không thêm
  hệ số phóng riêng cho ô trồng. Bảng `garden-grid-metrics.json` phải được tạo
  từ bootstrap đầy đủ (cả các override), kiểm tra bằng `export-grid-metrics.mjs --check`.
- Khi cất trang trí mặc định phải bỏ cả paint/pick và vùng chiếm chỗ; giữ
  ownership và lưu theo tài khoản. Xem [hợp đồng cất/đặt lại](default-decor-20261026.md).

## 3. Bảng màu chuẩn: 32 màu (24 sprite + 8 cảnh)

Ảnh: [`palette.svg`](palette.svg). Nguồn duy nhất trong code: `garden-v05/palette.mjs`. 24 màu sprite là bảng **đang dùng sẵn** trong cả ba manifest asset.

| Dải | Tối → sáng | Dùng cho |
|---|---|---|
| Gỗ · da · bóng tối | `#231F2E` `#4A3042` `#735044` `#A57554` | Viền, gỗ, đất tối, lông nâu |
| Đá · kim loại · kem | `#41465C` `#687486` `#A6B1AE` `#D6D8BF` | Mái, đá, kim loại, lông sáng |
| Cỏ · lá | `#24483F` `#3F6A45` `#71934B` `#B0BD67` | Cỏ, lá, rêu |
| Đất · ánh ấm | `#8B4A3F` `#C97952` `#E7AE73` `#F5D69A` | Đất trồng, da, điểm sáng ấm, chữ vàng UI |
| Lửa · bí ngô | `#874056` `#C75B4B` `#ED8A45` `#FFC36B` | Bí ngô, lửa, đèn, quả chín |
| Phép · đêm · nước | `#3E3B70` `#6961A6` `#70A8B6` `#B7DEE0` | Phép thuật, đêm, nước, băng |

**8 màu cảnh** (thêm ngày 17/10/2026, V24.9.2) cho những gì sprite chưa cần: `#142620` rừng đêm sâu · `#4A3C2C` nâu đất trung tính · `#5D6046` `#777044` ô liu · `#B49A66` đá lối đi, rơm · `#E8F0ED` tuyết, điểm sáng trắng · `#B378FF` phép tím sáng · `#E07A9E` hồng (tim, hoa). Chọn bằng cách phân cụm 309 màu lệch cũ; với bảng 24 màu, đá lối đi bị đẩy thành cam và đom đóm tím thành xám.

Quy tắc dùng:
- Sprite chỉ dùng 24 màu sprite; 8 màu cảnh dành cho địa hình, thời tiết, hiệu ứng.
- Một vật dùng tối đa **2–3 dải**; đổ bóng bằng màu tối hơn **trong cùng dải**, không trộn xám.
- Muốn thêm màu mới thì phải sửa tài liệu này và `palette.mjs` trước.
- **66 màu xuân** (`SPRING_EXTENSION`, thêm 02/01/2027) chỉ dành cho cảnh xuân và rồng thời Lý: trời ngày và đêm, đồi núi, hoa đào, rào sơn đỏ, đường gạch đỏ, vàng của rồng. Chỉ `garden-spring.mjs` và `garden-dragon.mjs` dùng.
- **9 màu làng quê** (`VILLAGE_EXTENSION`, thêm 02/01/2027): bờ đất, đường đất, nước mương, cỏ bờ và trời đêm của cảnh «Làng quê». Chỉ `garden-village.mjs` dùng; tre, mái ngói, cúc vạn thọ lấy từ bảng có sẵn.
- **Món trang trí mới (chủ dự án 01/01/2027):** bộ Halloween là chuẩn cho mọi món, mùa nào cũng vậy. Câu lệnh vẽ, cỡ, số màu và bốn dải thêm cho mùa xuân (vàng mai, đỏ Tết, hồng đào, xanh lá non) nằm ở `docs/garden/item-art-standard.md` trong kho HPVNN. Bốn dải này chỉ dùng trong PNG của món, không dùng trong mã vẽ, nên không thêm vào `palette.mjs`.

**Đã sửa (V24.9.2):** khoảng 300 mã màu lệch trong 17 file vẽ bằng code đã được đưa về màu gần nhất trong bảng 32 (đo OKLab; trung vị lệch 0.039, tối đa 0.119). Riêng tuyết của chuồng và cỏ tuyết quanh chuồng được chỉnh tay để không thành màu nước. `palette.test.mjs` sẽ báo lỗi nếu module nào dùng mã màu ngoài bảng. CSS của giao diện **chưa** chuyển, làm ở bước UI.

## 4. Kích thước theo tầng

Đo phần có nội dung (không tính viền trong suốt) ở giai đoạn trưởng thành:

| Tầng | Chiều cao hiện có | Loài | Chiếm chỗ |
|---|---|---|---|
| Cây trồng | 27–66 px, rộng ≤ 54 px | 24 loại | 1 ô |
| Sinh vật nhỏ | 20–39 px | Puffskein, Đào mỏ, Que Xạo | 1 ô |
| Sinh vật vừa | 58–88 px | Kneazle, Mooncalf, Fwooper, Diricawl | 1–2 ô |
| Sinh vật lớn | 95–130 px | Bằng-Mã, kỳ lân, vong mã, chó ba đầu, rồng | 2–3 ô |
| Công trình | ~150–210 px | Lều, nhà kính, cụm lễ hội | Theo bố cục |

Quy tắc:
- Sinh vật mới phải rơi vào đúng một tầng. Trong một tầng, chênh lệch không quá ±20%.
- Các giai đoạn lớn lên (sơ sinh → trưởng thành) dùng **cùng mật độ pixel**, chỉ khác số pixel.
- Tên sinh vật và địa danh theo bản dịch **Lý Lan** (xem `core-design.md` mục 7).

## 5. Chuyển động

| Loại | Số frame tối thiểu | Ghi chú |
|---|---|---|
| Lớn lên (cây, sinh vật) | 4 | Hạt → mầm → đang lớn → trưởng thành |
| Đứng yên (idle) | 2–4, vòng lặp ≥ 1,2 giây | Thở, lá rung; chân/gốc **không** dịch chuyển |
| Hành động (gặt, cho ăn, vuốt ve) | 4–6 | Có nhịp chuẩn bị → đỉnh → hồi |
| Hiệu ứng (hạt, sao, tim) | 3–5 | Vẽ bằng pixel trong bảng màu |

- Mọi chuyển động đứng yên đúng khi bật "Giảm chuyển động".
- Chuyển động vẽ bằng code chỉ dịch **số nguyên pixel**.

**Hiện trạng không đồng đều:**
- 6 cây đầu (bí ngô, cúc trắng, dâu tây, bạch tiên, puffapod, mandrake) có 12 frame; **18 cây sau chỉ có 4 frame lớn lên, chưa có idle/hành động riêng**.
- 6 sinh vật đầu có 12 frame; 6 loài sau có 8 frame cộng bộ ăn/chăm sóc riêng.
- Ưu tiên cho Phase 1: bổ sung idle và hành động cho cây và sinh vật **xuất hiện trong 3 phút đầu và vòng 5 phút**, không làm cả 36 loài một lúc.
- **Đã làm (V24.9.5):** ba phút đầu chỉ dùng bí ngô và Puffskein, vốn đã đủ 12 frame. Vòng 5 phút ở cấp 1–12 thêm yến mạch, cà rốt, xà lách: `build-idle-assets.mjs` dựng 7 frame mới cho mỗi loại từ chính frame trưởng thành, bằng cách dịch nguyên dải hàng pixel (ngọn lay tối đa 2 px, rướn 1 px). Phần gốc đứng yên: 25% chiều cao, cà rốt 42% để củ không lệch. Không resample, không thêm màu; `idle-assets.test.mjs` kiểm tra. Đây là cách tạm hợp lệ khi chưa có hoạ sĩ; frame vẽ tay vẫn đẹp hơn và có thể thay sau, cùng chỉ số frame.
- Cây chín ở luống đang chọn phát clip hành động "giật" khoảng 3,4 giây một lần (1,5 giây trong bước gặt của hướng dẫn). Áp dụng cho cả 6 cây gốc, trước đây có clip nhưng chưa phát.

## 6. Giao diện (UI)

- Khung, nút và chữ dùng màu từ bảng chuẩn: nền dải "Cỏ · lá" tối, viền và chữ nhấn dải "Đất · ánh ấm".
- Icon vật phẩm giữ cùng pixel style và palette của cảnh. Hạt dùng gói có hình cây; nông sản đã gặt dùng icon nguyên liệu riêng; sản vật, thành phẩm và tượng kỷ vật dùng đúng danh tính, không lấy chân dung loài thay nguyên liệu.
- Giảm emoji hệ thống trong nút chính: emoji hiển thị khác nhau trên iOS và Android, lệch style pixel.
- Chữ số trong game (`+3`, `2/5`) **[CẦN QUYẾT]**: đề xuất dùng font pixel có hỗ trợ tiếng Việt cho số và nhãn ngắn. Phải kiểm tra đủ dấu tiếng Việt trước khi chọn; nếu không có font đạt thì giữ font hệ thống.

## 7. Ảnh tạo bằng AI

- Được dùng làm **concept** và **ảnh minh hoạ UI** (khổ 640 × 360 như bộ `v24-art`).
- Muốn đưa một vật từ ảnh AI vào cảnh chơi, phải: vẽ lại hoặc thu về **đúng lưới pixel thật** (không chỉ resize), lượng tử về 24 màu, kiểm tra viền theo luật 4.
- Không vẽ chữ vào ảnh. Ghi prompt, nguồn và hash vào `provenance.json` như các bộ hiện có.

**Bộ ảnh V24.9.66:** `item-art-manifest.json` và `three-headed-dog-art-generation.json` giữ prompt, nguồn và hash riêng của bộ mới. `build-item-art.mjs` tách atlas tại khe alpha trống, lấy mẫu trên lưới native, lượng tử 24 màu và xuất alpha 0/255; không sửa master. UI và cảnh chơi cùng tra một ID trong `item-art.mjs`, hai góc trang trí có file và bounds riêng. So khác biệt theo danh tính vật phẩm: nhiều góc/frame của cùng món là hợp lệ; hai món khác nhau dùng cùng hình phải được kiểm tra lại. Chạy `verify-image-assets.mjs` và `qa-v19/image-ui-qa.mjs` sau khi nhập bộ ảnh. Kiểm tra cảnh thật vẫn bắt buộc: lớp cache đã dịch tọa độ thì không dịch lần thứ hai khi vẽ sprite vào lớp đó.

**Định dạng chạy game từ V24.9.70:** sau khi xuất PNG native, chạy `node garden-v05/build-runtime-webp.mjs` rồi `--check`. PNG/master vẫn là nguồn phục hồi; chỉ các WebP trong `runtime-webp-manifest.json` được đóng gói. Encoder dùng lossless + exact, đối chiếu toàn bộ RGBA sau giải mã (kể cả RGB ở pixel trong suốt), không resize. URL tải ảnh qua `runtimeImageUrl`, còn ID/file nguồn trong manifest và cache giữ nguyên; revision hash chống dùng nhầm WebP cũ. 8 ảnh WebP có sẵn được giữ nguyên byte, không mã hóa lại. Không đóng gói ảnh contact sheet, atlas nguồn hay master vào game. QA trình duyệt phải có 0 request PNG/JPEG/GIF cho ảnh nội bộ.

**Khu nuôi từ V24.9.70:** không đặt mái trú trong sân. `garden-pen-details.mjs` vẽ rào sát bốn cạnh của sân 5×3; cổng bên tây nối đúng đường vào. Rào sau cao 24px, rào trước cao 18px; toàn bộ rào nằm trong lớp cache dưới thú để không che các loài nhỏ. Giữ nguyên 12 vị trí, hitbox và dữ liệu nuôi. `build-item-art.mjs` xuất 6 icon từ chính hàm vẽ rào, giữ palette/alpha/pivot như các ảnh native khác. Các master mái cũ chỉ là tài liệu phục hồi, không dùng trong cảnh hay ảnh cửa hàng.

**Biên rừng:** dùng `forestRectOutsideBoundary` với `stageBoundary` của mốc mở sân hiện tại, kiểm tra cả hình chữ nhật sprite và phần cao của rào. Áp dụng cho wallpaper, rừng viền và rừng đất chưa mở; nền lặp dùng biên sân cuối. Không đặt cây cũ xuyên mép rào. Cổng mở và bảng tên hai dòng phải được kiểm tra bằng cảnh thật; bảng nằm ngoài rào và có khoảng trống chống cây che.

Bộ lễ hội dùng chung `collection: festival`: khi dựng lại một bộ, chọn theo ID/prefix của chính bộ đó; không xoá toàn bộ collection (Noel và Halloween cùng tồn tại). Kiểm hai góc trên nền 2:1 bằng `audit-grid-fit.mjs` và cảnh thật trước khi nhập.

**Khóa camera và thay ảnh thật (15/11/2026):** block-in tô kín các mặt 3D giữ góc tốt hơn wireframe đơn thuần; vẽ chất liệu lên đúng mặt, đo pixel native trên cạnh thật. Thay master chưa thay ảnh trong game: phải dựng lại WebP, chạy `--check`, sync từ commit nguồn sạch và đối chiếu hash/URL WebP mà demo thực sự tải. Không kết luận đã thay từ tên file hay bản preview master.

## 8. Checklist nhận một asset mới

**V24.9.75 — đồ lễ hội:** sprite lớn phải được kiểm đặt/cất/xoay với save có đủ key kỷ vật bằng0; key tồn tại không có nghĩa đã có tượng. Chỉ bảo vệ dải kỷ vật thực tế, không khóa cả cánh đồng mở về sau. Giữ các frame glow/tĩnh đúng metadata, không quảng cáo chớp mắt/đung đưa khi chưa có pose. Atlas decor phải mang rect đúng góc vào cả picker frame và renderer; xác nhận từng rect RGBA trùng native nguồn.

**V24.9.74 — atlas chuyển động:** lưu prompt và hash trước/sau tạo master; không tin số file hoặc lưới atlas danh nghĩa. Xác nhận đủ silhouette/pose, dùng khe alpha hoặc component để tách đúng hình, không cắt theo ô đều khi nguồn lệch. Duyệt ảnh native 1×, giữ pivot chân và palette24. Atlas runtime phải đối chiếu RGBA từng rect với PNG native; kiểm clip được gọi thực tế khi chăm/thu hoạch, hitbox của góc được vẽ riêng và reduced motion. [Đợt hoàn thiện](artwork-completion-20261023.md) đóng toàn bộ backlog ngoài Halloween theo yêu cầu.

**V24.9.73 — icon nhỏ:** vật tư/cao cấp có vùng mực tối đa 40×40 trong canvas 64×64, vừa ô kho 40px ở 1×. Vẽ mảng màu lớn và biểu tượng rõ, bỏ chi tiết nhỏ hơn pixel đích. UI ưu tiên tỷ lệ nguyên và tọa độ nguyên khi ảnh vừa ô; không nhân grayscale/giảm sáng lên ảnh hàng khóa cấp trong cửa hàng. Duyệt ảnh ở native 1× và đúng kích thước CSS trong shop/kho; xem [đợt chất lượng v2](artwork-quality-v2-20261023.md).

**Kiểm kê 23/10/2026:** rà cả hình inline SVG/Canvas và số frame khác nhau trong từng clip, không chỉ số file/hash hoặc tên clip. Artwork vật tư/cao cấp, mở thửa và huy hiệu dùng chung `ITEM_ART` qua `ui-utils.mjs`; không thêm SVG tạm khi chưa có ảnh. Bộ 12 master mới nằm trong `supply-art-sources.json`, được pipeline `build-item-art.mjs` xuất cùng palette/pivot/alpha như các món cũ. [Bản kiểm kê](artwork-audit-20261023.md) phân biệt việc đã thay với phần chuyển động/prop chưa được vẽ riêng; `qa-v19/supply-art-qa.mjs` kiểm cả gallery và shop ở bốn kích thước bằng fixture không kết nối dữ liệu thật.

- [ ] Kích thước đúng tầng (mục 4), pivot ở chân
- [ ] Khớp nền theo [guideline khớp ô](grid-fit-guideline.md): `audit-grid-fit.mjs` không báo lỗi cho món mới
- [ ] Chỉ dùng 24 màu; viền và hướng sáng đúng luật
- [ ] Đặt cạnh 3 asset cũ cùng tầng trong cảnh thật: cùng độ chi tiết, cùng mật độ pixel
- [ ] Đủ frame theo mục 5; bật "Giảm chuyển động" thì đứng yên
- [ ] Xem ở zoom nhỏ nhất trên điện thoại 375 px: vẫn nhận ra vật
- [ ] Xem đủ 4 thời tiết và 3 thời điểm ngày/đêm
- [ ] Có ghi nguồn (`provenance`) và cập nhật manifest

## 9. Việc kiểm toán cho Phase 1

1. ~~Tạo `palette.mjs`, đưa màu vẽ bằng code về bảng~~ (xong V24.9.2). Còn lại: CSS giao diện.
2. ~~Bổ sung idle và hành động cho cây và sinh vật của 3 phút đầu và vòng 5 phút~~ (xong V24.9.5). Còn 15 cây từ cấp 28 trở lên: thêm id vào `IDLE_TARGETS` rồi chạy lại script.
3. So tầng kích thước trong cảnh thật, sửa loài nào lệch quá ±20%.
4. Thay emoji ở 6 nút chính bằng icon pixel.

Bảng tên chính dùng master ImageGen `masters/hagrid-farm-sign-v01.png`, xuất bằng `build-sign-art.mjs`; native288×288 và chữ trên mặt bảng cùng trục dốc1/2. Giữ chữ ở lớp runtime để không sai dấu. Khi khu nuôi sát rào ngoài, dùng chung cạnh đông và đặt nhãn ra ngoài rào, không vẽ hai hàng rào chồng nhau.

## V24.9.80 — flow sản phẩm và sân trang trí (26/10/2026)

Bộ mới có32 icon nông sản,hai sản vật sửa nhận diện,41 frame của Bubotuber/Mimbulus/Flitterbloom và48 pose hai hướng cho sáu đồ trang trí. Master/prompt ở flow-art-sources.json,harvest-extra-sources.json,decor-flow-sources.json; build-flow-art.mjs và build-decor-flow.mjs giữ provenance,alpha nhị phân,palette24 và pivot chân. Thumbnail phải là PNG native đứng riêng; atlas chỉ dùng cho clip cùng rect đúng, tránh đưa cả sheet vào thẻ shop. Dùng chung scale lấy mẫu và neo chân theo phần thân/gốc,không neo theo hiệu ứng bay.

27 công thức giữ tranh biến thể nhưng luôn hiển thị một trong14 icon thành phẩm chuẩn. Kho dùng12 tượng đã có thay ảnh sản vật cộng cúp. Trước cấp110 giữ hàng kỷ vật cũ; từ110 dùng sân hai hàng. Bảo vệ chân và silhouette từng tượng cùng lối tiếp cận,không khóa cả chiều ngang vì một tượng. Giữ tọa độ đồ mua đã lưu. Mỗi góc của66 món phải còn điểm đặt; test riêng ba món3×2 cùng lúc và round-trip máy chủ qua hàng28. Xoay trong thanh đặt là preview,chỉ nút Đặt lưu.

Kiểm: node garden-v05/build-flow-art.mjs;node garden-v05/build-decor-flow.mjs;node garden-v05/build-runtime-webp.mjs;node garden-v05/verify-image-assets.mjs;GARDEN_HPVNN_ROOT=<paired HPVNN worktree> node --test garden-v05/*.test.mjs. qa-v19/art-flow-qa.mjs kiểm source/import bằng Chrome/WebKit với toàn bộ request chặn về file cục bộ; không lấy fixture làm bằng chứng production.

Với món mới chưa có tọa độ lưu, xoay phải tìm gợi ý hợp lệ gần nhất trên toàn vùng đã mở và đưa camera theo preview. Vật đã bày giữ tìm kiếm cục bộ trong hai ô; không ghi hoặc dời save khi chỉ thử góc. Fixture đầy đủ phải qua restoreChecked/server trước khi dùng làm bằng chứng: giữ ba thửa khởi đầu, tối đa ba loài mỗi thửa và đầy đủ schema sinh vật. Render fixture vẫn tách biệt với kiểm đăng nhập/iframe/save thật.

Camera clarification from house-Noel calibration: the garden uses azimuth 45° and elevation 30° (2:1 dimetric), not the common true-isometric elevation 35.264° whose axes drift toward 0.577. Name this distinction in redraw prompts and still measure the exported raster; prompt wording does not prove acceptance. Scene references must be explicitly context-only so a nearby gazebo does not become the requested freestanding mirror.

### Vành rừng Hồ Cấm (16/11/2026)

Cụm cổ thụ dùng master thường/tuyết đồng bộ; bản tuyết giữ tán dày theo yêu cầu chủ dự án, không lấy lại hình cành trơ từ winter-sheet cũ. Giữ oak190×176/pivot95,174 và grove190×136/pivot95,134 và toàn bộ gốc cây/clearance hiện có. Nguồn và phép xuất: `build-forest-refresh.mjs`, `environment/forest-v06/masters/lake-ring-20261116/`; xem `docs/forest-lake-20261116/` trước khi dựng lại atlas rừng.

Vành Bờ hồ chọn `[grove,pine,oak,grove]`: `grove` là ảnh cụm ba cây riêng, không phải `oak`. Khi sửa rừng trơ cành phải kiểm đủ cả hai họ ảnh thường/tuyết trên cảnh thật, giữ đường ra và toàn bộ ranh giới mở rộng.

Bờ hồ không có hàng rào: mép đất tuyết dùng `pond-meadow.mjs` cho cả clip sân và nền rừng, trải texture đến hết phần đất hồ để không lộ đường cắt của terrainExtensions cũ. Cây bìa hồ giữ scale đồng dạng phân số; không gọi nativePixelScale cho dải .6–1.45 vì hàm đó làm tròn tất cả về 1. Logical stage/collision vẫn giữ lưới64×32; chỉ outline cảnh nền uốn tự nhiên. Góc nghỉ liễu tại [12.5,-8], giữa ruộng nước và rừng phía tây hồ, giải phóng khoảng sân trước hồ (chủ dự án16/11).

### Ban đêm: đèn và thú ngủ (16/11/2026)

`decor-lights-spec.mjs` liệt kê28 nhóm phát sáng, gồm8 mẫu cây/quà/lá thông Noel,14 mẫu đèn/nến trong catalog, cây thông lễ hội và các đèn cố định. `build-decor-lights.mjs` lấy điểm sáng từ đúng188 cell/góc của hình native và HD đang chọn; `decor-lights.mjs` cộng ánh sáng vào đúng điểm phát sáng của frame/atlas/pivot hiện tại sau lớp tối, không vẽ lại nguyên thân vì sẽ đè qua hàng rào phía trước, không tạo bitmap cache hay tải ảnh riêng. Cây rừng thông thường không tự phát sáng. Dragon/salamander dùng frame hiện tại và coat hiện tại cho ánh lửa; khi ngủ ánh dịu xuống.

18 master ngủ riêng ở `environment/creature-sleep/masters/`, dùng built-in ImageGen, xem generation.json. Kneazle sinh nhầm rồng bị loại và tạo lại theo hình mèo gốc. `build-creature-sleep.mjs` xuất72 pose theo4 tuổi bằng cùng uniform crop, cùng canvas và pivot của hình tăng trưởng. HD lấy trực tiếp từ master, chọn qua creature-sleep-art.json trong build-hd-art. Ảnh chỉ tải khi đêm; ngày và tương tác dùng clip cũ, xong lại ngủ. Sleep là presentation, không thay meal/cooldown/save/điểm. Hướng phải dùng mirror có chủ đích của pose ngủ trái; actor được đánh dấu authoredFacing=false để không lẫn với atlas hướng phải của pose thức. So geometry bằng điểm neo, tỉ lệ, khoảng trống chuồng và cảnh render; không gán chứng nhận góc cạnh định lượng cho anatomy hữu cơ.

Kiểm cảnh22 món cùng lúc lộ working set HD vượt48MiB desktop: LRU liên tục tải lại ảnh vừa bị đẩy ra (gần4.000 request và không settle). `render-resolution` giữ native fallback cho key đã bị evict trong cùng một góc nhìn; mở lại admission khi pan/zoom/chất lượng/thời tiết hoặc stage thay đổi. Giới hạn24/48MiB không tăng. Test working-set3×16MiB trên ngân sách24MiB phải tải đúng3 lần rồi dừng, và chọn lại khi pan. Hiệu ứng đèn/lửa chỉ cộng ánh sáng; tuyệt đối không vẽ lại nguyên thân sau night tint, để giữ occlusion của rào và vật tiền cảnh.
