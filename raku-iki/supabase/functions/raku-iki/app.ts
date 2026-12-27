import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { registerEggTimer } from "./apps/start_egg_timer/index.ts";
import { checkKey } from "./auth.ts";
import { englishSkill } from "./skills/english-word-notes/index.ts";
import { registerBirthday } from "./tools/get_birthday/index.ts";

export function createApp(key = "", now = () => new Date()) {
  const mcp = createMcpHandler(() => {
    const server = new McpServer(
      { name: "raku-iki", version: "1.0.0" },
      { extensions: [englishSkill] }, // Skills: 英語の単語メモ
    );
    registerBirthday(server, now); // Tools: 家族の誕生日
    registerEggTimer(server); // Apps: ゆで卵タイマー（画面つき）
    return server;
  });

  return (req: Request): Response | Promise<Response> => {
    // 鍵が合わない人には 401 を返す（auth.ts）
    return checkKey(req, key) ?? mcp.fetch(req);
  };
}
