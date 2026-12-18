# Master Prompt Chuẩn Hóa Kịch Bản Phim Kinh Dị 2D (9–11 Phút, Không Lỗi Vặt)

Copy nguyên khung prompt dưới đây và điền phần `[CHỦ ĐỀ / BỐI CẢNH / NHÂN VẬT]` để tạo kịch bản `*_2d_movie.json` tương thích 100% với cả **Canvas2D** và **Remotion 2D Studio** + vượt qua QA Gate (`validate_2d_movie.py --strict`).

---

```text
Hãy viết kịch bản phim hoạt hình kinh dị 2D Việt Nam dạng JSON hoàn chỉnh cho dự án vps-shorts-factory.

CHỦ ĐỀ TẬP NÀY:
- Tiêu đề: [Ví dụ: Ngôi Nhà Trọ Cuối Hẻm Số 13 — Quy Tắc Tầng Thượng]
- Bối cảnh chính: [Chọn 1 chủ đề `"story_theme": "watchtower"` hoặc `"railway"` — TUYỆT ĐỐI KHÔNG trộn chéo bối cảnh giữa 2 chủ đề]
- Nhân vật (3–4 người, đa vùng miền VieNeu giàu cảm xúc, phải khác ngoại hình tập trước):
  1. Nhân vật chính (giọng nam trẻ tự nhiên "Adam bựa", fx "young_male")
  2. Người lớn tuổi nắm bí mật (giọng nam truyền cảm/trầm "Thanh Bình" hoặc giọng Trung "Quang Sơn", fx "elder_male")
  3. Khách lạ / nạn nhân (giọng nữ kể chuyện "Mỹ Duyên" hoặc "Quỳnh Anh", fx "female")
  4. Thực thể bí ẩn (giọng ma mị "Ngọc Trân" hoặc "Quỳnh Anh", fx "ghost")
  5. Người dẫn chuyện ("Thiện Minh", fx "narrator") và giọng loa/radio ("Minh Đức", fx "radio_static")
  (Mẹo pro: thả file WAV 3–8 giây đặt tên `shorts_pipeline/voices/<speaker>.wav` như `minh.wav`, `co_lan.wav` để VieNeu tự động clone giọng thật siêu mượt!)

QUY TẮC BẮT BUỘC (KHÔNG ĐƯỢC VI PHẠM):
1. THÔNG SỐ & CÔ LẬP CHỦ ĐỀ (THEME ISOLATION):
   - Khai báo `"story_theme": "railway"` (nếu phim tàu/ga) hoặc `"watchtower"` (nếu phim trạm gác đèo). QA Linter sẽ BÁO LỖI ngay nếu tập `"railway"` dùng nhầm bối cảnh nhà gỗ/rừng thông của tập trạm gác (ví dụ `guard_post_*`, `mountain_ravine_storm`).
   - `"fps": 24`, `"aspect_ratio": "16:9"`, `"tts_engine": "vieneu"`, `"tts_tempo": 0.94`.
   - Tổng số lượng khoảng 31–38 cảnh, tổng số từ thoại + dẫn chuyện ĐẠT CHUẨN **2.100 – 2.380 từ** để đạt đúng **9,5 – 11 phút**.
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
   - Khi nhân vật trong nhà nhìn ra ngoài thấy khách: dùng `window_peek_inside` hoặc `train_carriage_interior`, đặt khách ở ngoài với `"behind_window": true`, `"win_x_pct": 0.50`, `"win_foot_pct": 0.90`.
   - Khi mở cửa mời vào: BẮT BUỘC có cảnh cầu nối `door_opening_entry` hoặc `train_vestibule_door` với `"door_open": "opening"`, nhân vật bước vào dùng `"x_start_pct": 0.68`, `"x_end_pct": 0.50`.
   - Mọi cảnh mô tả "ướt sũng / nhỏ nước / ướt đẫm": BẮT BUỘC nhân vật đó có `"wet": true`.
   - Mọi cảnh mô tả "tia chớp / sét đánh / sấm nổ": BẮT BUỘC có `"lightning": true` và/hoặc `"sfx": "thunder_crack"`.
   - Cảnh có 2 nhân vật trở lên luôn giữ khoảng cách ngang an toàn (`x_pct: 0.30` và `0.68`).

DANH SÁCH MÔI TRƯỜNG (`environment`) TÁCH RIÊNG THEO CHỦ ĐỀ:
- Chủ đề `"watchtower"` (Trạm gác / Đèo núi — 13 cảnh): `intro_title_card`, `misty_pine_pass`, `exterior_porch_rain`, `window_peek_inside`, `door_opening_entry`, `guard_post_interior`, `guard_post_desk`, `guard_post_bedroom_door`, `guard_post_floor_dry`, `guard_post_clock_wall`, `guard_post_storm_breach`, `mountain_ravine_storm`, `dawn_memorial_pass`.
- Chủ đề `"railway"` (Ga tàu / Tàu đêm — 8 cảnh thuần đường sắt, 0% nhà gỗ/rừng thông): `intro_title_card` (`"title_theme": "railway"`), `station_ticket_hall`, `rainy_station_platform`, `train_carriage_interior`, `train_vestibule_door`, `train_ghost_carriage`, `railway_cliff_storm`, `dawn_coastal_station`.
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
Chỉ chấp nhận khi `Errors=0` và tổng từ nằm trong `2.150 – 2.350` từ.
```
