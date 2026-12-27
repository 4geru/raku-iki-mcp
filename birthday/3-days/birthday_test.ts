import { assertEquals } from "@std/assert";
import { daysUntil, nextBirthday, todayInJapan } from "./birthday.ts";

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
