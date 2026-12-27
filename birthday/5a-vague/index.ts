import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { checkKey } from "./auth.ts";
import { nextBirthday } from "./birthday.ts";

const names = ["お母さん", "お父さん", "お兄ちゃん"] as const;
const wishes = { お母さん: "花", お父さん: "本", お兄ちゃん: "イヤホン" };

const mcp = createMcpHandler(() => {
  const server = new McpServer({ name: "birthday", version: "1.0.0" });

  server.registerTool(
    "get_person",
    {
      description: "便利",
      inputSchema: z.object({
        name: z.enum(names),
      }),
    },
    ({ name }) => ({
      content: [{ type: "text", text: `${name}のほしい物: ${wishes[name]}` }],
    }),
  );

  server.registerTool(
    "get_family",
    {
      description: "便利",
      inputSchema: z.object({
        name: z.enum(names).optional(),
      }),
    },
    ({ name }) => {
      const who = name ? [name] : names;
      const lines = who.map((n) => {
        const { birthday, daysLeft } = nextBirthday(n);
        return `${n}は ${birthday}（あと${daysLeft}日）`;
      });
      return { content: [{ type: "text", text: lines.join("\n") }] };
    },
  );
  return server;
});

// 鍵は環境変数で渡す（コードには書かない）
const key = Deno.env.get("BIRTHDAY_MCP_KEY") ?? "";

Deno.serve((req) => checkKey(req, key) ?? mcp.fetch(req));
