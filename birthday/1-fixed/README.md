# 1-fixed：決まった文を返す tool

動画の 1 章。次：[`2a-name`](../2a-name/README.md) ／ [一覧に戻る](../README.md)

- **足すこと**：`registerTool` で tool を 1 つ作り、決まった文を返す。
- **見る所**：引数はまだ無い。`description` と、`content` を返す関数の 2 か所を見る。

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
お兄ちゃんは 1月8日
```
