# 2b-everyone：名前を省くと全員を返す

動画の 2 章の後半。前：[`2a-name`](../2a-name/README.md) ／ 次：[`3-days`](../3-days/README.md) ／ [一覧に戻る](../README.md)

- **足すこと**：`.optional()` で、名前を省けるようにする。
- **見る所**：省けることは説明文にも書く。Claude は説明文を読んで、省くかどうかを決める。

## [`2a-name`](../2a-name/README.md) から変わった所

**index.ts**

```diff
@@ -2,6 +2,7 @@
 import { z } from "zod";
 
 const family = { お母さん: "3月14日", お父さん: "9月20日", お兄ちゃん: "1月8日" };
+const names = ["お母さん", "お父さん", "お兄ちゃん"] as const;
 
 const mcp = createMcpHandler(() => {
   const server = new McpServer({ name: "birthday", version: "1.0.0" });
@@ -9,14 +10,16 @@
   server.registerTool(
     "get_birthday",
     {
-      description: "家族の誕生日を返す",
+      description: "家族の誕生日を返す。名前を省くと全員を返す",
       inputSchema: z.object({
-        name: z.enum(["お母さん", "お父さん", "お兄ちゃん"]),
+        name: z.enum(names).optional(),
       }),
     },
-    ({ name }) => ({
-      content: [{ type: "text", text: `${name}は ${family[name]}` }],
-    }),
+    ({ name }) => {
+      const who = name ? [name] : names;
+      const text = who.map((n) => `${n}は ${family[n]}`).join("\n");
+      return { content: [{ type: "text", text }] };
+    },
   );
   return server;
 });
```

## 動かす

このフォルダで起動します。

```bash
deno run --allow-net index.ts
```

別の端末から tool を呼びます。

```bash
npx -y @modelcontextprotocol/inspector@2.13.0 --cli http://localhost:8000 --transport http --method tools/call --tool-name get_birthday
```

返事の `text` は、次のようになります。

```text
お母さんは 3月14日
お父さんは 9月20日
お兄ちゃんは 1月8日
```
