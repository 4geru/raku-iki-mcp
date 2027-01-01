import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { html } from "./ui.ts";

const uri = "ui://egg-timer/v1/timer.html";
const mimeType = "text/html;profile=mcp-app";
const minutes = { とろとろ: 6, 半熟: 7, 固ゆで: 10 } as const;

const mcp = createMcpHandler(() => {
  const server = new McpServer({ name: "egg-timer", version: "1.0.0" });

  // 1. 画面の HTML を置く
  server.registerResource("egg-timer-ui", uri, { mimeType }, () => ({
    contents: [{ uri, mimeType, text: html }],
  }));

  // 2. tool に、画面の住所を書く
  server.registerTool(
    "start_egg_timer",
    {
      description: "ゆで卵のタイマーを画面に出す。ゆで卵を作りたい、ゆで時間を知りたいと言われたら使う",
      inputSchema: z.object({
        firmness: z.enum(["とろとろ", "半熟", "固ゆで"]).describe("黄身の固さ"),
      }),
      _meta: { ui: { resourceUri: uri } },
    },
    ({ firmness }) => ({
      content: [{ type: "text", text: `${firmness}は、沸騰した湯に入れてから ${minutes[firmness]} 分です` }],
      structuredContent: { firmness, seconds: minutes[firmness] * 60 },
    }),
  );
  return server;
});

Deno.serve((req) => mcp.fetch(req));
