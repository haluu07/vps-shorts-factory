# Master Prompt Chuẩn Hóa Kịch Bản Phim Kinh Dị 2D (9–11 Phút, Không Lỗi Vặt)

Copy nguyên khung prompt dưới đây và điền phần `[CHỦ ĐỀ / BỐI CẢNH / NHÂN VẬT]` để tạo kịch bản `*_2d_movie.json` tương thích 100% với cả **Canvas2D** và **Remotion 2D Studio** + vượt qua QA Gate (`validate_2d_movie.py --strict`).

---

```text
Hãy viết kịch bản phim hoạt hình kinh dị 2D Việt Nam dạng JSON hoàn chỉnh cho dự án vps-shorts-factory.

CHỦ ĐỀ TẬP NÀY:
- Tiêu đề: [Ví dụ: Ngôi Nhà Trọ Cuối Hẻm Số 13 — Quy Tắc Tầng Thượng]
- Bối cảnh chính: [Chọn 1 chủ đề `"story_theme"` riêng biệt — TUYỆT ĐỐI KHÔNG trộn chéo bối cảnh giữa các chủ đề]
- Nhân vật (3–4 người, chỉ dùng giọng Bắc/Nam kể chuyện cuốn, dễ nghe toàn quốc — CẤM dùng giọng Trung khó nghe như Quang Sơn / Ngọc Trân):
  1. Nhân vật chính (Nam trẻ: "Adam bựa", "Hải Đăng", "Phạm Tuyên", "Adam" | Nữ trẻ: "Quỳnh Anh", "Mỹ Duyên", "Ngọc Linh")
  2. Người lớn tuổi nắm bí mật (giọng nam truyền cảm/trầm: "Thanh Bình", "Thiền Tâm Đức", "Thái Sơn", "Xuân Vĩnh", "Quốc Tuấn")
  3. Khách lạ / nạn nhân (nữ kể chuyện cuốn: "Mỹ Duyên", "Quỳnh Anh", "Ngọc Linh", "Kim Thanh", "Thục Đoan", "Ngọc Huyền", "Đoan Trang")
  4. Thực thể bí ẩn ("Trúc Ly", "Ngọc Linh", "Quỳnh Anh", "Đức Trí", fx "ghost")
  5. Người dẫn chuyện ("Thiện Minh", "Đức Trí", "Thanh Bình", fx "narrator") và giọng loa/radio ("Minh Đức", "Mai Anh", fx "radio_static")
  (Mẹo pro: thả file WAV 3–8 giây đặt tên `shorts_pipeline/voices/<speaker>.wav` như `minh.wav`, `co_lan.wav` để VieNeu tự động clone giọng thật siêu mượt!)

QUY TẮC BẮT BUỘC (KHÔNG ĐƯỢC VI PHẠM):
1. THÔNG SỐ & CÔ LẬP CHỦ ĐỀ (THEME ISOLATION):
   - Khai báo `"story_theme"` chuẩn theo chủ đề phim (`watchtower`, `railway`, `weigh_station`, `laundromat_24h`, `basement_b4`, `cold_flower_vault`, `night_swimming_pool`, `midnight_cinema`, `mannequin_workshop`, `black_rock_lighthouse`, `midnight_barbershop`, `foggy_river_ferry`). QA Linter sẽ BÁO LỖI ngay nếu trộn chéo bối cảnh giữa các tập.
   - `"fps": 24`, `"aspect_ratio": "16:9"`, `"tts_engine": "vieneu"`, `"tts_tempo": 0.94`.
   - Tổng số lượng khoảng 42–46 cảnh, tổng số từ thoại + dẫn chuyện ĐẠT CHUẨN **2.750 – 3.350 từ** (tối đa ~52 cảnh) để đạt đúng **12 – 15 phút**.
   - Mỗi cảnh dùng `lines` theo cấu trúc `{"speaker": "...", "delivery": "...", "text": "..."}` với ngắt nhịp kịch tính (`...`, `!`, `?`), chia câu tự nhiên, có đối thoại qua lại giữa các nhân vật (`delivery`: `hook_dramatic | storyteller | conversational | stern | urgent | whisper_eerie | ghost | radio_static`).

2. CẤU TRÚC MỞ ĐẦU CHUẨN ĐIỆN ẢNH:
   - Cảnh 1 (`id: 1`): Cold-Open Hook tóm tắt câu chuyện & 3 quy tắc bí ẩn (`"actors": []`, cảnh toàn rộng + mưa/sấm).
   - Cảnh 2 (`id: 2`): BẮT BUỘC `"environment": "intro_title_card"`, `"actors": []`, `"sfx": "midnight_chime"`, khai báo rõ `"title_eyebrow"`, `"title_main"`, `"title_sub"` (và thêm `"title_theme": "railway"` nếu là phim tàu/ga).
   - Cảnh 3 (`id: 3`): Nhân vật chính TỰ GIỚI THIỆU BẢN THÂN ngôi thứ nhất (`"speaker"` là nhân vật chính, KHÔNG phải `"narrator"`), có chuyển động đi bộ `"action": "walk"`, `"x_start_pct": 0.24`, `"x_end_pct": 0.44`.

3. CHỐNG LẶP CẢNH & ĐA DẠNG BỐI CẢNH:
   - Phải sử dụng tối thiểu **7 bối cảnh (`environment`) khác nhau**.
   - CẤM 2 cảnh liền kề trùng y hệt `(environment, camera_shot, flags, actors)`. Luôn đổi góc máy (`wide_establishing`, `medium_left`, `medium_right`, `two_shot_dialogue`, `closeup_center`, `slow_push_in`, `shake_horror`) và trạng thái tương tác.

4. LIÊN KẾT HÌNH – TIẾNG & MẶT SÀN VẬT LÝ (RÀNG BUỘC CỨNG):
   - Nhân vật đứng ngoài trời mưa / gõ cửa BẮT BUỘC đặt trong cảnh ngoài trời (`exterior_porch_rain`, `rainy_station_platform`) với `x_pct <= 0.54` (`facing: 1`) — TUYỆT ĐỐI KHÔNG cho đứng đè lên cánh cửa đóng hay ở trong nhà.
   - Khi nhân vật trong nhà nhìn ra ngoài thấy khách: dùng `window_peek_inside` hoặc cảnh `*_window` / `*_glass*` / `*_viewport` / `*_porthole_view`, đặt khách ở ngoài với `"behind_window": true` (hệ thống tự crop khung bán thân từ ngực trở lên sát bệ cửa sổ — TUYỆT ĐỐI KHÔNG mô tả chân/giày hay đứng lơ lửng).
   - Khi cửa đang đóng (`"door_open": "closed"`) hoặc đang mở sẵn (`"door_open": "open"`): mọi nhân vật đứng yên trong phòng PHẢI đứng phía trái (`x_pct <= 0.52`), KHÔNG đứng đè lên ô cửa (`0.60..0.86`).
   - Khi có người từ ngoài mở cửa bước vào: dùng `"door_open": "opening"`, gắn `"through_door": true`, `"x_start_pct": 0.73`, `"x_end_pct": 0.54`, `"facing": -1` (người trong phòng đứng bên trái `x_pct <= 0.44`); người bước vào sẽ ẩn sau cánh cửa khi cửa khép và bước ra tự nhiên khi cửa hé mở.
   - Không dùng `"expression": "relieved"` trong cảnh có `crimson_twist`, `shake_horror`, sét đánh hay đập cửa.
   - Mọi cảnh mô tả "ướt sũng / nhỏ nước / ướt đẫm": BẮT BUỘC nhân vật đó có `"wet": true`.
   - Mọi cảnh mô tả "tia chớp / sét đánh / sấm nổ": BẮT BUỘC có `"lightning": true` và/hoặc `"sfx": "thunder_crack"`.
   - Cảnh có 2 nhân vật trở lên luôn giữ khoảng cách ngang an toàn (`x_pct: 0.30` và `0.68`).

5. CẢNH HỒI TƯỞNG (DIỄN LẠI, KHÔNG CHỈ KỂ MIỆNG) — BẮT BUỘC:
   - Mọi biến cố quá khứ then chốt (tai nạn, vụ chìm tàu, hỏa hoạn, ngập hầm...) PHẢI được dựng thành khối 3–5 cảnh liên tiếp có `"flashback": true` và `"flashback_label": "5 NĂM TRƯỚC · 23:47"` (renderer tự đổi sang phim cũ: đen trắng ngả nâu, hạt phim, vết xước, vignette, nhãn góc trái).
   - Khối hồi tưởng diễn theo trình tự nhân quả: (a) bình thường trước tai nạn -> (b) nguyên nhân/khoảnh khắc xảy ra -> (c) hậu quả. Dùng đúng bối cảnh của chủ đề, đúng địa điểm biến cố xảy ra, thời tiết/sét/âm thanh (`thunder_crack`, `glass_shatter`...) để người xem TỰ THẤY chuyện đã xảy ra.
   - Người trong quá khứ dùng nhân vật SỐNG riêng (thêm vào `characters`, DNA khác mọi nhân vật hiện tại, `char_id` có hậu tố `_xua`), không dùng áo liệm/mặt ma. Người nói phải có mặt trong khung; thoại ngắn, tả đúng hành động đang diễn ra.
   - Vào hồi tưởng: `transition` là `dip_black` hoặc `flash_white`; trở về hiện tại: `crossfade` hoặc `dip_black`, cảnh đầu sau hồi tưởng quay lại ĐÚNG địa điểm trước hồi tưởng và có câu thoại nối ("Tôi chợt hiểu ra...").
   - Không đặt `rule_card` trong cảnh hồi tưởng. Cảnh kể lại bằng lời đã được dựng thành hồi tưởng thì rút gọn lời kể, tránh nói hai lần.

6. QUY TẮC CẤM — NHẤN MẠNH NGHIÊM TRỌNG (`rule_card`) — BẮT BUỘC:
   - Mỗi quy tắc (1, 2, 3) có MỘT cảnh riêng nêu quy tắc, gắn `"rule_card": {"number": N, "kind": "rule", "text": "<=78 ký tự, câu cấm ngắn gọn"}`, `"sfx": "stinger"`, `"lead_pause": 0.9` (để cú đập chữ rơi trước khi giọng vào). Renderer: màn hình tối, đập rung, vạch cảnh báo vàng-đen, chữ gõ từng ký tự, rồi thu nhỏ thành bảng cảnh báo đỏ nhấp nháy trên đầu khung hình.
   - Mỗi quy tắc phải bị phá ít nhất một lần trong truyện: cảnh đó gắn `"rule_card": {"number": N, "kind": "violation", "text": "hậu quả <=78 ký tự"}`, `"transition": "flash_white"`, kèm `stinger`/`thunder_crack`/`glass_shatter`. Cảnh phá quy tắc phải đến SAU cảnh nêu quy tắc đó.
   - Không đặt hai `rule_card` trong một cảnh; tách cảnh nếu cần.

DANH SÁCH MÔI TRƯỜNG (`environment`) TÁCH RIÊNG THEO CHỦ ĐỀ:
- Chủ đề `"watchtower"` (Trạm gác / Đèo núi — 13 cảnh): `intro_title_card`, `misty_pine_pass`, `exterior_porch_rain`, `window_peek_inside`, `door_opening_entry`, `guard_post_interior`, `guard_post_desk`, `guard_post_bedroom_door`, `guard_post_floor_dry`, `guard_post_clock_wall`, `guard_post_storm_breach`, `mountain_ravine_storm`, `dawn_memorial_pass`.
- Chủ đề `"railway"` (Ga tàu / Tàu đêm — 8 cảnh thuần đường sắt, 0% nhà gỗ/rừng thông): `intro_title_card` (`"title_theme": "railway"`), `station_ticket_hall`, `rainy_station_platform`, `train_carriage_interior`, `train_vestibule_door`, `train_ghost_carriage`, `railway_cliff_storm`, `dawn_coastal_station`.
- Chủ đề `"weigh_station"` (Trạm cân xe tải KM 18): `intro_title_card` (`title_theme: "weigh_station"`), `weigh_highway_night`, `weigh_scale_pad`, `weigh_booth_window`, `weigh_booth_entry`, `weigh_control_console`, `weigh_truck_cargo`, `weigh_dawn_highway`.
- Chủ đề `"laundromat_24h"` (Tiệm giặt sấy tự động 24h): `intro_title_card` (`title_theme: "laundromat_24h"`), `laundry_rainy_street`, `laundry_glass_front`, `laundry_door_entry`, `laundry_washer_row`, `laundry_folding_counter`, `laundry_back_boiler`, `laundry_dawn_street`.
- Chủ đề `"basement_b4"` (Hầm gửi xe chung cư cũ): `intro_title_card` (`title_theme: "basement_b4"`), `b4_ramp_entrance`, `b4_guard_booth_window`, `b4_barrier_gate`, `b4_pillar_corridor`, `b4_elevator_lobby`, `b4_phantom_level_b5`, `b4_dawn_courtyard`.
- Chủ đề `"cold_flower_vault"` (Kho lạnh hoa tươi -4°C): `intro_title_card` (`title_theme: "cold_flower_vault"`), `flower_market_rain`, `coldroom_viewport`, `coldroom_heavy_door`, `coldroom_aisle_shelves`, `coldroom_packing_desk`, `coldroom_deep_freezer`, `flower_market_dawn`.
- Chủ đề `"night_swimming_pool"` (Hồ bơi trong nhà đóng cửa sau 23h — Làn 6): `intro_title_card` (`title_theme: "night_swimming_pool"`), `pool_rainy_entrance`, `pool_office_window`, `pool_locker_door`, `pool_lane_six`, `pool_pump_console`, `pool_deep_drain`, `pool_dawn_deck`.
- Chủ đề `"midnight_cinema"` (Rạp chiếu phim suất 0h): `intro_title_card` (`title_theme: "midnight_cinema"`), `cinema_rainy_marquee`, `cinema_projection_glass`, `cinema_auditorium_door`, `cinema_red_seats`, `cinema_projector_room`, `cinema_cursed_screen`, `cinema_dawn_lobby`.
- Chủ đề `"mannequin_workshop"` (Xưởng đúc ma-nơ-canh đêm): `intro_title_card` (`title_theme: "mannequin_workshop"`), `workshop_alley_rain`, `workshop_glass_partition`, `workshop_roller_door`, `workshop_mannequin_floor`, `workshop_sculpt_table`, `workshop_storage_attic`, `workshop_dawn_yard`.
- Chủ đề `"black_rock_lighthouse"` (Hải đăng Đảo Đá Đen): `intro_title_card` (`title_theme: "black_rock_lighthouse"`), `lighthouse_cliff_sea`, `lighthouse_porthole_view`, `lighthouse_iron_hatch`, `lighthouse_lantern_room`, `lighthouse_spiral_desk`, `lighthouse_sea_cave`, `lighthouse_dawn_ocean`.
- Chủ đề `"midnight_barbershop"` (Tiệm cắt tóc gội đầu sau 0 giờ): `intro_title_card` (`title_theme: "midnight_barbershop"`), `barber_foggy_alley`, `barber_shop_window`, `barber_glass_door`, `barber_mirror_chairs`, `barber_counter_drawer`, `barber_dark_backroom`, `barber_dawn_alley`.
- Chủ đề `"foggy_river_ferry"` (Bến phà sông đục sương mù): `intro_title_card` (`title_theme: "foggy_river_ferry"`), `ferry_muddy_pier`, `ferry_wheelhouse_window`, `ferry_cabin_door`, `ferry_open_deck`, `ferry_engine_desk`, `ferry_lower_hull`, `ferry_dawn_riverbank`.
- Đô thị / Làng cổ (dự phòng): `graveyard_shack`, `interior_beam`, `village_bamboo_road`, `foggy_alley`, `boarding_hallway`, `night_bedroom`.

DNA NHÂN VẬT HỢP LỆ:
- `hair_style`: spiky_wind | swept_mature | bob_wavy | parted_youth | bun_pin | slick_short | long_ghost | hoodie_up | conical_hat | curly_puff | buzz_grey
- `outfit_style`: ranger_jacket | flannel_vest | coat_scarf | open_jacket | dark_shirt_buttons | ao_ba_ba | raincoat | shroud_robe
- `prop`: radio | flashlight | lantern | umbrella | notebook | cane | incense | shovel | null
- `expression`: neutral | tired | skeptical | worried | sigh_closed | stern | eerie_smile | shocked | terrified | relieved | ghost_stare
- `action`: idle | walk | knock | point | reach | tremble | lean_in | look_around
- `delivery`: hook_dramatic | storyteller | conversational | stern | urgent | whisper_eerie | ghost | radio_static
- `sfx`: none | midnight_chime | knock_2 | knock_3 | knock_2_silence | heartbeat | stinger | creak | crickets_night | thunder_distant | thunder_crack | radio_burst | glass_shatter

SAU KHI VIẾT XONG:
Lưu thành `shorts_pipeline/scripts/movie_<ten_tap>_10min_2d_movie.json` và chạy ngay:
`python shorts_pipeline/validate_2d_movie.py shorts_pipeline/scripts/movie_<ten_tap>_10min_2d_movie.json --strict`
Chỉ chấp nhận khi `Errors=0` và tổng từ nằm trong `2.750 – 3.350` từ (12–15 phút).
```
