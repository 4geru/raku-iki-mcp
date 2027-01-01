# raku-iki MCP サーバー

MCP の Tools・Apps・Skills を 1 つずつ入れた、Supabase Edge Functions 用のサーバーです。

| 種類 | 中身 | 呼び出す名前 | ファイル |
|---|---|---|---|
| Tools | 家族の誕生日（架空の日付） | `get_birthday` | `tools/get_birthday/` |
| Apps | 画面つきのゆで卵タイマー | `start_egg_timer` | `apps/start_egg_timer/` |
| Skills | 英語の質問に単語メモを付ける Skill | `english-word-notes` | `skills/english-word-notes/` |

ファイルは `supabase/functions/raku-iki/` にあります。1 つの機能につき、フォルダを 1 つ使います。フォルダの名前は、呼び出す名前と同じです。

```text
raku-iki/
├── index.ts                    起動する所
├── app.ts                      3 つを足す所
├── auth.ts                     鍵を確かめる所
├── tools/get_birthday/         index.ts
├── apps/start_egg_timer/       index.ts（tool）・ui.ts（画面）
└── skills/english-word-notes/  index.ts（SKILL.md の中身）
```

機能を増やすときは、同じようにフォルダを作り、`app.ts` に登録の行を足します。

以下のコマンドは、この README があるフォルダで実行します。

## 手元で動かす

Node.js があれば動きます（Deno は `npx` が取ってきます）。

```bash
cd supabase/functions/raku-iki
npx -y deno@2 test
npx -y deno@2 run --allow-net --allow-env index.ts
```

`http://localhost:8000` で待ち受けます。別のポートにするときは、起動の前に `DENO_SERVE_ADDRESS=tcp:127.0.0.1:8131` を付けます。

## Supabase に deploy する

[Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) を入れ、プロジェクトを 1 つ作っておきます。`<project-ref>` は、そのプロジェクトの ID です。

```bash
supabase login
supabase link --project-ref <project-ref>
supabase functions deploy raku-iki
```

CLI の 3.4.0 以降では、deploy の前に確認を聞かれます。`y` を入れてください（Enter だけだと公開されません）。

URL は `https://<project-ref>.supabase.co/functions/v1/raku-iki` です。

初めは鍵がないので、URL を知っている人は誰でも呼べます。入っている日付は架空です。

## Claude につなぐ

1. [コネクタの画面](https://claude.ai/customize/connectors) で「追加」→「カスタムコネクタを追加」を選ぶ
2. 上の URL を入れる
3. サインイン方法が「サインインなし」になっているのを確かめる（鍵をかけたときは下の節）
4. 会話で「お母さんの誕生日まであと何日？」「半熟のゆで卵を作りたい」「elaborate ってどういう意味？」と聞く

Team と Enterprise では、Owner がコネクタを追加します。

Skills は、コネクタを足しても読まれない会話があります（無料プランの会話など）。条件は [Claude の説明](https://claude.com/docs/connectors/building/skills.md) にあります。Tools と Apps の tool は、その場合も使えます。

## Claude Code につなぐ

```bash
claude mcp add --transport http raku-iki https://<project-ref>.supabase.co/functions/v1/raku-iki
claude mcp list
```

手元のサーバーにつなぐときは、URL を `http://localhost:8000` にします。画面を出せない環境では、タイマーは文字の返事だけになります。

## 本当の日付に替える

**先に鍵をかけ、かかったのを確かめてから、日付を書き替えます。**

1. 鍵を作って Supabase に設定する。`echo` で出た値は、パスワード管理ソフトなどに控える

   ```bash
   KEY=$(openssl rand -hex 32)
   supabase secrets set RAKU_IKI_MCP_KEY="$KEY"
   echo "$KEY"
   ```

2. 鍵なしで呼んで、`401` が返るのを確かめる

   ```bash
   npx -y deno@2 eval 'console.log((await fetch("https://<project-ref>.supabase.co/functions/v1/raku-iki", { method: "POST" })).status)'
   ```

3. `tools/get_birthday/index.ts` の `family` を書き替えて、もう一度 `supabase functions deploy raku-iki` を実行する。書き替えたファイルは、公開するリポジトリに push しない。テストは架空の日付を期待しているので、書き替えると失敗する
4. 鍵を付けてつなぎ直す
   - Claude: 追加済みのコネクタは認証の設定を変えられないので、削除して追加し直す。「API key」か「Request headers」で、`Authorization` に `Bearer <鍵>` を送るように設定する（[手順](https://claude.com/docs/connectors/custom/add-unlisted.md)。画面によって項目の名前が違う）
   - Claude Code:

     ```bash
     claude mcp remove raku-iki
     claude mcp add --transport http raku-iki https://<project-ref>.supabase.co/functions/v1/raku-iki --header "Authorization: Bearer $KEY"
     ```

手元で鍵を試すときは、起動の前に `RAKU_IKI_MCP_KEY=<好きな文字列>` を付けます。

## 要らない機能を外す

`app.ts` の 2 行（登録の行と、その `import` の行）を消します。

| 外すもの | 消す行 | あわせて消せるファイル |
|---|---|---|
| Tools | `registerBirthday(server, now);` と `import` | `tools/get_birthday/` |
| Apps | `registerEggTimer(server);` と `import` | `apps/start_egg_timer/` |
| Skills | `{ extensions: [englishSkill] },` と `import` | `skills/english-word-notes/` |

`app_test.ts` は 3 つとも入っている前提なので、外した分のテストも消します。
