# VPS Shorts Factory (v3 Pro) — Tạo Hình Đẹp + Nối Cảnh Mượt + Đa Giọng Hội Thoại

Kho mã nguồn chạy **100% local trên VPS GPU NVIDIA (không tốn API)**, đã nâng cấp lên **v3 Pro**:
1. **Tạo hình đẹp & đồng nhất nhân vật:** Dùng `Lykon/dreamshaper-xl-v2-turbo` (style 3D / Dark Anime điện ảnh sắc nét `832x1216 -> 1080x1920`, không còn bị méo mặt kiểu Roblox T2V), có `character_bible` + `locations` giữ nguyên ngoại hình & ánh sáng qua từng cảnh. *(Có thể đổi sang anime Nhật qua `SD_MODEL=cagliostrolab/animagine-xl-3.1`)*.
2. **Nối cảnh liên mạch & dựng phim mượt:** Img2Img nối tiếp cảnh trong cùng bối cảnh (`chain_from_prev`), `DepthFlow` 3D Parallax chạy **tiến mượt (bỏ lặp tua ngược ping-pong)**, **bỏ mờ đen từng cảnh** — thay bằng Hard Cut, Whip-Zoom, Flash-Cut và J-Cut âm thanh.
3. **Đa giọng hội thoại nam/nữ (VieNeu-TTS load 1 lần):**
   - Người dẫn chuyện: `Thiện Minh` (nam Bắc kể chuyện)
   - Nhân vật chính: `Hải Đăng` (nam Bắc tự nhiên)
   - Bà chủ trọ: `Ngọc Linh` (nữ Bắc kể chuyện + `whisper_reverb`)
   - Tiếng gọi ma quái: `Trúc Ly` (nữ Bắc + `distant_echo`)
   - Phụ đề CapCut tự đổi màu & hiện tên nhân vật đang nói.

---

## Chạy trên VPS ngay (chỉ mất ~3–5 phút / video)

```bash
cd /mnt/hdd2/qtech/vps-shorts-factory
git pull
chmod +x *.sh

# Chạy v3 Pro (1 GPU RTX 2070 — giữ nguyên continuity chain_from_prev giữa các cảnh liền kề):
./run_full_pipeline.sh
```

> **Mẹo dọn ổ đĩa trên VPS:** Nếu không cần giữ cache `Wan2.1-T2V-1.3B` cũ (~26 GB), anh có thể xóa cho nhẹ ổ `/mnt/hdd2`:
> ```bash
> rm -rf /mnt/hdd2/qtech/hf_cache/hub/models--Wan-AI*
> ```
> Model `DreamShaper XL v2 Turbo` mới chỉ nặng khoảng ~6.5 GB và chạy nhanh gấp ~15 lần!

---

## Các tùy chọn thêm
* **Đổi sang style Anime Nhật (`Animagine XL 3.1`):**
  ```bash
  SD_MODEL=cagliostrolab/animagine-xl-3.1 ./run_full_pipeline.sh
  ```
* **Chạy song song 2 GPU cho nhiều kịch bản (`scripts/*.json`):**
  ```bash
  ./run_dual_gpu_pipeline.sh
  ```
* **Chỉ dựng lại MP4 khi sửa lời thoại / phụ đề / giọng đọc (không vẽ lại ảnh):**
  ```bash
  VISUAL_MODE=existing ./run_full_pipeline.sh
  ```
