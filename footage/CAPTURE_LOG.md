# Capture log

Every clip below is a real recording of https://takda-iloilo.vercel.app in Playwright Chromium (no extensions, no DOM edits, no injected CSS, no mocked data). Phone clips use a 412x915 phone viewport at 2x. The camera is Chromium's fake camera fed with footage/cam/before.png and after.png, which say "Test camera" on them. The location is a fixed Playwright geolocation.

| Clip | URL | Started (UTC) | Device | Notes |
| --- | --- | --- | --- | --- |
| desktop/board-before.mp4 | https://takda-iloilo.vercel.app/board, then Calumpang filter | 2026-12-10T15:44:23.961Z | 1920x1080 Chromium | 19 s |
| resident-file.mp4 | https://takda-iloilo.vercel.app/report then /report/done?id=3c574606-4a88-4ebb-9fa4-60798b8d96a5 | 2026-12-10T15:44:59.729Z | phone 412x915 @2x, test camera (footage/cam/before.png), geolocation 10.6838,122.5372 ±8 m | category tap to send: 16.7 s |
| desktop/board-received.mp4 | https://takda-iloilo.vercel.app/board?barangay=b1a00000-0000-4000-8000-000000000001 | 2026-12-10T15:45:57.956Z | 1920x1080 Chromium | 20.4 s |
| staff-acknowledge.mp4 + desktop/board-ack.mp4 | https://takda-iloilo.vercel.app/staff/reports/3c574606-4a88-4ebb-9fa4-60798b8d96a5 (signed in as barangay@takda.test) and https://takda-iloilo.vercel.app/board?barangay=b1a00000-0000-4000-8000-000000000001 | 2026-12-10T15:46:39.177Z | phone 412x915 @2x; desktop 1920x1080 | recorded together: action tapped at 11.3 s, board reloaded at 16.2 s |
| staff-close.mp4 + desktop/board-close.mp4 | https://takda-iloilo.vercel.app/staff/reports/3c574606-4a88-4ebb-9fa4-60798b8d96a5 (signed in as barangay@takda.test) and https://takda-iloilo.vercel.app/board?barangay=b1a00000-0000-4000-8000-000000000001 | 2026-12-10T15:47:47.882Z | phone 412x915 @2x, test camera (footage/cam/after.png); desktop 1920x1080 | recorded together: action tapped at 21.8 s, board reloaded at 25.9 s |
| ~~desktop/hero.mp4~~ (first take) | https://takda-iloilo.vercel.app/reports/5d82a821-127b-440a-8a0c-5ab34a3b01fb | 2026-12-10T15:48:56.607Z | 1920x1080 Chromium | seeded sample report, fixed 6d 06h after filing; 23.7 s. SUPERSEDED: overwritten by the next row, not in the video |
| desktop/hero.mp4 | https://takda-iloilo.vercel.app/reports/5d82a821-127b-440a-8a0c-5ab34a3b01fb | 2026-12-10T15:52:01.557Z | 1920x1080 Chromium | seeded sample report, fixed 6d 06h after filing; 33.3 s |
