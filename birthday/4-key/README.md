# 4-key：公開して、鍵をかける

動画の 4 章。前：[`3-days`](../3-days/README.md) ／ 次：[`5a-vague`](../5a-vague/README.md) ／ [一覧に戻る](../README.md)

- **足すこと**：`auth.ts` で Bearer の鍵を確かめる。合わなければ 401 を返す。
- **見る所**：tool の中身は変わらない。最後の `Deno.serve` の行で、先に鍵を確かめる。

## [`3-days`](../3-days/README.md) から変わった所

新しいファイル：[`auth.ts`](auth.ts)、[`auth_test.ts`](auth_test.ts)

**index.ts**

```diff
@@ -1,5 +1,6 @@
 import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
 import { z } from "zod";
+import { checkKey } from "./auth.ts";
 import { nextBirthday } from "./birthday.ts";
 
 const names = ["お母さん", "お父さん", "お兄ちゃん"] as const;
@@ -27,4 +28,7 @@
   return server;
 });
 
-Deno.serve((req) => mcp.fetch(req));
+// 鍵は環境変数で渡す（コードには書かない）
+const key = Deno.env.get("BIRTHDAY_MCP_KEY") ?? "";
+
+Deno.serve((req) => checkKey(req, key) ?? mcp.fetch(req));
```

## 動かす

このフォルダで起動します。

```bash
BIRTHDAY_MCP_KEY=sample-key-1234 deno run --allow-net --allow-env index.ts
```

別の端末から tool を呼びます。

```bash
npx -y @modelcontextprotocol/inspector@2.13.0 --cli http://localhost:8000 --transport http --header "Authorization: Bearer sample-key-1234" --method tools/call --tool-name get_birthday --tool-arg name=お兄ちゃん
```

返事の `text` は、次のようになります。

```text
お兄ちゃんは 1月8日（あと13日）
```

日数は、動かした日で変わります。

テストは `deno test` で実行します。
