import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const family = { お母さん: "3月14日", お父さん: "9月20日", お兄ちゃん: "1月8日" };

const mcp = createMcpHandler(() => {
  const server = new McpServer({ name: "birthday", version: "1.0.0" });

  server.registerTool(
    "get_birthday",
    {
      description: "家族の誕生日を返す",
      inputSchema: z.object({
        name: z.enum(["お母さん", "お父さん", "お兄ちゃん"]),
      }),
    },
    ({ name }) => ({
      content: [{ type: "text", text: `${name}は ${family[name]}` }],
    }),
  );
  return server;
});

Deno.serve((req) => mcp.fetch(req));
