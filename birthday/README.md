# birthday — TypeScript で作る MCP サーバー

らくといきのハンズオン動画で作った、家族の誕生日を返す MCP サーバーです。章ごとに、その章が終わった時点のコードを置いています。日付はすべて架空です。

**フォルダを開くと、前の段階から変わった行、動かすコマンド、返ってくる文が出ます。** 上から順に「次」をたどると、少しずつ作る様子を追えます。フォルダ名の数字は、動画の章の番号です。

| フォルダ | 章 | できること | 見どころ |
|---|---|---|---|
| [`1-fixed`](1-fixed/README.md) | 1 章 | 決まった文を返す | `registerTool` |
| [`2a-name`](2a-name/README.md) | 2 章の前半 | 名前で 1 人を選ぶ | `z.enum` |
| [`2b-everyone`](2b-everyone/README.md) | 2 章の後半 | 名前を省くと全員を返す | `.optional()` |
| [`3-days`](3-days/README.md) | 3 章 | あと何日かを数える | 日本の日付、テスト |
| [`4-key`](4-key/README.md) | 4 章 | 公開用。鍵が合わないと 401 を返す | `auth.ts` |
| [`5a-vague`](5a-vague/README.md) | 5 章の前半 | 失敗の例。説明文が「便利」だけ | `description` |
| [`5b-clear`](5b-clear/README.md) | 5 章の後半 | 名前と説明文を「何を返すか」に直す | 変わるのは 3 行だけ |
| [`6-answer`](6-answer/README.md) | 6 章 | 練習の答え。誕生月で絞る | `month` |

5 章で足した `get_person` は、章の最後に消します。6 章の練習は `4-key` のコードから始めます。

離れた段階を比べるときは、このフォルダで次のように実行します。

```bash
git diff --no-index 1-fixed/index.ts 4-key/index.ts
```

## 動かす

[Deno 2](https://docs.deno.com/runtime/getting_started/installation/) が必要です。Inspector（`npx`）で確かめるときは Node.js も使います。使う段階のフォルダで実行します。

```bash
cd 1-fixed
deno run --allow-net index.ts
```

4 章から後は、鍵を付けて起動します。

```bash
cd 4-key
BIRTHDAY_MCP_KEY=sample-key-1234 deno run --allow-net --allow-env index.ts
```

`http://localhost:8000` で待ち受けます。別の端末から Claude Code につなぎます。

```bash
# 1-fixed〜3-days
claude mcp add --transport http birthday http://localhost:8000

# 4-key から後
claude mcp add --transport http birthday http://localhost:8000 --header "Authorization: Bearer sample-key-1234"
```

登録済みと出たら、先に `claude mcp remove birthday` を実行します。

テストは、`3-days` から後のフォルダで `deno test` を実行します。

## Supabase に公開する（4 章）

`supabase init` と `supabase functions new birthday` のあと、`4-key` の `index.ts`・`birthday.ts`・`auth.ts`・`deno.json` を `supabase/functions/birthday/` に置きます。

`supabase/config.jsonc` の `verify_jwt` が `false` か確かめます（古い版は `config.toml`。`true` なら `false` に直します）。直すときは行を足さず、もうある行を書き換えます。

```jsonc
"functions": {
  "birthday": {
    "verify_jwt": false
    // ほかの行は省略
  }
}
```

これで Supabase 側の確認は使わず、代わりに `auth.ts` が鍵を確かめます。

```bash
KEY=$(openssl rand -hex 32)
supabase secrets set BIRTHDAY_MCP_KEY="$KEY"
supabase functions deploy birthday --use-api
```

公開の前に確認を聞かれたら、`y` を入れます（Enter だけだと公開されません）。

鍵はコードに書かず、Git やチャットにも貼らないでください。漏れたときは、鍵を作り直して `secrets set` をやり直し、Claude に登録した鍵も入れ替えます。

## 説明文のひな型（5 章）

```text
〔何を返すか〕を返す。〔いつ使うか〕について聞かれたら使う。〔何を返さないか〕は返さない。
```

動画の実験の条件：質問は「お兄ちゃんの誕生日まで、あと何日？」の 1 つ、モデルは Claude Sonnet、2026 年 12 月、毎回新しい会話で 6 回ずつ。説明文が「便利」だけのときは 6 回とも `get_person` も呼ばれ、名前と説明文を直した後は 6 回とも `get_family_birthdays` だけが呼ばれました。別の質問やモデルでは結果が変わることがあります。

## 外部サービスを呼ぶ tool の見本（6 章）

Slack に送る場合の、関数の要点だけです。`token` と `channel` は環境変数から読みます。Slack は失敗したときも本文の `ok: false` で知らせるので、`data.ok` を確かめます。

```ts
async ({ text }) => {
  const res = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ channel, text }),
  });
  const data = await res.json();
  if (!data.ok) return { isError: true, content: [{ type: "text", text: "送れませんでした" }] };
  return { content: [{ type: "text", text: "送りました" }] };
},
```
