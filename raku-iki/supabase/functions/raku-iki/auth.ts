/** 通すなら null、断るなら 401 の応答を返す */
export function checkKey(req: Request, key: string): Response | null {
  // 配る日付は架空なので、鍵を設定していなければ誰でも通す
  if (!key) return null;
  if (req.headers.get("authorization") !== `Bearer ${key}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
