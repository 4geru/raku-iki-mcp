// 確認用のページ（Claude の役をして、ゆで卵タイマーの画面を開く）。先に egg-timer フォルダで deno run --allow-net index.ts を起動しておく
// このフォルダの 1 つ上で、別の端末から: deno run --allow-net egg-timer-test/index.ts → ブラウザで http://localhost:8001 を開く
// ui.ts を直したら、egg-timer を起動し直してからページを再読み込みする（引数: MCP サーバーの URL、このページの番号）
const server = Deno.args[0] ?? "http://127.0.0.1:8000";
const port = Number(Deno.args[1] ?? 8001);

async function rpc(method: string, params: Record<string, unknown> = {}) {
  const res = await fetch(server, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const text = await res.text();
  const body = JSON.parse(text.match(/^data: (.*)$/m)?.[1] ?? text);
  if (body.error) throw new Error(body.error.message);
  return body.result;
}

// tool に書かれた住所から、画面の HTML を読む
async function screen(): Promise<string> {
  const { tools } = await rpc("tools/list");
  const uri = tools.find((t: { name: string }) => t.name === "start_egg_timer")._meta.ui.resourceUri;
  return (await rpc("resources/read", { uri })).contents[0].text;
}

// 親のページ。result は tool の結果
const page = (result: unknown) => `<!DOCTYPE html>
<html lang="ja">
<meta charset="utf-8">
<title>確認用のページ</title>
<style>
  body { margin: 24px; font-family: system-ui, sans-serif; }
  iframe { width: 440px; height: 260px; border: 2px solid #888; border-radius: 8px; }
</style>
<p>確認用のページ（Claude の役）。枠の中が ui.ts の画面です。</p>
<iframe id="screen" sandbox="allow-scripts"></iframe>
<p>画面から届いた知らせ（何も出なければ、初期化が届いていません）</p>
<ol id="log"></ol>
<script>
const result = ${JSON.stringify(result).replaceAll("<", "\\u003c")};
const frame = document.getElementById("screen");
const send = (message) => frame.contentWindow.postMessage({ jsonrpc: "2.0", ...message }, "*");

addEventListener("message", ({ source, data }) => {
  if (source !== frame.contentWindow) return;
  const item = document.createElement("li");
  item.textContent = data.method;
  document.getElementById("log").append(item);

  if (data.method === "ui/initialize") {
    send({ id: data.id, result: { protocolVersion: "2026-01-26", hostInfo: { name: "egg-timer-test", version: "1.0.0" }, hostCapabilities: {}, hostContext: {} } });
  } else if (data.method === "ui/notifications/initialized") {
    send({ method: "ui/notifications/tool-result", params: result }); // 初期化が済んだ画面にだけ、結果を送る
  } else if (data.method === "ui/notifications/size-changed") {
    frame.style.height = data.params.height + "px";
  }
});

frame.src = "/ui"; // 受け取る用意ができてから、画面を読み込む
</script>
</html>`;

const reply = (body: string, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });

Deno.serve({ hostname: "127.0.0.1", port }, async (req) => {
  const path = new URL(req.url).pathname;
  try {
    if (path === "/ui") return reply(await screen());
    if (path === "/") return reply(page(await rpc("tools/call", { name: "start_egg_timer", arguments: { firmness: "半熟" } })));
    return reply("not found", 404);
  } catch (e) {
    console.error(e);
    return reply(`<meta charset="utf-8">egg-timer のサーバー（${server}）から読めません。起動しているか確かめてください。`, 502);
  }
});
