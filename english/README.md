# english（単語メモの Skill・MCP Skills）

英語の質問の答えに「単語メモ」を付ける Skill を、Claude に配る MCP サーバーです。

| ファイル | 中身 |
|---|---|
| `skill.ts` | Skill（SKILL.md の文章） |
| `index.ts` | Skill を配るサーバー |
| `deno.json` | 使う部品 |

このフォルダで起動します。

```bash
deno run --allow-net --allow-env index.ts
```

別の端末から、配っている Skill の一覧を見ます。

```bash
npx @modelcontextprotocol/inspector@2.13.0 --cli http://localhost:8000 --transport http --method skills/list
```

Claude Code につなぎます（2.1.331 以降の対話の画面で使えます）。

```bash
claude mcp add --transport http english http://localhost:8000
```
