# egg-timer-test（画面の確認用ページ）

Claude の役をして、`egg-timer` の画面を手元のブラウザで開くページです。

1. `egg-timer` フォルダで `deno run --allow-net index.ts` を実行する
2. 別の端末で、このフォルダから `deno run --allow-net index.ts` を実行する
3. ブラウザで http://localhost:8001 を開く

`7:00` が出れば、画面に結果が届いています。`ui.ts` の最後にある `send({ id: 1, method: "ui/initialize", … })` を消して起動し直すと、`--:--` のままになります。
