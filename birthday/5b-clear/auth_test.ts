import { assertEquals } from "@std/assert";
import { checkKey } from "./auth.ts";

const request = (authorization?: string) =>
  new Request("http://localhost", { headers: authorization ? { authorization } : {} });

Deno.test("鍵が合えば通す", () => {
  assertEquals(checkKey(request("Bearer secret"), "secret"), null);
});

Deno.test("鍵がない・違うと 401、鍵の設定忘れでも通さない", () => {
  assertEquals(checkKey(request(), "secret")?.status, 401);
  assertEquals(checkKey(request("Bearer wrong"), "secret")?.status, 401);
  assertEquals(checkKey(request("Bearer "), "")?.status, 401);
});
