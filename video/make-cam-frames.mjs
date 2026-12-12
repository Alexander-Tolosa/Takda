// Draws the two test-camera frames that Chromium's fake camera feeds to the app.
// They say plainly that they are test images, so the live report is labelled as one.
import { chromium } from "playwright";
const out = new URL("../footage/cam/", import.meta.url).pathname;
const base = "margin:0;width:1280px;height:960px;font-family:Helvetica,sans-serif;display:flex;";
const frames = {
  before: `<body style="${base}background:#f3f4f5"><div style="width:520px;background:#5b5d66"></div>
    <div style="padding:300px 60px;color:#0b0b0d"><div style="font-size:84px;font-weight:700">Test camera</div>
    <div style="font-size:56px;margin-top:16px">Before photo</div>
    <div style="font-size:34px;color:#5b5d66;margin-top:40px">Playwright · Dec 10 2026<br>For the Takda demo video</div></div></body>`,
  after: `<body style="${base}flex-direction:column;background:#0b0b0d"><div style="flex:2;padding:110px 80px;color:#fff">
    <div style="font-size:84px;font-weight:700">Test camera</div><div style="font-size:56px;margin-top:16px">After photo</div></div>
    <div style="flex:1;background:#e3e4e8;color:#0b0b0d;font-size:34px;padding:120px 80px">Playwright · Dec 10 2026 · for the Takda demo video</div></body>`,
};
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 960 } });
for (const [name, html] of Object.entries(frames)) {
  await page.setContent(html);
  await page.screenshot({ path: `${out}${name}.png` });
}
await browser.close();
