import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const origin = "http://127.0.0.1:8787";
const profile = await mkdtemp(join(tmpdir(), "inntime-browser-"));
const browser = spawn(process.env.CHROME_BIN || "google-chrome", [
  "--headless", "--disable-gpu", "--disable-dev-shm-usage", "--no-first-run",
  "--remote-debugging-port=0", "--remote-debugging-address=127.0.0.1",
  "--user-data-dir=" + profile, "about:blank",
], { stdio: "ignore" });
let launchFailure;
const closed = new Promise((resolve) => {
  browser.once("error", (error) => {
    launchFailure = error;
    resolve();
  });
  browser.once("exit", (code, signal) => {
    launchFailure = new Error("Chromium exited before startup completed (" + (signal ?? code) + ")");
    resolve();
  });
});
let socket;
async function eventually(read, label, attempts = 100) {
  for (let n = 0; n < attempts; n++) {
    const value = await read();
    if (value) return value;
    await delay(100);
  }
  throw new Error("Timed out checking " + label);
}
try {
  // The worker and the disposable database are already running on this runner.
  // Allow up to 30 seconds for a cold launch, but fail promptly if Chrome exits.
  const port = await eventually(async () => {
    if (launchFailure) throw launchFailure;
    const value = await readFile(join(profile, "DevToolsActivePort"), "utf8").catch((error) => {
      if (error.code !== "ENOENT") throw error;
      return "";
    });
    const firstLine = value.split("\n")[0].trim();
    return /^\d+$/.test(firstLine) && Number(firstLine) > 0 && Number(firstLine) <= 65535
      ? firstLine
      : null;
  }, "Chromium startup", 300);
  const pages = await fetch("http://127.0.0.1:" + port + "/json/list").then(r => r.json());
  socket = new WebSocket(pages.find(page => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const response = JSON.parse(data);
    const item = pending.get(response.id);
    if (!item) return;
    pending.delete(response.id);
    clearTimeout(item.timer);
    if (response.error) item.reject(new Error(response.error.message));
    else item.resolve(response.result);
  };
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const messageId = ++id;
    const timer = setTimeout(() => { pending.delete(messageId); reject(new Error("Chromium timed out: " + method)); }, 15000);
    pending.set(messageId, { resolve, reject, timer });
    socket.send(JSON.stringify({ id: messageId, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await call("Runtime.evaluate", { expression, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  for (const width of [320, 390]) {
    await call("Emulation.setDeviceMetricsOverride", { width, height: 740, deviceScaleFactor: 1, mobile: true });
    await call("Page.navigate", { url: origin + "/confidentialite" });
    await eventually(() => evaluate('document.querySelector("article h1")?.textContent'), "privacy content");
    const select = 'document.querySelector("header select")';
    await eventually(() => evaluate(select + '?.getBoundingClientRect().width'), "language selector");
    await eventually(() => evaluate('(()=>{const s=' + select + '; if(!s) return false;s.value="es";s.dispatchEvent(new Event("change",{bubbles:true}));return document.documentElement.lang==="es"})()'), "language switch");
    await call("Page.navigate", { url: origin + "/checkout" });
    await eventually(() => evaluate('document.querySelector("main h1")?.textContent==="Tu carrito está vacío"'), "persisted Spanish checkout");
    assert.equal(await evaluate(`(() => {
      const help = document.querySelector('button[aria-controls="storefront-concierge"]');
      const links = [...document.querySelectorAll("nav.fixed a")];
      if (!help || links.length !== 5) return false;
      const h = help.getBoundingClientRect();
      return h.width >= 44 && h.height >= 44 && h.right <= innerWidth &&
        links.every(link => link.getBoundingClientRect().right <= h.left) &&
        document.elementFromPoint(h.x+h.width/2,h.y+h.height/2)?.closest("button") === help;
    })()`), true, "Help overlaps a navigation action at " + width + "px");
    assert.equal(await evaluate('localStorage.getItem("sucre:analytics")'), null);
    console.log("Mobile checkout, language and help verified at " + width + "px");
  }
} finally {
  socket?.close();
  browser.kill();
  await closed;
  // Chrome can leave renderer/cache children alive briefly after the main process exits.
  // Retry transient Windows/POSIX directory-busy and ENOTEMPTY cleanup errors.
  await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 250 });
}
