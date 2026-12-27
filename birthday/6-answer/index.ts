import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { checkKey } from "./auth.ts";
import { birthdays } from "./birthday.ts";

const names = ["お母さん", "お父さん", "お兄ちゃん"] as const;

const mcp = createMcpHandler(() => {
  const server = new McpServer({ name: "birthday", version: "1.0.0" });

  server.registerTool(
    "get_birthday",
    {
      description: "家族の誕生日と、あと何日かを返す。条件を省くと全員を近い順に返す",
      inputSchema: z.object({
        name: z.enum(names).optional(),
        month: z.number().int().min(1).max(12).optional().describe("この月が誕生日の人だけに絞る"),
      }),
    },
    (args) => {
      const lines = birthdays(args).map((p) => `${p.name}は ${p.birthday}（あと${p.daysLeft}日）`);
      return { content: [{ type: "text", text: lines.join("\n") || "当てはまる人はいません" }] };
    },
  );
  return server;
});

// 鍵は環境変数で渡す（コードには書かない）
const key = Deno.env.get("BIRTHDAY_MCP_KEY") ?? "";

Deno.serve((req) => checkKey(req, key) ?? mcp.fetch(req));
