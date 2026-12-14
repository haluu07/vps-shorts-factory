# VPS Shorts Factory — Bộ Tự Động Hóa Video Shorts 9:16 (Không Phụ Thuộc API Trả Phí)

Thư mục này chỉ chứa **code điều phối + kịch bản mẫu + script cài đặt tự động**, dung lượng siêu nhẹ để anh upload thẳng lên **VPS Linux có GPU NVIDIA**, sau đó VPS sẽ tự kéo toàn bộ repo GitHub mã nguồn mở về chạy.

## Cấu trúc bộ kit
- `bootstrap_vps.sh`: Script cài đặt tự động trên VPS Ubuntu/Debian (tự cài `ffmpeg`, font tiếng Việt, clone GitHub repos, tạo môi trường ảo tách biệt cho từng tool).
- `shorts_pipeline/generate_shorts.py`: Tool dựng hàng loạt Shorts `9:16` (`1080x1920`), hỗ trợ:
  - **Giọng đọc tiếng Việt tự nhiên + Voice Cloning 3–5 giây** (`tts_engine: "vieneu"` qua `VieNeu-TTS`, 48kHz, có ngắt nghỉ tự nhiên; hoặc `"edge_tts"`, `"gtts"`, `"audio"` thu sẵn).
  - **Video chuyển động thật từng cảnh** (`"video": "clip_01.mp4"` sinh từ `WanGP` / `ComfyUI` hoặc clip Roblox có sẵn), tự crop chuẩn `9:16`, lặp mượt khớp đúng thời lượng câu thoại, chỉnh màu kinh dị + rung/flash ở cảnh twist.
  - **Hỗ trợ `DepthFlow`** (`"use_depthflow": true`) tạo chuyển động 3D có chiều sâu từ ảnh tĩnh nếu chưa render AI video.
  - **Phụ đề highlight từng chữ kiểu CapCut** đặt đúng vùng an toàn Shorts (`MarginV=340`).
- `shorts_pipeline/generate_clips_comfyui.py`: Script bắn hàng loạt prompt từ file kịch bản JSON vào server `ComfyUI` trên VPS để sinh clip tự động.
- `shorts_pipeline/sound_design.py`: Tự tạo nhạc nền drone/gió kinh dị, tự giảm nhạc khi đọc (auto-ducking) và chèn SFX (`knock_2`, `knock_3`, `heartbeat`, `stinger`, `creak`, `midnight_chime`).
- `shorts_pipeline/scripts/shorts_o_thi_tran_nay_v2.json`: Kịch bản mẫu 16 cảnh (~1.5–2 phút) chuẩn Shorts `9:16` phong cách *Rô Tới Chơi*.

---

## Cấu hình VPS khuyến nghị (để chạy mượt Wan 2.1/2.2 + VieNeu-TTS)
- **Hệ điều hành:** Ubuntu 22.04 / 24.04 LTS
- **GPU:** NVIDIA **16 GB – 24 GB VRAM** (RTX 3090 / RTX 4090 / L4 / A10G) nếu chạy Wan 2.1 / Wan 2.2 AI Video nhanh hàng loạt; hoặc **8 GB+ VRAM** nếu dùng bản nén GGUF / `DepthFlow`.
- **Ổ cứng trống:** Tối thiểu **60–100 GB** (để chứa checkpoint Wan2.1/2.2 và ComfyUI).

---

## Hướng dẫn triển khai trên VPS (3 bước)

### Bước 1: Upload thư mục `vps_shorts_factory` lên VPS
Từ máy Windows của anh (PowerShell):
```powershell
scp -r "c:\Users\Admin\Downloads\video\vps_shorts_factory" user@IP_VPS:~/
```
*(Hoặc nén `.zip` rồi kéo thả qua WinSCP / FileZilla / SFTP).*

### Bước 2: Chạy cài đặt tự động trên VPS
SSH vào VPS rồi chạy:
```bash
cd ~/vps_shorts_factory
chmod +x bootstrap_vps.sh
./bootstrap_vps.sh
```
Lệnh trên sẽ tự kéo về VPS các repo GitHub:
1. `pnnbao97/VieNeu-TTS` (giọng kể tiếng Việt tự nhiên + nhân bản giọng)
2. `deepbeepmeep/WanGP` (AI tạo video chuyển động thật từ ảnh/prompt: Wan 2.1, Wan 2.2, LTX-Video)
3. `BrokenSource/DepthFlow` (tạo hiệu ứng 3D Parallax từ ảnh)
4. `comfyanonymous/ComfyUI` + `kijai/ComfyUI-WanVideoWrapper` (pipeline sinh ảnh/clip hàng loạt không cần API ngoài)
*(Nếu muốn kéo thêm `F5-TTS-Vietnamese` và `MoneyPrinterTurbo`, chạy: `./bootstrap_vps.sh --with-f5tts --with-mpt`)*

---

## Quy trình tạo hàng loạt Shorts trên VPS (0 đồng API)

1. **Chuẩn bị giọng kể truyền cảm (1 lần duy nhất):**
   - Thu hoặc cắt 1 đoạn audio sạch khoảng **5 giây** giọng kể chuyện trầm ấm (`.wav`) lưu thành `shorts_pipeline/voices/narrator.wav`.
   - Trong file kịch bản `.json`, điền `"tts_engine": "vieneu"` và `"ref_audio": "voices/narrator.wav"`.
2. **Tạo clip chuyển động thật 9:16 cho từng cảnh:**
   - **Cách A (WanGP WebUI):** Chạy `~/vps_shorts_factory/venvs/wangp/bin/python ~/vps_shorts_factory/repos/WanGP/wgp.py --listen --server-port 7860`, lấy các prompt trong trường `visual_prompt` + `motion_prompt` của file JSON để render clip `.mp4` bỏ vào `assets/shorts_o_thi_tran_nay_v2/clip_01.mp4`...
   - **Cách B (Tự động qua ComfyUI):** Chạy ComfyUI (`main.py --listen 0.0.0.0 --port 8188`), export workflow Wan2.1/2.2 dạng API (`workflow_api.json` có placeholder `{{POSITIVE_PROMPT}}`, `{{MOTION_PROMPT}}`, `{{SEED}}`), rồi chạy:
     ```bash
     cd ~/vps_shorts_factory/shorts_pipeline
     ../venvs/shorts/bin/python generate_clips_comfyui.py scripts/shorts_o_thi_tran_nay_v2.json --workflow workflow_api.json
     ```
3. **Xuất hàng loạt video Shorts hoàn chỉnh (Voice + Nhạc nền + SFX + Phụ đề highlight):**
   ```bash
   cd ~/vps_shorts_factory/shorts_pipeline
   ../venvs/shorts/bin/python generate_shorts.py --batch scripts/
   ```
   Video thành phẩm sẽ xuất tự động vào thư mục `shorts_pipeline/output/`.
