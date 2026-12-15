# VPS Shorts Factory (v5 Studio 3D Movie Engine)

Hệ thống tự động sản xuất **phim hoạt hình 3D kinh dị dài 4–7 phút (hoặc bản dọc 9:16 cho TikTok / Shorts / Reels)** — **100% mã nguồn mở, chạy ngay trên VPS GPU NVIDIA (0 đồng API)**:
- **Khung xương 3D chuẩn giải phẫu & 5 phòng nối liền nhau (`Blender 4.2 LTS`):** Đã sửa triệt để lỗi cổ lơ lửng, đầu quay ngược 180°, khủy tay/đầu gối gập ngược; nâng cấp tạo hình 4 nhân vật (*Minh*, *Bà chủ trọ*, *Hùng*, *Bóng đen*) với cổ áo, mũi, lông mày, tóc lớp, kính, giày; nối thông 5 khu vực (*Trạm xe buýt & Ngõ sương mù* → *Cổng nhà trọ* → *Hành lang* → *Phòng ngủ có giường/bàn/cửa sổ/tủ quần áo* → *Cầu thang tầng trên*).
- **Render nhanh bằng `BLENDER_EEVEE_NEXT` (NVIDIA EGL / Xvfb) + tự fallback sang `CYCLES` GPU:** Phim dài hơn nhưng render nhanh gấp nhiều lần so với Cycles.
- **Đa giọng hội thoại tiếng Việt (`VieNeu-TTS`) + Nhép miệng khớp sóng âm:** 5 vai giọng thật (`Thiện Minh`, `Hải Đăng`, `Ngọc Linh`, `Thanh Bình`, `Trúc Ly`) + hiệu ứng `whisper_reverb` / `distant_echo` + phụ đề đổi màu theo nhân vật.

---

## Chạy Phim 3D 5–6 phút chỉ 1 lệnh trên VPS

```bash
cd /mnt/hdd2/qtech/vps-shorts-factory
git pull
chmod +x *.sh

# Xuất bản 16:9 (YouTube) chạy ngầm trong tmux:
(tmux kill-session -t movie3d 2>/dev/null || true) && tmux new-session -d -s movie3d "cd /mnt/hdd2/qtech/vps-shorts-factory && ./run_3d_movie_pipeline.sh 2>&1 | tee /mnt/hdd2/qtech/movie_3d.log"

# Hoặc xuất bản dọc 9:16 (TikTok / Shorts / FB Reels):
# ASPECT_RATIO=9:16 ./run_3d_movie_pipeline.sh
```

> **Nâng cấp nhân vật về sau:** Chỉ cần thả file `.glb` hoặc `.fbx` vào `blender_3d/models/<role>.glb` (`minh.glb`, `landlady.glb`, `neighbor.glb`, `shadow.glb`).

File phim thành phẩm xuất tại: `shorts_pipeline/output/movie_o_thi_tran_nay_6min_3d.mp4`.
