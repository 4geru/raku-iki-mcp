import { createApp } from "./app.ts";

// 鍵は Supabase の Secrets に入れる（コードには書かない）
const key = Deno.env.get("RAKU_IKI_MCP_KEY") ?? "";
// 設定し忘れに気づけるように、起動のたびに知らせる
if (!key) console.warn("鍵なしで公開しています。本当の日付に替えるなら RAKU_IKI_MCP_KEY を設定する");

Deno.serve(createApp(key));
