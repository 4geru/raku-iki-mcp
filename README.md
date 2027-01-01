# raku-iki-mcp

TypeScript で MCP サーバーを作るハンズオンのコードです。TypeScript が読めて API を作ったことがあり、MCP は初めての人に向けています。家族の名前と日付は架空です。

## 動画

| 動画 | コード |
|---|---|
| [Tools 編](https://youtu.be/1PaPWHeGXT0) | [`birthday/`](birthday/README.md) |
| [Apps 編](https://youtu.be/MVQkgOOvZ3A) | [`egg-timer/`](egg-timer/README.md) |
| [Skills 編](https://youtu.be/EV0xaE6mno4) | [`english/`](english/README.md) |

## フォルダ

| フォルダ | 中身 |
|---|---|
| [`birthday/`](birthday/README.md) | Tools 編の 1〜6 章のコード。フォルダを開くと、前の段階から変わった行が見られる |
| [`egg-timer/`](egg-timer/README.md) | Apps 編のコード。会話の中に出る、ゆで卵タイマー |
| [`egg-timer-test/`](egg-timer-test/README.md) | Apps 編で使う、画面の確認用ページ |
| [`english/`](english/README.md) | Skills 編のコード。英語の答えに単語メモを付ける Skill |
| [`raku-iki/`](raku-iki/README.md) | Tools・Apps・Skills を 1 つのサーバーにまとめた配布用。機能ごとにフォルダを分けている |

`raku-iki/` に入っている機能:

| 種類 | フォルダ（`raku-iki/supabase/functions/raku-iki/` の中） | できること |
|---|---|---|
| Tools | `tools/get_birthday/` | 家族の誕生日と、あと何日かを返す |
| Apps | `apps/start_egg_timer/` | ゆで卵のタイマーを画面に出す |
| Skills | `skills/english-word-notes/` | 英語の質問の答えに、単語メモを付ける |

動かし方は、それぞれのフォルダの README にあります。

## ライセンス

[MIT](LICENSE)
