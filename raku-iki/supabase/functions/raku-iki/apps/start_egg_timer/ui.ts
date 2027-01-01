// 画面の HTML。外から何も読み込まないので、CSP の設定は要らない。
// Supabase にそのまま deploy できるように、.ts の文字列にしている（中でバッククォートと ${ は使わない）
export const html = String.raw`<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ゆで卵タイマー</title>
<style>
  :root { color-scheme: light dark; --bg:#fffaf0; --fg:#2b2113; --sub:#6b5d45; --line:#d9c9a8; --accent:#a84b00; --on:#fff; }
  @media (prefers-color-scheme: dark) { :root { --bg:#1d1a15; --fg:#f7efe0; --sub:#bfb29a; --line:#4a4130; --accent:#ffb454; --on:#2b1700; } }
  /* ホストがテーマを指定したら、そちらを優先する */
  :root[data-theme="light"] { color-scheme: light; --bg:#fffaf0; --fg:#2b2113; --sub:#6b5d45; --line:#d9c9a8; --accent:#a84b00; --on:#fff; }
  :root[data-theme="dark"] { color-scheme: dark; --bg:#1d1a15; --fg:#f7efe0; --sub:#bfb29a; --line:#4a4130; --accent:#ffb454; --on:#2b1700; }
  * { box-sizing: border-box; }
  body { margin:0; padding:16px; background:var(--bg); color:var(--fg); font-family:system-ui,sans-serif; text-align:center; }
  main { max-width:420px; margin:0 auto; }
  h1 { font-size:18px; margin:0 0 12px; }
  .row { display:flex; gap:8px; }
  button { flex:1; min-height:48px; border:2px solid var(--line); border-radius:12px; background:transparent; color:var(--fg); font:inherit; font-weight:700; cursor:pointer; }
  button[aria-pressed="true"], #start { background:var(--accent); border-color:var(--accent); color:var(--on); }
  button:disabled { opacity:.45; cursor:default; }
  button:focus-visible, input:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }
  svg { display:block; width:180px; margin:12px auto 0; }
  #time { font-size:72px; font-weight:800; font-variant-numeric:tabular-nums; line-height:1.15; }
  #status { min-height:3em; margin:0 0 12px; color:var(--sub); line-height:1.5; }
  .done #time { color:var(--accent); }
  .done svg { animation:pop .6s ease-in-out 3; }
  @keyframes pop { 50% { transform:scale(1.08) rotate(-4deg); } }
  label { display:flex; align-items:center; justify-content:center; gap:8px; min-height:44px; margin-top:8px; color:var(--sub); font-size:14px; }
  input { width:20px; height:20px; accent-color:var(--accent); }
  #fastNote { margin:0; padding:6px; border:2px dashed var(--accent); border-radius:8px; font-size:13px; font-weight:700; }
  #fastNote[hidden] { display:none; }
  @media (prefers-reduced-motion: reduce) { .done svg { animation:none; } }
</style>
</head>
<body>
<main>
  <h1>ゆで卵タイマー</h1>
  <div class="row" role="group" aria-label="固さ">
    <button type="button" data-f="とろとろ">とろとろ<br>6分</button>
    <button type="button" data-f="半熟">半熟<br>7分</button>
    <button type="button" data-f="固ゆで">固ゆで<br>10分</button>
  </div>

  <!-- 卵の断面。白身は濃くなり、黄身は外側から固まる -->
  <svg viewBox="0 0 200 240" role="img" aria-label="卵の断面">
    <path d="M100 8C155 8 190 100 190 148C190 204 150 232 100 232S10 204 10 148C10 100 45 8 100 8Z" fill="#c9bfae"/>
    <path id="white" d="M100 18C148 18 180 104 180 148C180 196 144 222 100 222S20 196 20 148C20 104 52 18 100 18Z" fill="#fffdf6"/>
    <circle cx="100" cy="142" r="50" fill="#ffd75e"/>
    <circle id="runny" cx="100" cy="142" r="50" fill="#f28c0f"/>
    <ellipse id="shine" cx="86" cy="128" rx="11" ry="6" fill="#fff" opacity=".6"/>
  </svg>

  <div id="time" role="timer">7:00</div>
  <p id="status" aria-live="polite"></p>
  <div class="row">
    <button type="button" id="start">開始</button>
    <button type="button" id="reset">やり直し</button>
  </div>
  <label><input type="checkbox" id="fast">早送り（確認用・60倍）</label>
  <p id="fastNote" hidden>確認用の早送り中です。実際のゆで時間ではありません</p>
</main>
<script>
"use strict";
const SECONDS = { "とろとろ": 360, "半熟": 420, "固ゆで": 600 };
const $ = (id) => document.getElementById(id);

let firmness = "半熟";
let left = SECONDS[firmness] * 1000; // 残り時間（ミリ秒）
let endAt = 0;                       // 動いている間だけ、終わる時刻が入る
let speed = 1;                       // 早送りのときは 60
let ticker = 0;
let audio = null;

// 残り時間は「終わる時刻 - 今」で計算する。画面が裏に回って setInterval が遅れてもずれない
function remaining() {
  return endAt ? Math.max(0, (endAt - Date.now()) * speed) : left;
}

function render() {
  const ms = remaining();
  if (endAt && ms === 0) return finish();
  const total = SECONDS[firmness] * 1000;
  const sec = Math.ceil(ms / 1000);
  $("time").textContent = Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  drawEgg((total - ms) / 1000);
  const done = ms === 0;
  document.body.classList.toggle("done", done);
  $("start").textContent = endAt ? "一時停止" : ms < total && !done ? "再開" : "開始";
  $("start").disabled = done;
  const text = done ? "できあがり！ 冷水にとって冷やしましょう"
    : endAt ? "ゆでています…"
    : ms < total ? "一時停止中"
    : "お湯が沸騰したら卵を入れて、開始を押します";
  // 同じ文を書き直すと読み上げが繰り返されるので、変わったときだけ
  if ($("status").textContent !== text) $("status").textContent = text;
  for (const b of document.querySelectorAll("[data-f]")) {
    b.setAttribute("aria-pressed", String(b.dataset.f === firmness));
  }
}

// ゆでた秒数から、卵の固まり具合を描く（目安の絵）
function drawEgg(t) {
  $("white").setAttribute("opacity", Math.min(1, 0.15 + t / 300 * 0.85));
  // [秒, とろとろが残る黄身の半径]
  const points = [[0, 50], [360, 40], [420, 28], [600, 0]];
  let r = 0;
  for (let i = 1; i < points.length; i++) {
    const [t0, r0] = points[i - 1];
    const [t1, r1] = points[i];
    if (t <= t1) { r = r0 + (r1 - r0) * (t - t0) / (t1 - t0); break; }
  }
  $("runny").setAttribute("r", r);
  $("shine").setAttribute("opacity", 0.6 * r / 50);
}

function stop() {
  clearInterval(ticker);
  left = remaining();
  endAt = 0;
}

function run() {
  endAt = Date.now() + left / speed;
  ticker = setInterval(render, 100);
}

function finish() {
  clearInterval(ticker);
  left = 0;
  endAt = 0;
  render();
  beep();
}

// Web Audio で「ピピピッ」と鳴らす。audio は開始を押したときに作るので、それより前は鳴らない
function beep() {
  if (!audio) return;
  for (let i = 0; i < 6; i++) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const at = audio.currentTime + i * 0.25 + (i >= 3 ? 0.4 : 0);
    osc.frequency.value = 1320;
    gain.gain.setValueAtTime(0.2, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.18);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.2);
  }
}

function select(f) {
  stop();
  firmness = f;
  left = SECONDS[f] * 1000;
  render();
}

for (const b of document.querySelectorAll("[data-f]")) b.onclick = () => select(b.dataset.f);
$("reset").onclick = () => select(firmness);
$("start").onclick = () => {
  if (window.AudioContext) {
    audio = audio || new AudioContext();
    audio.resume();
  }
  if (endAt) stop(); else run();
  render();
};
$("fast").onchange = () => {
  const running = endAt !== 0;
  if (running) stop();
  speed = $("fast").checked ? 60 : 1;
  $("fastNote").hidden = speed === 1;
  if (running) run();
  render();
};

// ---- ここからホスト（Claude）とのやりとり。postMessage で JSON-RPC を送り合う ----
const send = (message) => parent.postMessage(Object.assign({ jsonrpc: "2.0" }, message), "*");

function applyTheme(context) {
  if (context && context.theme) document.documentElement.dataset.theme = context.theme;
}

// ツールの引数や結果が届いたら、その固さを選ぶ（計っている途中なら変えない）
function receive(data) {
  const f = data && data.firmness;
  if (Object.hasOwn(SECONDS, f) && !endAt && left === SECONDS[firmness] * 1000) select(f);
}

addEventListener("message", (event) => {
  const m = event.data;
  if (event.source !== parent || !m || m.jsonrpc !== "2.0") return;
  if (m.id === 1 && m.result) {
    // 初期化のレスポンスが来たら「準備できた」と伝え、画面の高さも知らせる
    applyTheme(m.result.hostContext);
    send({ method: "ui/notifications/initialized" });
    new ResizeObserver(() => {
      const box = document.documentElement.getBoundingClientRect();
      send({ method: "ui/notifications/size-changed", params: { width: Math.ceil(box.width), height: Math.ceil(box.height) } });
    }).observe(document.documentElement);
  } else if (m.method === "ui/notifications/tool-input") {
    receive(m.params.arguments);
  } else if (m.method === "ui/notifications/tool-result") {
    receive(m.params.structuredContent);
  } else if (m.method === "ui/notifications/host-context-changed") {
    applyTheme(m.params);
  } else if (m.method && m.id !== undefined) {
    // ping と、画面を閉じる前の知らせには空の返事をする
    if (m.method === "ping" || m.method === "ui/resource-teardown") send({ id: m.id, result: {} });
    else send({ id: m.id, error: { code: -32601, message: "Method not found" } });
  }
});

render();
// ホストの中にいるときだけ、初期化する（ブラウザで直接開いても動く）
if (parent !== window) {
  send({ id: 1, method: "ui/initialize", params: { appInfo: { name: "egg-timer", version: "1.0.0" }, appCapabilities: {}, protocolVersion: "2026-01-26" } });
}
</script>
</body>
</html>
`;
