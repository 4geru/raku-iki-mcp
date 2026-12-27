# 3-days：あと何日かを数える

動画の 3 章。前：[`2b-everyone`](../2b-everyone/README.md) ／ 次：[`4-key`](../4-key/README.md) ／ [一覧に戻る](../README.md)

- **足すこと**：日数の計算を `birthday.ts` に分け、テストを付ける。
- **見る所**：サーバーの時計は世界標準時なので、日本の日付に直してから数える。

## [`2b-everyone`](../2b-everyone/README.md) から変わった所

新しいファイル：[`birthday.ts`](birthday.ts)、[`birthday_test.ts`](birthday_test.ts)

**index.ts**

```diff
@@ -1,7 +1,7 @@
 import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
 import { z } from "zod";
+import { nextBirthday } from "./birthday.ts";
 
-const family = { お母さん: "3月14日", お父さん: "9月20日", お兄ちゃん: "1月8日" };
 const names = ["お母さん", "お父さん", "お兄ちゃん"] as const;
 
 const mcp = createMcpHandler(() => {
@@ -10,15 +10,18 @@
   server.registerTool(
     "get_birthday",
     {
-      description: "家族の誕生日を返す。名前を省くと全員を返す",
+      description: "家族の誕生日と、あと何日かを返す。名前を省くと全員を返す",
       inputSchema: z.object({
         name: z.enum(names).optional(),
       }),
     },
     ({ name }) => {
       const who = name ? [name] : names;
-      const text = who.map((n) => `${n}は ${family[n]}`).join("\n");
-      return { content: [{ type: "text", text }] };
+      const lines = who.map((n) => {
+        const { birthday, daysLeft } = nextBirthday(n);
+        return `${n}は ${birthday}（あと${daysLeft}日）`;
+      });
+      return { content: [{ type: "text", text: lines.join("\n") }] };
     },
   );
   return server;
```

## 動かす

このフォルダで起動します。

```bash
deno run --allow-net index.ts
```

別の端末から tool を呼びます。

```bash
npx -y @modelcontextprotocol/inspector@2.13.0 --cli http://localhost:8000 --transport http --method tools/call --tool-name get_birthday --tool-arg name=お兄ちゃん
```

返事の `text` は、次のようになります。

```text
お兄ちゃんは 1月8日（あと13日）
```

日数は、動かした日で変わります。

テストは `deno test` で実行します。
