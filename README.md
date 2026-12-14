# VPS Shorts Factory — Full Pipeline Tự Động Hóa Shorts 9:16 (Không API Trả Phí)

Kho mã nguồn điều phối chạy trên **VPS Linux có GPU NVIDIA**, tối ưu sẵn cho **GPU 1 (`RTX 2070 8GB Turing`)**: tự sinh clip chuyển động AI / 3D Parallax, tổng hợp giọng kể tiếng Việt tự nhiên (`VieNeu-TTS`), trộn nhạc nền + SFX kinh dị và xuất hàng loạt YouTube Shorts / TikTok `9:16`.

---

## Chạy Full Pipeline chỉ 1 lệnh (trên GPU 1 — RTX 2070)

```bash
git clone https://github.com/haluu07/vps-shorts-factory.git
cd vps-shorts-factory
chmod +x *.sh

# 1 lệnh chạy trọn gói (1 GPU 2070): tự cài nếu chưa cài -> sinh clip AI từng cảnh -> tạo voice -> ghép nhạc + phụ đề CapCut -> xuất MP4
./run_full_pipeline.sh

# Hoặc chạy SONG SONG CẢ 2 GPU (GPU 0 RTX A4000 + GPU 1 RTX 2070 SUPER) nhanh gấp đôi:
./run_dual_gpu_pipeline.sh
```

### Các chế độ chạy của `run_full_pipeline.sh` / `run_dual_gpu_pipeline.sh`
* **Chế độ mặc định (`wan_t2v` — AI Video chuyển động thật bằng `Wan2.1-T2V-1.3B`):**
  ```bash
  ./run_full_pipeline.sh
  # Hoặc chạy 1 kịch bản cụ thể:
  ./run_full_pipeline.sh scripts/shorts_o_thi_tran_nay_v2.json
  ```
* **Chế độ nhanh, nhẹ VRAM (`sdxl_depthflow` — `SDXL-Turbo` + `DepthFlow` 3D Parallax):**
  *(Khuyên dùng nếu GPU 1 đang chạy chung tiến trình khác chỉ còn ~4GB VRAM trống)*
  ```bash
  VISUAL_MODE=sdxl_depthflow ./run_full_pipeline.sh
  ```
* **Chế độ dùng kho clip Roblox quay sẵn (`existing`):**
  ```bash
  VISUAL_MODE=existing ./run_full_pipeline.sh
  ```
* **Chế độ dùng `ComfyUI` headless (bật ComfyUI -> bắn hết cảnh -> tắt ComfyUI giải phóng VRAM -> dựng MP4):**
  ```bash
  VISUAL_MODE=comfyui COMFY_WORKFLOW=/path/to/workflow_api.json ./run_full_pipeline.sh
  ```

> **Mẹo giọng kể truyền cảm (0 đồng API):** Bỏ sẵn 1 file audio sạch khoảng 5 giây giọng kể trầm ấm vào `shorts_pipeline/voices/narrator.wav` — `run_full_pipeline.sh` sẽ tự nhận và clone đúng chất giọng đó cho toàn bộ kịch bản qua `VieNeu-TTS`.

---

## Các script chạy lẻ theo từng công cụ (GPU 1 — RTX 2070)
* `./bootstrap_vps.sh` — cài môi trường & kéo toàn bộ GitHub repos.
* `./run_rtx2070_wangp.sh` — mở WebUI `WanGP` (`--profile 4 --attention sdpa`).
* `./run_rtx2070_comfyui.sh` — mở `ComfyUI` (`--lowvram --force-fp16`).
* `./run_rtx2070_shorts.sh` — chỉ chạy bước dựng video cuối (`generate_shorts.py`).

Xem thêm chi tiết cấu trúc dự án trong [README_VPS.md](./README_VPS.md).
