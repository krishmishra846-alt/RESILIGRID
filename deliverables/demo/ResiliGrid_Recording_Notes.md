# ResiliGrid — Recording & Production Notes

## Application & Backend Setup
- **Live Production Frontend:** `https://resiligrid.vercel.app`
- **Live Production Backend:** `https://resiligrid-api.vercel.app`
- **Local Development:**
  - Backend: `cd backend; .\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000`
  - Frontend: `cd frontend; npm run dev`

## Verified Backend Simulation Values (Default Synthetic Scenario)
Captured directly from `POST /api/simulate` for `community_centre` + `cloudy` + `8 kWp` solar + `16 kWh` battery + `18:00–21:00` outage:
- **Critical-Load Service Ratio:** Optimized `100.0%` | Baseline `74.95%` (rounded `75.0%`)
- **Total Grid Import:** Optimized `18.04 kWh` | Baseline `4.93 kWh`
- **Illustrative Grid Cost:** Optimized `₹125.08` | Baseline `₹38.49`
- **Total Unserved Energy:** Optimized `0.20 kWh` (`0.00` critical) | Baseline `13.00 kWh` (`5.20` critical, `7.80` non-critical)
- **Battery SOC at Outage Start (`18:00`):** Optimized `99.2%` | Baseline `15.0%`
- **Energy Balance Max Residual:** `4.44e-16 kW` (Baseline), `8.88e-16 kW` (Optimized)

## Production Pipeline
1. **Browser Capture:** Playwright driving Google Chrome (`1920×1080`, WebGL enabled, clean full-viewport presentation without DevTools or tabs) interacting with the live ResiliGrid application.
2. **Voiceover Synthesis:** `edge-tts` (`en-US-AndrewNeural`) generating natural-paced per-scene English narration segments so every scene is timed to the exact audio duration.
3. **Subtitles & Title Cards:** Pillow-generated light-theme title/closing cards (`1920×1080`) + synchronized `.srt` subtitles + subtle on-screen concept callouts.
4. **Video Assembly:** `ffmpeg` (`imageio-ffmpeg`) encoding H.264 MP4 (`1920×1080`, `30 FPS`, `yuv420p`, stereo AAC audio) with burned-in readable subtitles and saved alongside standalone `.srt` and `.png` thumbnail.
