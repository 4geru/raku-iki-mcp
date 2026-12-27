import { assert, assertEquals, assertStringIncludes } from "@std/assert";
import { createApp } from "./app.ts";
import { skillMd } from "./skills/english-word-notes/index.ts";
import { daysUntil, todayInJapan } from "./tools/get_birthday/index.ts";

const morning = new Date("2026-12-25T23:00:00Z"); // 日本では 12/26 の朝 8 時
const eggUri = "ui://egg-timer/v1/timer.html";
const skillUri = "skill://english-word-notes/SKILL.md";
const headers = { "content-type": "application/json", accept: "application/json, text/event-stream" };

/** JSON-RPC の要求を 1 つ送る。key はサーバーの鍵、sent は呼ぶ側が送る鍵 */
function send(method: string, params = {}, { key = "", sent = "", extra = {} } = {}) {
  return createApp(key, () => morning)(
    new Request("http://localhost/raku-iki", {
      method: "POST",
      headers: { ...headers, ...(sent ? { authorization: `Bearer ${sent}` } : {}), ...extra },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    }),
  );
}

// 返事は JSON そのままか、SSE の "data: " の行に入っている
const parse = (body: string) => JSON.parse(body.match(/^data: (.*)$/m)?.[1] ?? body);
const rpc = async (method: string, params = {}) => parse(await (await send(method, params)).text());

// MCP 2026-07-28 の形。版と呼ぶ側の情報を、毎回の _meta とヘッダーに入れる
const modern = async (method: string) => {
  const res = await send(method, {
    _meta: {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": { name: "test", version: "1.0.0" },
      "io.modelcontextprotocol/clientCapabilities": {},
    },
  }, { extra: { "mcp-protocol-version": "2026-07-28", "mcp-method": method } });
  return parse(await res.text()).result;
};

const assertAllCapabilities = (capabilities: Record<string, Record<string, unknown>>) => {
  assert(capabilities.tools);
  assert(capabilities.resources);
  assert(capabilities.extensions["io.modelcontextprotocol/skills"]);
};

Deno.test("server/discover（2026-07-28）に、tools・resources・Skills が出る", async () => {
  const result = await modern("server/discover");
  assert(result.supportedVersions.includes("2026-07-28"));
  assertAllCapabilities(result.capabilities);
});

Deno.test("古い initialize でも、tools・resources・Skills が出る", async () => {
  const { result } = await rpc("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "test", version: "1.0.0" },
  });
  assertEquals(result.serverInfo.name, "raku-iki");
  assertAllCapabilities(result.capabilities);
});

Deno.test("tools/list に 2 つの tool が両方出る", async () => {
  const { tools } = (await rpc("tools/list")).result;
  assertEquals(tools.map((t: { name: string }) => t.name), ["get_birthday", "start_egg_timer"]);
  assertEquals(tools[1]._meta.ui.resourceUri, eggUri);
});

const birthday = async (args: object) => (await rpc("tools/call", { name: "get_birthday", arguments: args }));

Deno.test("誕生日: 省くと全員、名前を指定すると 1 人", async () => {
  assertEquals(
    (await birthday({})).result.content[0].text,
    "お母さんは 3月14日（あと78日）\nお父さんは 9月20日（あと268日）\nお兄ちゃんは 1月8日（あと13日）",
  );
  assertEquals((await birthday({ name: "お兄ちゃん" })).result.content[0].text, "お兄ちゃんは 1月8日（あと13日）");
});

Deno.test("誕生日: いない人はエラー", async () => {
  const res = await birthday({ name: "おじいちゃん" });
  assert(res.error || res.result.isError);
});

Deno.test("誕生日: 日本の日付で数える。当日は 0、2/29 は平年なら 3/1", () => {
  assertEquals(daysUntil(1, 8, todayInJapan(morning)), 13);
  assertEquals(daysUntil(1, 8, "2027-01-08"), 0);
  assertEquals(daysUntil(1, 8, "2027-01-09"), 364);
  assertEquals(daysUntil(2, 29, "2027-03-01"), 0);
});

Deno.test("タイマー: 固さごとの秒数が返り、知らない固さは断る", async () => {
  const start = (firmness: string) => rpc("tools/call", { name: "start_egg_timer", arguments: { firmness } });
  for (const [firmness, seconds] of [["とろとろ", 360], ["半熟", 420], ["固ゆで", 600]] as const) {
    const { result } = await start(firmness);
    assertEquals(result.structuredContent, { firmness, seconds });
    assertStringIncludes(result.content[0].text, `${seconds / 60} 分`);
  }
  const bad = await start("かちかち");
  assert(bad.error || bad.result.isError);
});

Deno.test("タイマー: resources/read で、MCP Apps の MIME の HTML が返る", async () => {
  const [content] = (await rpc("resources/read", { uri: eggUri })).result.contents;
  assertEquals(content.mimeType, "text/html;profile=mcp-app");
  assertStringIncludes(content.text, "<!DOCTYPE html>");
  // 外からの読み込みがない（CSP を緩めなくてよい）
  assert(!/(src|href)=|@import|url\(|fetch\(/.test(content.text));
});

Deno.test("resources/list に、画面と Skill の両方が出る", async () => {
  const { resources } = (await rpc("resources/list")).result;
  const uris = resources.map((r: { uri: string }) => r.uri);
  assert(uris.includes(eggUri));
  assert(uris.includes(skillUri));
});

Deno.test("Skills: skills/list・skills/get と、SKILL.md の digest・size が合う", async () => {
  const { skills } = (await rpc("skills/list")).result;
  assertEquals(skills.map((s: { uri: string }) => s.uri), [skillUri]);
  assertEquals(skills[0].frontmatter.name, "english-word-notes");
  const { skill } = (await rpc("skills/get", { uri: skillUri })).result;
  assertEquals(skill, skills[0]);

  const [content] = (await rpc("resources/read", { uri: skillUri })).result.contents;
  assertEquals(content.text, skillMd);
  const bytes = new TextEncoder().encode(content.text);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const file = skill.resources.find((r: { uri: string }) => r.uri === skillUri);
  assertEquals(file.digest, "sha256:" + [...hash].map((b) => b.toString(16).padStart(2, "0")).join(""));
  assertEquals(file.size, bytes.length);
});

Deno.test("鍵を設定しないと、そのまま通る", async () => {
  assertEquals((await send("tools/list")).status, 200);
});

Deno.test("鍵を設定すると、どの要求も、鍵なし・違う鍵は 401、正しい鍵は 200", async () => {
  const key = "test-only";
  for (const method of ["tools/list", "resources/list", "skills/list", "server/discover"]) {
    assertEquals((await send(method, {}, { key })).status, 401);
    assertEquals((await send(method, {}, { key, sent: "wrong" })).status, 401);
  }
  const res = await send("tools/list", {}, { key, sent: key });
  assertEquals(res.status, 200);
  await res.body?.cancel();
  assertEquals((await createApp(key)(new Request("http://localhost/raku-iki"))).status, 401); // GET も断る
});
