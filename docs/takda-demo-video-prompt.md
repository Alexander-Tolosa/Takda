# Takda backup demo video: prompt for Claude Code

Paste everything below the line into Claude Code, opened at the root of the Takda repo. Run it on Opus 5.5 with effort set to high or max. It follows the tagged format of prompt-motion.com (inputs, direction, structure, build, gotchas, start).

Before you run it:
- Install the skills: `/plugin marketplace add latent-spaces/brag` then `/plugin install brag@brag`, and check HyperFrames with `npx hyperframes doctor` (it needs Node 22+ and FFmpeg on PATH).
- Seed one closed hero report with a real before and after photo. Today the oldest seeded report is still Received with no after photo, so the demo's "here's the clock, stopped" moment has nothing to show.
- Record the phone clips and run this prompt on the morning of Demo Day if you can. Otherwise Theodore should say "Here's the same loop, recorded earlier" instead of "recorded this morning."

---

<context>
You are building the backup video for Takda's live demo at Code 99: CSS Hackathon 2027 (Track 2: Smart Cities and Civic Tech), Team Lrak 5.2. Demo Day is Dec 12, 2026. If the venue network fails during the 3-minute live demo, Theodore plays this video and narrates over it: "Here's the same loop, recorded this morning" (or "recorded earlier" if it was not).

Takda is a public response clock for civic reports in Iloilo City. A resident files a report with a live photo and a map pin, a public clock starts, and the clock stops only when staff close the report with a before and an after photo. The thesis is "the clock that can't be faked." Live site: https://takda-iloilo.vercel.app. Tagline (locked): "Every report gets a clock. The clock stops only with proof."

This video is evidence, not an ad. Judges must be able to trust that every frame shows the real app. Honesty is the product's whole pitch, so the video cannot fake anything.

Use two skills:
- HyperFrames builds, times and renders the main video (deliverable 1).
- /brag owns the story for the short teaser (deliverable 2). Run it as `/brag --full` so it keeps the HyperFrames workflow; on Opus 5.5 plain `/brag` hands off to /brag-slim, which does not use HyperFrames. /brag defaults to a short launch video with music, which suits the teaser and not the backup demo.
</context>

<inputs>
Ask me for these, and check each one exists before you plan anything:
1. footage/resident-file.mp4: a phone screen recording of a resident filing a report on the live site (choose category, live camera photo, pin, submit). Ideally recorded the morning of Demo Day.
2. footage/staff-acknowledge.mp4: a phone screen recording of staff signed in as barangay@takda.test tapping Acknowledge on that new report.
3. footage/staff-close.mp4: a phone screen recording of staff closing the same report with a camera photo, so the pill turns Fixed and the clock freezes.
4. The id of the seeded hero report: a long-running report already closed with a before and an after photo.
5. Today's date, for the on-screen "Recorded on" label.

You capture the desktop footage yourself with Playwright against the live site, at 1920x1080, Chromium, no extensions:
- /board before the new report arrives, then after it appears as Received with its clock running.
- The hero report page: before photo, after photo, stopped clock.
- /board again after the staff close, showing the new report Fixed.
Record real page loads and real scrolling. Never edit the DOM, inject CSS or mock data in these captures.

If any phone clip is missing, stop and tell me which one. Do not recreate it in HTML.
</inputs>

<direction>
Calm, civic, exact. White, black and quiet, so the only colour on screen is a report's status, and the biggest thing after the map is the time a report has waited. The clock is the only drama.

Brand, exactly as the app and the pitch deck use it:
- Colours: background #ffffff, quiet panels #f3f4f5, hairlines #e3e4e8, ink #0b0b0d, secondary text #5b5d66.
- Status colours mean status and nothing else, always with their icon and exact word: Received #a34a00 (inbox icon), Acknowledged #1d54d6 (eye icon), Fixed #0a7350 (badge-check icon). Lucide line icons.
- Type: Figtree only, sentence case. Headings weight 700, letter-spacing -0.015em. Clock digits Figtree 700 with tabular numbers, read as one line like 6d 05h 04m.
- Logo: a clock inside a map pin, ink on light or white on dark, never a status colour. Take it from the repo's design/logo folder. Never stretch, recolour or outline it.
- Motion: ease-out-expo cubic-bezier(0.16, 1, 0.3, 1). Punch-ins and slow push-ins on the real footage, cuts on the action. Digits never roll, spin or count up; a clock shows its real time.

How the footage is framed:
- Phone clips sit in a plain ink phone frame (16px-radius cards, 1px #e3e4e8 border, one soft shadow) on #f3f4f5. Desktop captures sit in a minimal browser frame showing the real URL.
- Overlays only point at what is really on screen: a ring around the pill that changes, a short label, a zoom on the clock. An overlay never shows a value the footage doesn't show.
- Labels are short, sentence case, at most 6 words, bottom-left, and never cover the pill or the clock. Theodore narrates live, so labels are signposts, not a transcript.
- A small persistent corner tag in #5b5d66: "Recorded on takda-iloilo.vercel.app · [date] · sample data".

Banned: recreated or mocked UI, sped-up footage without a "2×" tag, invented numbers, music or voiceover in the backup video, gradients, purple, glows, particles, lens flares, camera shake, RGB split, bouncy easing, crossfades longer than 300 ms, all-caps labels, Inter, Roboto or Arial, rankings or "worst" labels, office or barangay names in any stat, third-party brand logos, stock or AI-generated imagery, political or religious imagery.
</direction>

<structure>
Deliverable 1, the backup demo: 2:40 at 1920x1080. Each part lines up with the live demo script, so Theodore's narration still fits if he switches mid-demo.

| Time | Footage | Label | What the viewer sees |
| --- | --- | --- | --- |
| 0:00–0:06 | Title card on ink | Recorded on the live site | White logo, tagline, URL. A static white clock reading 0d 00h 00m. |
| 0:06–0:44 | resident-file.mp4 in the phone frame | A resident files a report | Category, live photo (punch in on "camera only"), pin, submit. If the real clip runs under 30 seconds from category to submit, add the corner tag "Under 30 seconds · no account"; otherwise use "No account". |
| 0:44–1:04 | /board capture | Received · the clock is running | Push in on the new Received pill and its live clock. |
| 1:04–1:34 | Hero report capture | Proof closes it | Before photo, then after photo, then a zoom on the stopped clock with its Fixed pill. |
| 1:34–2:00 | staff-acknowledge.mp4 beside the /board capture | Two taps: acknowledged | Split screen, phone left and board right. Ring the pill as it turns blue on the board. |
| 2:00–2:30 | staff-close.mp4, then the /board capture | Fixed is a photo | Camera photo, submit, the pill turns green, the clock freezes. Hold 2 seconds on the frozen clock. |
| 2:30–2:40 | End card on white | Every report gets a clock | Tagline, logo, URL, and a QR code to the live site. |

Deliverable 2, the teaser: 20 seconds at 1920x1080 and 1080x1920, made with `/brag --full --tone "calm civic accountability, the clock is the only drama"`. Build it only from the same real footage and captures. Music is allowed here. End on the tagline and URL.
</structure>

<build>
1. Read the repo first: src/app/globals.css, DESIGN.md, design/logo/README.md and the logo SVGs. Take every colour, font and icon from them, not from memory.
2. Capture the desktop footage with Playwright as described in <inputs>, as MP4 at 1920x1080 and 30 fps. Save it to footage/desktop/ with a capture log (URL, time, viewport) in footage/CAPTURE_LOG.md.
3. Probe every clip with ffprobe. Normalise them to 1080p, 30 fps, H.264, yuv420p, with no audio track. Trim only dead time at each end, and tag any segment you speed up with "2×" on screen.
4. Build the backup demo as a HyperFrames composition in video/backup/. Use one composition per row of <structure>, with every timing taken from that table. Use GSAP with the brand easing. Embed Figtree locally, with no network fonts at render.
5. Before the full render, render one still per row and one still at every status change. Look at each still. Fix anything that covers a pill or clock, is hard to read at projector distance (labels at least 36 px at 1080p), or is off brand.
6. Render the backup demo to out/takda-demo-backup.mp4: H.264 high profile, yuv420p, 30 fps, -movflags +faststart, silent, under 150 MB. Also export out/takda-demo-backup-poster.png from the title card.
7. Make the teaser with `/brag --full` and the tone above, pointed at the repo and the live URL. When it plans the story, give it these rules: real footage only, Takda brand rules, no invented claims. Keep its brag-output/ folder, and copy brag.mp4 to out/takda-teaser.mp4 and the vertical cut to out/takda-teaser-vertical.mp4.
8. Check the backup MP4 plays offline in VLC and in a browser, start to end, with no black frames. Report its duration, size and resolution from ffprobe.
9. Write out/README.md: what each file is, where every clip came from (footage file or capture URL and time), and the one line Theodore says when he plays it.
</build>

<gotchas>
- If a status pill animates its colour change, cut on the frame where the new colour has fully settled, not mid-fade.
- The board's clocks tick every second. Never freeze-frame a running clock so it looks stopped, except the clock the app itself stopped.
- Phone screen recordings often have a notification bar, a recording dot or a low battery icon. Crop or mask the status bar; never mask app content.
- Playwright captures can show a cookie or install prompt on first load. Dismiss it before recording starts, never in the edit.
- Leaflet map tiles load late on a cold cache. Warm the page once, then record the second load.
- Credit "© OpenStreetMap contributors" wherever a map is on screen, as the app does.
- A punch-in on a phone clip must stay sharp: never scale footage past 120% of its source resolution.
- Keep the video silent. The room hears Theodore, not a soundtrack.
</gotchas>

<start>
Ask me for the inputs. Then show me a storyboard of the backup demo, one line per row of <structure> with the exact source clip and in/out timecodes. Wait for my yes before rendering. After that, build both deliverables without asking anything else, and give me the files in out/.
</start>
