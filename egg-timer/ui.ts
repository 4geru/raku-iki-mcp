export const html = String.raw`<!DOCTYPE html>
<html lang="ja">
<meta charset="utf-8">
<style>
  :root { color-scheme: light dark; }
  body { margin: 0; padding: 16px; text-align: center; font-family: system-ui, sans-serif; }
  #time { margin: 8px; font-size: 64px; font-weight: 800; }
  button { min-width: 160px; min-height: 48px; font-size: 18px; }
</style>
<div id="title">ゆで卵タイマー</div>
<div id="time">--:--</div>
<button id="start" disabled>開始</button>
<script>
const $ = (id) => document.getElementById(id);
let seconds = 0;

function show(left) {
  $("time").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
}

// tool の結果が届いたら、固さと時間を画面に出す
function setup(data) {
  seconds = data.seconds;
  $("title").textContent = data.firmness + "のゆで卵";
  $("start").disabled = false;
  show(seconds);
}

$("start").onclick = () => {
  $("start").disabled = true;
  const endAt = Date.now() + seconds * 1000;
  const timer = setInterval(() => {
    const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    show(left);
    if (left === 0) {
      clearInterval(timer);
      $("title").textContent = "できあがり！";
    }
  }, 200);
};

// ここから、Claude とのやりとり
const send = (message) => parent.postMessage({ jsonrpc: "2.0", ...message }, "*");

addEventListener("message", ({ source, data }) => {
  if (source !== parent) return;
  if (data.id === 1 && data.result) {
    send({ method: "ui/notifications/initialized" });
    send({ method: "ui/notifications/size-changed", params: { height: document.documentElement.offsetHeight } });
  } else if (data.method === "ui/notifications/tool-result") {
    setup(data.params.structuredContent);
  } else if (data.method && data.id !== undefined) {
    send({ id: data.id, result: {} });
  }
});

send({
  id: 1,
  method: "ui/initialize",
  params: {
    appInfo: { name: "egg-timer", version: "1.0.0" },
    appCapabilities: {},
    protocolVersion: "2026-01-26",
  },
});
</script>
</html>`;
