# 6-answer：練習の答え：誕生月で絞る

動画の 6 章。前：[`5b-clear`](../5b-clear/README.md) ／ [一覧に戻る](../README.md)

- **足すこと**：引数 `month` を足し、近い順に並べる。
- **見る所**：先に自分で書いてから開く。始まりは `4-key` で、5 章の `get_person` は使わない。

## [`4-key`](../4-key/README.md) から変わった所

**birthday.ts**

```diff
@@ -25,3 +25,11 @@
   const { month, day } = family[name];
   return { name, birthday: `${month}月${day}日`, daysLeft: daysUntil(month, day, todayInJapan(now)) };
 }
+
+/** 名前と月で絞り、近い順に並べる。条件を省くと全員 */
+export function birthdays({ name, month }: { name?: Name; month?: number } = {}, now = new Date()) {
+  return (Object.keys(family) as Name[])
+    .filter((n) => (!name || n === name) && (!month || family[n].month === month))
+    .map((n) => nextBirthday(n, now))
+    .sort((a, b) => a.daysLeft - b.daysLeft);
+}
```

**index.ts**

```diff
@@ -1,7 +1,7 @@
 import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
 import { z } from "zod";
 import { checkKey } from "./auth.ts";
-import { nextBirthday } from "./birthday.ts";
+import { birthdays } from "./birthday.ts";
 
 const names = ["お母さん", "お父さん", "お兄ちゃん"] as const;
 
@@ -11,18 +11,15 @@
   server.registerTool(
     "get_birthday",
     {
-      description: "家族の誕生日と、あと何日かを返す。名前を省くと全員を返す",
+      description: "家族の誕生日と、あと何日かを返す。条件を省くと全員を近い順に返す",
       inputSchema: z.object({
         name: z.enum(names).optional(),
+        month: z.number().int().min(1).max(12).optional().describe("この月が誕生日の人だけに絞る"),
       }),
     },
-    ({ name }) => {
-      const who = name ? [name] : names;
-      const lines = who.map((n) => {
-        const { birthday, daysLeft } = nextBirthday(n);
-        return `${n}は ${birthday}（あと${daysLeft}日）`;
-      });
-      return { content: [{ type: "text", text: lines.join("\n") }] };
+    (args) => {
+      const lines = birthdays(args).map((p) => `${p.name}は ${p.birthday}（あと${p.daysLeft}日）`);
+      return { content: [{ type: "text", text: lines.join("\n") || "当てはまる人はいません" }] };
     },
   );
   return server;
```

<details><summary>birthday_test.ts（テスト）</summary>

```diff
@@ -1,5 +1,5 @@
 import { assertEquals } from "@std/assert";
-import { daysUntil, nextBirthday, todayInJapan } from "./birthday.ts";
+import { birthdays, daysUntil, nextBirthday, todayInJapan } from "./birthday.ts";
 
 Deno.test("日本の朝 8 時は、世界標準時で数えると 1 日ずれる", () => {
   const morning = new Date("2026-12-25T23:00:00Z"); // 日本では 12/26 の朝 8 時
@@ -21,3 +21,14 @@
   assertEquals(daysUntil(2, 29, "2027-02-28"), 1); // うるう年でない年
   assertEquals(daysUntil(2, 29, "2027-03-01"), 0);
 });
+
+Deno.test("条件を省くと近い順の全員、名前と月で絞れる", () => {
+  const now = new Date("2026-12-25T00:00:00Z");
+  const names = (args: Parameters<typeof birthdays>[0]) => birthdays(args, now).map((p) => p.name);
+  assertEquals(names({}), ["お兄ちゃん", "お母さん", "お父さん"]);
+  assertEquals(names({ name: "お母さん" }), ["お母さん"]);
+  assertEquals(names({ month: 1 }), ["お兄ちゃん"]);
+  assertEquals(names({ month: 9 }), ["お父さん"]);
+  assertEquals(names({ month: 5 }), []);
+  assertEquals(names({ name: "お兄ちゃん", month: 3 }), []);
+});
```

</details>

## 動かす

このフォルダで起動します。

```bash
BIRTHDAY_MCP_KEY=sample-key-1234 deno run --allow-net --allow-env index.ts
```

別の端末から tool を呼びます。

```bash
npx -y @modelcontextprotocol/inspector@2.13.0 --cli http://localhost:8000 --transport http --header "Authorization: Bearer sample-key-1234" --method tools/call --tool-name get_birthday --tool-arg month=1
```

返事の `text` は、次のようになります。

```text
お兄ちゃんは 1月8日（あと13日）
```

日数は、動かした日で変わります。

テストは `deno test` で実行します。
