// Tools: Claude が呼び出して、答えを受け取る関数
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// 家族の一覧（架空）。本当の日付に替える前に、鍵をかける（README.md）
export const family = {
  お母さん: { month: 3, day: 14 },
  お父さん: { month: 9, day: 20 },
  お兄ちゃん: { month: 1, day: 8 },
};

type Name = keyof typeof family;
const names = Object.keys(family) as [Name, ...Name[]];

/** サーバーの時計は世界標準時なので、日本の日付に直す。例: "2026-12-25" */
export function todayInJapan(now = new Date()): string {
  return now.toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}

/** 今日から次の誕生日までの日数。当日は 0。2/29 は、うるう年でない年は 3/1 として数える */
export function daysUntil(month: number, day: number, today: string): number {
  const [y, m, d] = today.split("-").map(Number);
  const from = Date.UTC(y, m - 1, d);
  let to = Date.UTC(y, month - 1, day);
  if (to < from) to = Date.UTC(y + 1, month - 1, day);
  return (to - from) / 86_400_000;
}

export function registerBirthday(server: McpServer, now = () => new Date()) {
  server.registerTool(
    "get_birthday",
    {
      // Claude はこの説明文を読んで、使うかどうかを決める
      description: "家族の誕生日と、あと何日かを返す。名前を省くと全員を返す。家族の誕生日について聞かれたら使う。",
      inputSchema: z.object({
        name: z.enum(names).optional(),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ name }) => {
      console.log("[tool] get_birthday");
      const lines = (name ? [name] : names).map((n) => {
        const { month, day } = family[n];
        return `${n}は ${month}月${day}日（あと${daysUntil(month, day, todayInJapan(now()))}日）`;
      });
      return { content: [{ type: "text", text: lines.join("\n") }] };
    },
  );
}
