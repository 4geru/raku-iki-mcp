# 2a-name：名前で 1 人を選ぶ

動画の 2 章の前半。前：[`1-fixed`](../1-fixed/README.md) ／ 次：[`2b-everyone`](../2b-everyone/README.md) ／ [一覧に戻る](../README.md)

- **足すこと**：引数 `name` を足し、`z.enum` で選べる名前を決める。
- **見る所**：一覧に無い名前は、関数が動く前に断られる。

## [`1-fixed`](../1-fixed/README.md) から変わった所

**index.ts**

```diff
@@ -1,6 +1,8 @@
 import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
 import { z } from "zod";
 
+const family = { お母さん: "3月14日", お父さん: "9月20日", お兄ちゃん: "1月8日" };
+
 const mcp = createMcpHandler(() => {
   const server = new McpServer({ name: "birthday", version: "1.0.0" });
 
@@ -8,10 +10,12 @@
     "get_birthday",
     {
       description: "家族の誕生日を返す",
-      inputSchema: z.object({}),
+      inputSchema: z.object({
+        name: z.enum(["お母さん", "お父さん", "お兄ちゃん"]),
+      }),
     },
-    () => ({
-      content: [{ type: "text", text: "お兄ちゃんは 1月8日" }],
+    ({ name }) => ({
+      content: [{ type: "text", text: `${name}は ${family[name]}` }],
     }),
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
お兄ちゃんは 1月8日
```
