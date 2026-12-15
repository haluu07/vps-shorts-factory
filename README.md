# VPS Shorts Factory (v4 Blender 3D Movie Engine)

Hệ thống tự động sản xuất **phim ngắn hoạt hình 3D kinh dị (9:16)** chuẩn TikTok / YouTube Shorts / FB Reels — **100% mã nguồn mở, chạy ngay trên VPS GPU NVIDIA (0 đồng API)**:
- **Phim 3D thật bằng Blender 4.2 LTS Headless:** Nhân vật có khung xương đi bộ, khựng lại, quay đầu, đóng sập cửa gỗ, gạt chốt khóa sắt, bước ra từ cửa tầng trên, ánh đèn đường sương mù nhấp nháy và bóng đen vươn tay phía sau lưng — **không lặp động tác, không méo mặt, 100% đồng nhất bối cảnh từ đầu tới cuối**.
- **Đa giọng hội thoại tiếng Việt (`VieNeu-TTS`) + Nhép miệng khớp lời nói:** Dẫn chuyện (`Thiện Minh`), Nhân vật chính (`Hải Đăng`), Bà chủ trọ (`Ngọc Linh` + `whisper_reverb`), Tiếng gọi ngoài ngõ (`Trúc Ly` + `distant_echo`), tự động tính sóng âm để mấp máy môi 3D và chớp mắt tự nhiên.
- **Nhạc nền, SFX & Phụ đề CapCut:** Tự động mix BGM kinh dị + tiếng bước/gõ cửa/chốt khóa + phụ đề đổi màu theo nhân vật đang nói.

---

## Chạy Phim 3D chỉ 1 lệnh trên VPS (GPU 1 — RTX 2070 SUPER)

```bash
cd /mnt/hdd2/qtech/vps-shorts-factory
git pull
chmod +x *.sh

# Chạy full phim 3D (tự tải Blender 4.2 ~330MB ở lần đầu, rồi render phim hoàn chỉnh):
./run_3d_movie_pipeline.sh
```

### Tùy chọn nhanh
* **Render siêu nhanh bằng EEVEE-Next (~1–3 phút/phim):**
  ```bash
  BLENDER_ENGINE=EEVEE ./run_3d_movie_pipeline.sh
  ```
* **Chạy trên GPU 0 (`RTX A4000`):**
  ```bash
  GPU_ID=0 ./run_3d_movie_pipeline.sh
  ```
* **Chạy hàng loạt nhiều kịch bản phim 3D (`scripts/*_3d_movie.json`):**
  ```bash
  ./run_3d_movie_pipeline.sh --batch scripts/
  ```

File phim thành phẩm xuất tại: `shorts_pipeline/output/shorts_o_thi_tran_nay_3d_movie.mp4`.

*(Các chế độ ảnh AI 2.5D cũ vẫn được giữ nguyên trong `run_full_pipeline.sh` và `run_dual_gpu_pipeline.sh` nếu cần).*
