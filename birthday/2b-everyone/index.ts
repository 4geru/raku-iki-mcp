import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const family = { お母さん: "3月14日", お父さん: "9月20日", お兄ちゃん: "1月8日" };
const names = ["お母さん", "お父さん", "お兄ちゃん"] as const;

const mcp = createMcpHandler(() => {
  const server = new McpServer({ name: "birthday", version: "1.0.0" });

  server.registerTool(
    "get_birthday",
    {
      description: "家族の誕生日を返す。名前を省くと全員を返す",
      inputSchema: z.object({
        name: z.enum(names).optional(),
      }),
    },
    ({ name }) => {
      const who = name ? [name] : names;
      const text = who.map((n) => `${n}は ${family[n]}`).join("\n");
      return { content: [{ type: "text", text }] };
    },
  );
  return server;
});

Deno.serve((req) => mcp.fetch(req));
