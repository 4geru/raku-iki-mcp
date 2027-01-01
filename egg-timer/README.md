# egg-timer（ゆで卵タイマー・MCP Apps）

Claude との会話の中に、押せるタイマーを出す MCP サーバーです。

| ファイル | 中身 |
|---|---|
| `index.ts` | tool と、画面の置き場所 |
| `ui.ts` | 画面の HTML |
| `deno.json` | 使う部品 |

このフォルダで起動します。

```bash
deno run --allow-net index.ts
```

別の端末から tool を呼びます。

```bash
npx @modelcontextprotocol/inspector@2.13.0 --cli http://localhost:8000 --transport http --method tools/call --tool-name start_egg_timer --tool-arg firmness=半熟
```

画面を手元で見るときは、起動したまま [`egg-timer-test/`](../egg-timer-test/README.md) を使います。
