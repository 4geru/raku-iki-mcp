// Apps: Tool に画面（HTML）をひも付けて、会話の中に出す
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { html } from "./ui.ts";

// 固さごとのゆで時間（分）。沸騰した湯に入れてから数える
const minutes = { とろとろ: 6, 半熟: 7, 固ゆで: 10 } as const;

// 画面の住所。ui:// で始める。ホスト（Claude）は HTML を覚えるので、直したら v2、v3 と変える
const uri = "ui://egg-timer/v1/timer.html";
// MCP Apps の画面だと伝える MIME タイプ
const mimeType = "text/html;profile=mcp-app";

export function registerEggTimer(server: McpServer) {
  // 1. 画面（HTML）をリソースとして置く
  server.registerResource("egg-timer-ui", uri, { mimeType }, () => ({
    contents: [{ uri, mimeType, text: html }],
  }));

  // 2. ツールを作り、_meta.ui.resourceUri で画面とひも付ける
  server.registerTool(
    "start_egg_timer",
    {
      description: "ゆで卵のタイマーを画面に出す。ゆで卵を作りたい、ゆで時間を知りたいと言われたら使う。",
      inputSchema: z.object({
        firmness: z.enum(["とろとろ", "半熟", "固ゆで"]).describe("黄身の固さ"),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
      // "ui/resourceUri" は古い書き方。古いホストのために両方書く
      _meta: { ui: { resourceUri: uri }, "ui/resourceUri": uri },
    },
    ({ firmness }) => {
      const seconds = minutes[firmness] * 60;
      console.log("[tool] start_egg_timer", firmness);
      return {
        // 文字の返事。画面を出せないクライアントでも意味が通るように、時間を入れる
        content: [{
          type: "text",
          text: `${firmness}のゆで卵は、沸騰した湯に入れてから ${minutes[firmness]} 分です。ゆで上がったら冷水で冷やします。画面がある場合は「開始」を押すと時間を計れます。`,
        }],
        // 画面に渡すデータ
        structuredContent: { firmness, seconds },
      };
    },
  );
}
