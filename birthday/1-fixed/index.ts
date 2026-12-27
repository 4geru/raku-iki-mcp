import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const mcp = createMcpHandler(() => {
  const server = new McpServer({ name: "birthday", version: "1.0.0" });

  server.registerTool(
    "get_birthday",
    {
      description: "家族の誕生日を返す",
      inputSchema: z.object({}),
    },
    () => ({
      content: [{ type: "text", text: "お兄ちゃんは 1月8日" }],
    }),
  );
  return server;
});

Deno.serve((req) => mcp.fetch(req));
