# VPS Shorts Factory — Bộ Tự Động Hóa Video Shorts 9:16 (Không Phụ Thuộc API Trả Phí)

Kho mã nguồn điều phối chạy trên **VPS Linux có GPU NVIDIA**, tự động kéo các repo GitHub mã nguồn mở về VPS và dựng hàng loạt video YouTube Shorts / TikTok `9:16` (`1080x1920`).

## Cài nhanh trên VPS (sau khi clone repo private này)
```bash
git clone https://github.com/haluu07/vps-shorts-factory.git
cd vps-shorts-factory
chmod +x *.sh
./bootstrap_vps.sh
```

## Chạy riêng trên GPU 1 — NVIDIA RTX 2070 (8GB VRAM, Turing)
Các script bên dưới đã ghim sẵn `CUDA_DEVICE_ORDER=PCI_BUS_ID` + `CUDA_VISIBLE_DEVICES=1` và cấu hình tối ưu cho Turing 8GB VRAM (`--attention sdpa`, `--profile 4`, `--force-fp16 --lowvram`):

* **Chạy WanGP (AI Image-to-Video / Text-to-Video):**
  ```bash
  ./run_rtx2070_wangp.sh
  # Nếu GPU 1 trống hoàn toàn (~8GB free), có thể chạy nhanh hơn với:
  PROFILE=3 ./run_rtx2070_wangp.sh
  ```
* **Chạy ComfyUI (headless/UI sinh ảnh & video hàng loạt):**
  ```bash
  ./run_rtx2070_comfyui.sh
  ```
* **Render hàng loạt Shorts 9:16 (VieNeu-TTS + DepthFlow/Clip + Phụ đề CapCut):**
  ```bash
  ./run_rtx2070_shorts.sh
  ```

> **Lưu ý:** Nếu GPU 1 đang bị tiến trình khác chiếm bớt VRAM (ví dụ còn trống ~4.3 GB), giữ nguyên mặc định `PROFILE=4` ở `run_rtx2070_wangp.sh` và `--lowvram` ở `run_rtx2070_comfyui.sh` để không bị tràn VRAM (OOM).

Xem chi tiết quy trình tạo clip & dựng hàng loạt trong [README_VPS.md](./README_VPS.md).
