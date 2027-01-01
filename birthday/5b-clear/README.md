# 5b-clear：名前と説明文を直した版

動画の 5 章の後半。前：[`5a-vague`](../5a-vague/README.md) ／ 次：[`6-answer`](../6-answer/README.md) ／ [一覧に戻る](../README.md)

- **足すこと**：2 つの説明文を「何を返すか」に書き直し、`get_family` を `get_family_birthdays` に変える。
- **見る所**：変わったのは名前 1 行と説明文 2 行だけ。関数は同じ。

## [`5a-vague`](../5a-vague/README.md) から変わった所

**index.ts**

```diff
@@ -12,7 +12,7 @@
   server.registerTool(
     "get_person",
     {
-      description: "便利",
+      description: "家族がほしい物を返す",
       inputSchema: z.object({
         name: z.enum(names),
       }),
@@ -23,9 +23,9 @@
   );
 
   server.registerTool(
-    "get_family",
+    "get_family_birthdays",
     {
-      description: "便利",
+      description: "家族の誕生日と、あと何日かを返す。名前を省くと全員を返す",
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
npx -y @modelcontextprotocol/inspector@2.13.0 --cli http://localhost:8000 --transport http --header "Authorization: Bearer sample-key-1234" --method tools/call --tool-name get_family_birthdays --tool-arg name=お兄ちゃん
```

返事の `text` は、次のようになります。

```text
お兄ちゃんは 1月8日（あと13日）
```

日数は、動かした日で変わります。

テストは `deno test` で実行します。
