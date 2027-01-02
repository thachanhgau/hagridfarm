// «Mùa xuân 2027»: 80 decorations (Tết ở Hogsmeade, lối đi và đèn), on sale 02/01–30/04/2027 (garden-store-catalog inSeason),
// and the 2× pictures of the six trees of levels 500–700. Art and rows: build-spring-art.mjs. Still pieces: one picture a view,
// the foot by rule (bottom 4 px above the ground's front corner), so a row holds only what differs.
// Server copy: HPVNN functions/games/garden-wallet-catalog.js SPRING_ROWS (a parity test compares both).
const CANVAS={'1x1':[64,96],'2x1':[96,112],'3x1':[128,128],'2x2':[128,160],'3x2':[160,192],'3x3':[192,208]};
const PRICE={'1x1':2400,'2x1':3400,'2x2':4800,'3x1':5600,'3x2':6600,'3x3':7000};
/** The season, VN days: these pieces on sale and the spring sky over the garden. */
export const SPRING_OPENS='2027-01-02',inSpring=dayKey=>dayKey>=SPRING_OPENS&&dayKey<='2027-04-30';
// The two spring backdrops a member picks in «Khung cảnh»; ids as in the server's garden-scene.js.
export const SPRING_PLACES=Object.freeze([{id:'tien',label:'Tiên cảnh'},{id:'lang',label:'Làng quê'}]),springPlace=id=>id==='lang'?'lang':'tien';
/** Snow, falling leaves and the Yule dressing wait for their own season: every garden, one's own or a visited one, shows spring (owner 02/01/2027). */
export const springWeather=weather=>weather==='rain'?'rain':'clear',springEvent=event=>event==='event_yule'?'none':event;
export const SPRING_TREES=['cotton','starrice','lotus','gourd','lingzhi','peach'];
// [id, label, footprint long×short, lore, ink width and height of the left view, of the right view]
export const SPRING_ROWS=[
 ["sp_mai_old","Cội mai già trăm nụ","3x3","Hagrid bảo cây này già hơn cả lâu đài. Sáng mồng Một, nó nở một lượt.",184,194,176,200],
 ["sp_mai_pot","Mai vàng chậu sứ","1x1","Chậu men xanh, mười hai cánh, đúng ý bà con xứ nóng.",56,74,56,77],
 ["sp_peach_pot","Đào phai trong vạc cũ","1x1","Cái vạc thủng đáy của Hagrid, giờ trổ bông.",56,86,54,88],
 ["sp_peach_bow","Đào bích thế rồng","2x2","Cành uốn theo dáng con Norbert, có cả cái đuôi.",108,150,95,150],
 ["sp_kumquat","Quất trĩu quả","1x1","Ai đi ngang cũng hái trộm một trái. Cây biết hết.",51,88,49,88],
 ["sp_kumquat_dragon","Chậu quất ôm bình","1x1","Cây lùn, trái tròn, dáng bệ vệ như ông Slughorn.",56,86,56,85],
 ["sp_chrys_tray","Mâm cúc mâm xôi","1x1","Tròn như trái Quaffle, vàng như thóc mới.",56,59,56,59],
 ["sp_dahlia_row","Luống thược dược ba màu","3x1","Đỏ, tím, vàng. Gia tinh xếp màu suốt một đêm.",119,120,120,120],
 ["sp_gladiolus","Lay ơn trong ống nhắm","1x1","Cắm vào ống kính hỏng của tháp Thiên văn, cao mà không đổ.",45,88,42,88],
 ["sp_narcissus_bowl","Bát thủy tiên gọt khéo","1x1","Nở đúng giao thừa thì cả năm may.",56,63,56,67],
 ["sp_banhchung_pot","Nồi bánh chưng thâu đêm","2x2","Canh lửa tới sáng, Fang ngủ gục trước.",120,147,120,143],
 ["sp_banhchung_tower","Tháp bánh chưng","1x1","Xếp thẳng hơn chồng sách của bà Pince.",48,88,50,88],
 ["sp_banhtet_rack","Giàn bánh tét","2x1","Treo từng đôi, đòn nào cũng chắc tay.",88,79,88,79],
 ["sp_five_fruit","Mâm ngũ quả","1x1","Chuối đỡ hết. Trái bí của Hagrid đòi vô mà không đủ chỗ.",56,56,56,54],
 ["sp_candied_tray","Khay mứt tám ngăn","1x1","Gừng, dừa, hạt sen, và một ngăn kẹo đủ vị. Bốc cẩn thận.",56,88,56,87],
 ["sp_watermelon","Dưa hấu khắc hình cú","1x1","Khắc xong, nó kêu hu hu một tiếng.",56,60,56,61],
 ["sp_pickle_jars","Hũ dưa món ba tầng","1x1","Đừng mở hũ trên cùng. Hagrid làm đấy.",56,80,56,85],
 ["sp_tea_set_tet","Bàn trà đầu xuân","2x2","Khách xông đất ngồi đây. Bánh đá để riêng.",120,127,120,127],
 ["sp_rice_cooker","Gánh xôi gấc","2x1","Đỏ như tóc nhà Weasley, thơm tới tận cổng trường.",88,90,88,90],
 ["sp_kitchen_god","Ba con cá chép đưa ông Táo","1x1","Cá chép bay thật, nhờ cô McGonagall ếm giúp.",51,88,52,88],
 ["sp_goat_guard","Dê già canh cổng","1x1","Cụ Aberforth cho mượn. Nó chỉ nhường đường ai có bắp cải.",56,83,56,88],
 ["sp_goat_kid","Dê con nhảy cỡn","1x1","Mới ba ngày tuổi mà đã leo lên nóc quán.",53,88,55,88],
 ["sp_goat_pair","Đôi dê cụng đầu","2x1","Không giận nhau đâu. Chào năm mới đấy.",88,77,88,74],
 ["sp_goat_cart","Xe dê chở mai","3x1","Chở hoa đi, chở rạ về. Hoa thì bị ăn một nửa.",120,110,120,110],
 ["sp_goat_statue","Tượng dê đồng Đinh Mùi","1x1","Xoa sừng lấy hên. Sừng bên trái mòn rồi.",52,88,51,88],
 ["sp_goat_roof","Dê trên mái chuồng","2x2","Không ai biết nó lên bằng đường nào.",119,150,119,150],
 ["sp_goat_milk","Góc vắt sữa","2x1","Sữa dê nóng, rắc quế, uống ấm bụng.",85,104,84,104],
 ["sp_goat_lantern","Đèn lồng hình dê","1x1","Gia tinh dán giấy, râu làm bằng bông gòn.",56,82,56,83],
 ["sp_goat_swing","Dê con chơi xích đu","2x2","Đẩy nhẹ thôi, nó chóng mặt.",97,150,99,150],
 ["sp_hogshead_sign","Bảng gỗ quán Đầu Heo đón xuân","1x1","Cái đầu heo cũng được đội vòng hoa.",56,87,54,88],
 ["sp_stall_calligraphy","Quầy viết chữ đầu năm","2x2","Bút lông ngỗng tự viết. Xin chữ «Đậu» đông nhất.",104,150,106,150],
 ["sp_stall_flower","Quầy hoa chợ xuân","3x2","Bó nào còn ngái ngủ thì bán rẻ.",149,170,149,170],
 ["sp_stall_toffee","Xe kẹo kéo","2x1","Kéo dài từ đầu làng tới cuối làng mà chưa đứt.",72,104,72,104],
 ["sp_stall_toy","Quầy tò he","1x1","Nặn con nào, con đó nhúc nhích chừng năm phút.",46,88,46,88],
 ["sp_stall_owl","Sạp lồng cú đầu năm","2x2","Con nào cũng nói mình bay nhanh nhất.",109,150,111,150],
 ["sp_stall_quill","Kệ lông ngỗng màu xuân","1x1","Khai bút thì mua cây mới, cô McGonagall dặn.",56,61,56,61],
 ["sp_cart_sugarcane","Xe nước mía quay tay","2x1","Máy ép cũ của ông Arthur, chạy bằng thần chú.",88,92,88,90],
 ["sp_game_hoop","Trò ném vòng cổ chai","2x1","Ném bằng tay. Dùng đũa phép là bị đuổi.",88,90,88,88],
 ["sp_bamboo_pole","Cây nêu trước sân","1x1","Treo chuông đất cho ma quỷ sợ. Peeves thì không.",52,88,47,88],
 ["sp_lucky_tree","Cây lì xì","1x1","Hái một bao. Có bao đựng đúng một đồng Knut.",56,74,56,77],
 ["sp_fw_dragon","Pháo rồng lửa nhà Weasley","2x2","Năm ngoái một con chui vào phòng giám thị.",103,150,105,150],
 ["sp_fw_wheel","Bánh xe pháo hồng","1x1","Quay vòng vòng, đuổi cũng không đi.",56,82,56,84],
 ["sp_fw_string","Dây pháo đỏ treo cành","1x1","Nổ rồi lại liền. Khỏi quét xác.",55,79,56,81],
 ["sp_fw_rockets","Giá pháo thăng thiên","1x1","Cấm châm khi có cú bay ngang.",56,83,56,82],
 ["sp_lantern_star","Đèn ông sao giấy kiếng","1x1","Năm cánh, đủ màu bốn Nhà cộng thêm một.",44,88,42,88],
 ["sp_lantern_carp","Đèn cá chép","1x1","Vẫy đuôi khi gió lên.",56,81,56,81],
 ["sp_lantern_string","Dây đèn lồng đỏ","3x1","Giăng ngang lối, tối tới tự sáng.",120,116,120,119],
 ["sp_lantern_lotus","Chậu đèn hoa đăng","2x2","Thả điều ước xuống nước, đừng thả bài tập.",120,108,120,109],
 ["sp_lantern_revolving","Đèn kéo quân Bằng-Mã","1x1","Bóng bốn vó chạy hoài không mệt.",46,88,46,88],
 ["sp_drum","Trống khai xuân","2x1","Hagrid gõ ba tiếng là cả khu rừng dậy.",88,88,88,88],
 ["sp_elf_wrap","Gia tinh gói bánh","2x2","Gói vuông không cần khuôn, khoe suốt.",120,105,120,104],
 ["sp_elf_sweep","Gia tinh quét sân cuối năm","1x1","Mồng Một thì nghỉ quét. Khó chịu lắm mà phải nghỉ.",55,88,56,81],
 ["sp_elf_envelope","Gia tinh phát lì xì","1x1","Cho người ta thì được, nhận thì chạy mất.",56,73,56,79],
 ["sp_elf_couplet","Gia tinh treo liễn","1x1","Treo lệch một chút là tháo ra treo lại.",56,61,56,58],
 ["sp_elf_kitchen","Bếp Tết của gia tinh","3x2","Năm món, ba nồi, một cái muỗng chạy đi chạy lại.",152,146,152,146],
 ["sp_elf_nap","Gia tinh ngủ trưa mồng Hai","1x1","Ai đi qua nhớ nhón chân.",56,62,56,66],
 ["sp_owl_envelope","Cú ngậm lì xì","1x1","Bay cả đêm giao thừa, không rớt bao nào.",56,77,56,76],
 ["sp_owl_family","Nhà cú chụp ảnh Tết","2x1","Đứa út lúc nào cũng nhắm mắt.",88,58,88,58],
 ["sp_niffler_gold","Đào mỏ ôm xu hên","1x1","Giữ giùm thôi. Giữ tới rằm.",56,68,56,67],
 ["sp_fang_lion","Fang múa lân","2x2","Mới múa nửa bài đã nằm xuống gãi.",120,141,120,140],
 ["sp_path_petal","Lối đá rải cánh hoa","3x1","Quét buổi sáng, chiều lại đầy.",120,64,120,64],
 ["sp_path_round","Sân gạch tròn","3x3","Để trống giữa cho Hagrid đứng kể chuyện.",184,119,184,117],
 ["sp_path_plank","Lối ván qua cỏ ướt","3x1","Ván thứ tư hay nhổm lên.",120,67,120,65],
 ["sp_fence_picket","Rào tre leo hoa giấy","3x1","Cao tới gối Hagrid, tới cằm gia tinh.",120,106,120,103],
 ["sp_fence_willow","Rào liễu đan","3x1","Đan sống nên mỗi tuần cao thêm một chút.",120,106,120,106],
 ["sp_gate_blossom","Cổng vòm hoa xuân","3x1","Đi qua là thơm tới tối.",112,120,112,120],
 ["sp_gate_moon","Cổng trăng tròn","3x1","Xây tròn cho trăng đi vừa.",85,120,84,120],
 ["sp_well_wish","Giếng ước mái hoa","2x2","Một Knut một điều. Không thối lại.",106,150,110,150],
 ["sp_gazebo","Chòi bát giác mái ngói","3x3","Trời mưa chen được mười hai đứa.",177,200,177,200],
 ["sp_signpost","Cột chỉ đường năm hướng","1x1","Hướng thứ năm tùy hứng.",48,88,40,88],
 ["sp_lamp_tulip","Đèn búp sen","1x1","Trời sáng thì khép, trời tối thì nở.",56,86,55,88],
 ["sp_lamp_firefly","Lọ đom đóm","1x1","Nửa đêm mở nắp cho tụi nó về.",56,88,56,86],
 ["sp_lamp_mushroom","Cụm đèn nấm","1x1","Ma lùm dùng làm đèn ngủ.",56,77,56,74],
 ["sp_bench_blossom","Ghế gỗ cành đào","2x1","Ngồi lâu là có hoa trên đầu.",88,88,88,88],
 ["sp_bench_stone","Ghế đá rêu","2x1","Mát lưng. Ếch hay ngồi trước.",88,80,88,80],
 ["sp_sundial","Đồng hồ mặt trời","1x1","Trời mây thì nó đoán đại.",56,77,56,78],
 ["sp_fountain_petal","Đài phun nước cánh sen","2x2","Nước nhảy theo nhạc nếu có ai huýt sáo.",120,127,120,126],
 ["sp_urn_spring","Bình đá tràn hoa","1x1","Bình xin từ sân lâu đài, xin thiệt.",56,74,56,73],
 ["sp_wheel_planter","Bánh xe cũ trồng hoa","1x1","Bánh thứ ba của xe Hagrid. Chiếc đó có bốn.",51,88,49,88],
 ["sp_post_owl","Hộp thư cú mùa xuân","1x1","Thư tới, hoa rung ba cái.",56,85,56,85],
];
const tiles=size=>size.split('x').map(Number);
export const SPRING_PRODUCT_ROWS=SPRING_ROWS.map(([id,label,size,lore])=>[id,label,PRICE[size],tiles(size),lore,'spring']);
const file=(id,right)=>`decor-assets/native/${id}${right?'_right':''}.png`;
export const SPRING_ASSETS=SPRING_ROWS.map(([id,label,size,,w,h,rw,rh])=>{
 const [width,height]=CANVAS[size],[long,short]=tiles(size),ink=(w,h)=>({x:Math.floor((width-w)/2),y:height-4-h,w,h});
 return {id,label,kind:'decor',collection:'festival',storeItem:true,rotatable:true,file:file(id),rightFile:file(id,true),width,height,
  pivotX:width/2,pivotY:height-((long+short)%2?8:16),bounds:ink(w,h),rightBounds:ink(rw,rh),footprintTiles:[long,short]};
});
const hd=(name,width,height)=>({file:`decor-assets/hd/${name}.webp`,density:2,width,height});
export const SPRING_HD=Object.fromEntries([
 ...SPRING_ASSETS.flatMap(a=>[[a.file,hd(a.id,a.width,a.height)],[a.rightFile,hd(a.id+'_right',a.width,a.height)]]),
 ...SPRING_TREES.flatMap(id=>[...[1,2,3,4].map(n=>[`native-levels/${id}/frame-0${n}.png`,hd(`${id}-${n}`,64,96)]),[`native-items/harvest_${id}/frame-01.png`,hd(`harvest_${id}`,64,64)]]),
]);
