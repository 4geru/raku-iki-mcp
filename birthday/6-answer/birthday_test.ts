import { assertEquals } from "@std/assert";
import { birthdays, daysUntil, nextBirthday, todayInJapan } from "./birthday.ts";

Deno.test("日本の朝 8 時は、世界標準時で数えると 1 日ずれる", () => {
  const morning = new Date("2026-12-25T23:00:00Z"); // 日本では 12/26 の朝 8 時
  assertEquals(daysUntil(1, 8, morning.toISOString().slice(0, 10)), 14); // 昨日のまま
  assertEquals(todayInJapan(morning), "2026-12-26");
  assertEquals(nextBirthday("お兄ちゃん", morning).daysLeft, 13); // 正しい
});

Deno.test("前日は 1、当日は 0、翌日は来年まで数える", () => {
  assertEquals(daysUntil(1, 8, "2027-01-07"), 1);
  assertEquals(daysUntil(1, 8, "2027-01-08"), 0);
  assertEquals(daysUntil(1, 8, "2027-01-09"), 364);
});

Deno.test("2/29 は、うるう年でない年は 3/1 として数える", () => {
  assertEquals(daysUntil(2, 29, "2028-02-28"), 1); // うるう年
  assertEquals(daysUntil(2, 29, "2028-02-29"), 0);
  assertEquals(daysUntil(2, 29, "2028-03-01"), 365);
  assertEquals(daysUntil(2, 29, "2027-02-28"), 1); // うるう年でない年
  assertEquals(daysUntil(2, 29, "2027-03-01"), 0);
});

Deno.test("条件を省くと近い順の全員、名前と月で絞れる", () => {
  const now = new Date("2026-12-25T00:00:00Z");
  const names = (args: Parameters<typeof birthdays>[0]) => birthdays(args, now).map((p) => p.name);
  assertEquals(names({}), ["お兄ちゃん", "お母さん", "お父さん"]);
  assertEquals(names({ name: "お母さん" }), ["お母さん"]);
  assertEquals(names({ month: 1 }), ["お兄ちゃん"]);
  assertEquals(names({ month: 9 }), ["お父さん"]);
  assertEquals(names({ month: 5 }), []);
  assertEquals(names({ name: "お兄ちゃん", month: 3 }), []);
});
