/** 鍵が合えば null、合わなければ 401 の応答を返す。鍵を設定し忘れたときは誰も通さない */
export function checkKey(req: Request, key: string): Response | null {
  if (!key || req.headers.get("authorization") !== `Bearer ${key}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
