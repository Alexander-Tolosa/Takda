// Staff acknowledge or close the filed report on a phone while the public board records beside it.
// `node record-staff.mjs ack` or `node record-staff.mjs close`. The board is reloaded for real
// after the staff action lands, so the status change on the board is the app's own.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, SITE, PHONE, PHONE_PX, DESKTOP, DESKTOP_PX, fakeCamera, startCast, centre, sleep, log } from "./cast.mjs";

const mode = process.argv[2];
if (!["ack", "close"].includes(mode)) throw new Error("Use: ack | close");
const id = readFileSync(path.join(ROOT, "footage/REPORT_ID"), "utf8").trim();
if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) throw new Error(`footage/REPORT_ID holds "${id}", not a report id. Check the live board.`);
const CALUMPANG = `${SITE}/board?barangay=b1a00000-0000-4000-8000-000000000001`;
const staffUrl = `${SITE}/staff/reports/${id}`;

const phoneBrowser = await chromium.launch({ args: fakeCamera("after") });
const staff = await (await phoneBrowser.newContext({ ...PHONE, permissions: ["camera"] })).newPage();
const boardBrowser = await chromium.launch();
const board = await boardBrowser.newPage(DESKTOP);

// Sign in off camera with the public demo login, then warm both pages.
await staff.goto(`${SITE}/signin`, { waitUntil: "networkidle" });
await staff.locator("#email").fill("barangay@takda.test");
await staff.locator("#password").fill("takda-demo");
await staff.getByRole("button", { name: "Sign in", exact: true }).click();
await staff.waitForURL(/\/staff/, { timeout: 30000 });
await staff.goto(staffUrl, { waitUntil: "networkidle" });
await board.goto(CALUMPANG, { waitUntil: "networkidle" });
await staff.goto("about:blank");

// The app redirects with ?flash=<result> after a staff action, and an error code when it refused.
// Throwing here keeps a failed run out of the capture log.
async function confirmed(expected) {
  await staff.waitForURL(/[?&]flash=/, { timeout: 30000 });
  const got = new URL(staff.url()).searchParams.get("flash");
  if (got !== expected) throw new Error(`Staff ${mode} failed: flash=${got}`);
  await staff.waitForLoadState("networkidle");
}

const t0 = new Date();
const stopBoard = await startCast(board, `footage/desktop/board-${mode}.mp4`, DESKTOP_PX);
const stopStaff = await startCast(staff, mode === "ack" ? "footage/staff-acknowledge.mp4" : "footage/staff-close.mp4", PHONE_PX);
const tStart = Date.now();
await board.goto(CALUMPANG, { waitUntil: "networkidle" });
await staff.goto(staffUrl, { waitUntil: "networkidle" });
await sleep(2000);
let tAction;
if (mode === "ack") {
  const ack = staff.getByRole("button", { name: "Acknowledge" });
  await centre(ack);
  await sleep(800);
  tAction = Date.now();
  await ack.click();
  await confirmed("acknowledged");
} else {
  const take = staff.getByRole("button", { name: "Take a photo" });
  await centre(take);
  await sleep(800);
  await take.click();
  await staff.getByRole("dialog", { name: "Camera" }).waitFor();
  await sleep(2200);
  await staff.getByRole("button", { name: "Take the photo" }).click();
  await sleep(1500);
  const closeBtn = staff.getByRole("button", { name: "Close this report" });
  await centre(closeBtn);
  await sleep(700);
  await closeBtn.click();
  await sleep(1000);
  tAction = Date.now();
  await staff.getByRole("button", { name: "Yes, close this report" }).click();
  await confirmed("fixed");
  await sleep(1500);
}
await sleep(2500);
const tReload = Date.now();
await board.reload({ waitUntil: "networkidle" });
await sleep(mode === "close" ? 7000 : 5000);
const b = await stopBoard();
const s = await stopStaff();
await staff.screenshot({ path: path.join(ROOT, `footage/staff-${mode}-end.png`), fullPage: true });
const sec = (t) => ((t - tStart) / 1000).toFixed(1);
await log(`| ${mode === "ack" ? "staff-acknowledge.mp4" : "staff-close.mp4"} + desktop/board-${mode}.mp4 | ${staffUrl} (signed in as barangay@takda.test) and ${CALUMPANG} | ${t0.toISOString()} | phone 412x915 @2x${mode === "close" ? ", test camera (footage/cam/after.png)" : ""}; desktop 1920x1080 | recorded together: action tapped at ${sec(tAction)} s, board reloaded at ${sec(tReload)} s |`);
console.log(JSON.stringify({ board: b, staff: s, action: sec(tAction), reload: sec(tReload) }));
await phoneBrowser.close();
await boardBrowser.close();
