/** 日付の表示に使う純関数（自治会の部品の共通 core）。 */

export interface JstMonthDay {
  year: number;
  month: number;
  day: number;
  weekday: number;
}

/** JST の年・月（0〜11）・日・曜日。読めなければ null。 */
export function jstMonthDay(value: string): JstMonthDay | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
  // 曜日は JST の年月日から（UTC で組んで曜日だけ見る）
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return { year, month: month - 1, day, weekday };
}

/** 祭りの行事か（題名で見る。月を朱にする・「祭」の印に使う）。 */
const FESTIVAL_TITLE = /祭|盆踊|宵宮|本宮/;
export const isFestivalTitle = (title: string): boolean => FESTIVAL_TITLE.test(title);
export const isFestivalMonth = (entries: Array<{ title: string }>): boolean =>
  entries.some((entry) => isFestivalTitle(entry.title));
