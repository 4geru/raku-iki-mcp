// 家族の一覧（架空）
export const family = {
  お母さん: { month: 3, day: 14 },
  お父さん: { month: 9, day: 20 },
  お兄ちゃん: { month: 1, day: 8 },
};

export type Name = keyof typeof family;

/** サーバーの時計は世界標準時なので、日本の日付に直す。例: "2026-12-25" */
export function todayInJapan(now = new Date()): string {
  return now.toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}

/** 今日から次の誕生日までの日数。当日は 0。2/29 は、うるう年でない年は 3/1 として数える */
export function daysUntil(month: number, day: number, today: string): number {
  const [y, m, d] = today.split("-").map(Number);
  const from = Date.UTC(y, m - 1, d);
  let to = Date.UTC(y, month - 1, day);
  if (to < from) to = Date.UTC(y + 1, month - 1, day);
  return (to - from) / 86_400_000;
}

export function nextBirthday(name: Name, now = new Date()) {
  const { month, day } = family[name];
  return { name, birthday: `${month}月${day}日`, daysLeft: daysUntil(month, day, todayInJapan(now)) };
}

/** 名前と月で絞り、近い順に並べる。条件を省くと全員 */
export function birthdays({ name, month }: { name?: Name; month?: number } = {}, now = new Date()) {
  return (Object.keys(family) as Name[])
    .filter((n) => (!name || n === name) && (!month || family[n].month === month))
    .map((n) => nextBirthday(n, now))
    .sort((a, b) => a.daysLeft - b.daysLeft);
}
