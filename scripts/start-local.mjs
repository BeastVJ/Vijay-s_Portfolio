import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const cwd = fileURLToPath(new URL("../", import.meta.url));
const url = "http://127.0.0.1:3000/";

async function ready() {
  try {
    const r = await fetch(url, {signal: AbortSignal.timeout(5000), redirect:"error"});
    return r.ok && (await r.text()).includes("BeastVJ OS");
  } catch { return false; }
}
function show() {
  console.log("Portfolio ready at " + url);
  if (process.platform === "win32" && !process.argv.includes("--no-browser"))
    spawn("explorer.exe", [url], {stdio:"ignore"}).on("error", () => console.log("Open " + url));
}
if (await ready()) {
  show();
} else {
  console.log("Starting BeastVJ OS. Keep this terminal open while you browse.");
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next","dev","--webpack","--hostname","127.0.0.1","--port","3000"], {cwd,stdio:"inherit"});
  let stopped = false;
  server.on("exit", code => {
    stopped = true;
    process.exitCode = code ?? 0;
  });
  for (let attempt = 0; !stopped && attempt < 60; attempt++) {
    await delay(1000);
    if (!stopped && await ready()) { show(); break; }
    if (attempt === 59) console.error("Could not verify the home page. Check the server output above.");
  }
}
