# 5a-vague：失敗の例：説明文が「便利」だけ

動画の 5 章の前半。前：[`4-key`](../4-key/README.md) ／ 次：[`5b-clear`](../5b-clear/README.md) ／ [一覧に戻る](../README.md)

- **足すこと**：ほしい物を返す `get_person` を足し、2 つの tool の説明文を「便利」にする。
- **見る所**：どちらを呼べばよいか、説明文から分からない。誕生日だけを聞いても、`get_person` まで呼ばれた。

## [`4-key`](../4-key/README.md) から変わった所

**index.ts**

```diff
@@ -4,14 +4,28 @@
 import { nextBirthday } from "./birthday.ts";
 
 const names = ["お母さん", "お父さん", "お兄ちゃん"] as const;
+const wishes = { お母さん: "花", お父さん: "本", お兄ちゃん: "イヤホン" };
 
 const mcp = createMcpHandler(() => {
   const server = new McpServer({ name: "birthday", version: "1.0.0" });
 
   server.registerTool(
-    "get_birthday",
+    "get_person",
     {
-      description: "家族の誕生日と、あと何日かを返す。名前を省くと全員を返す",
+      description: "便利",
+      inputSchema: z.object({
+        name: z.enum(names),
+      }),
+    },
+    ({ name }) => ({
+      content: [{ type: "text", text: `${name}のほしい物: ${wishes[name]}` }],
+    }),
+  );
+
+  server.registerTool(
+    "get_family",
+    {
+      description: "便利",
       inputSchema: z.object({
         name: z.enum(names).optional(),
       }),
```

## 動かす

このフォルダで起動します。

```bash
BIRTHDAY_MCP_KEY=sample-key-1234 deno run --allow-net --allow-env index.ts
```

別の端末から tool を呼びます。

```bash
npx -y @modelcontextprotocol/inspector@2.13.0 --cli http://localhost:8000 --transport http --header "Authorization: Bearer sample-key-1234" --method tools/call --tool-name get_person --tool-arg name=お兄ちゃん
```

返事の `text` は、次のようになります。

```text
お兄ちゃんのほしい物: イヤホン
```

テストは `deno test` で実行します。
