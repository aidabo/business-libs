import { jstMonthDay } from "./core/calendar";
import { isSafeHref, safeHref } from "./core/links";
import { useJichitaiT } from "./contexts/JichitaiContext";
import type { EventFlyerFields } from "./core/types";
import SeasonMotif from "./SeasonMotif";

// 行事のチラシ 1 枚（見本 jichitai-home.html の .event）。
// 左に朱の日付の欄、右に挿絵、下に「時間・場所・持ち物」と「申し込む」「くわしく」。
// 日付・時間・場所・持ち物は Post の内部タグ（#日付: など。reader.ts の flyerOf）から。
// 欄が無い記事は、掲載日を「掲載」として出し、表は出さない（行事の日と取り違えない）。

export interface EventLeafletLabels {
  time: string;
  place: string;
  bring: string;
  apply: string;
  details: string;
  /** 日付が無いときに出す「掲載」。 */
  posted: string;
  /** 日付も掲載日も無いときに出す「行事」。 */
  event: string;
}

const DEFAULT_LABELS: EventLeafletLabels = {
  time: "時間",
  place: "場所",
  bring: "持ち物",
  apply: "申し込む",
  details: "くわしく",
  posted: "掲載",
  event: "行事",
};

export interface EventLeafletProps {
  title: string;
  url: string;
  excerpt?: string;
  image?: string | null;
  publishedAt?: string | null;
  flyer?: EventFlyerFields;
  /** 挿絵の種類（写真が無いとき）。 */
  variant?: number;
  /** 表示の言葉（別の言語にするとき。渡さないと日本語）。 */
  labels?: Partial<EventLeafletLabels>;
}

const WEEKDAY = "日月火水木金土";

/** 申し込みの行き先（URL・サイト内のパスだけ。slug などは記事の #apply に落とす）。 */
function applyHref(url: string, apply: string | null | undefined): string {
  if (apply && isSafeHref(apply)) return apply;
  return `${safeHref(url)}#apply`;
}

export default function EventLeaflet({ title, url, excerpt = "", image, publishedAt, flyer, variant = 0, labels }: EventLeafletProps) {
  const t = useJichitaiT();
  const words = {
    time: t("jichitai.eventLeaflet.time", DEFAULT_LABELS.time),
    place: t("jichitai.eventLeaflet.place", DEFAULT_LABELS.place),
    bring: t("jichitai.eventLeaflet.bring", DEFAULT_LABELS.bring),
    apply: t("jichitai.eventLeaflet.apply", DEFAULT_LABELS.apply),
    details: t("jichitai.eventLeaflet.details", DEFAULT_LABELS.details),
    posted: t("jichitai.eventLeaflet.posted", DEFAULT_LABELS.posted),
    event: t("jichitai.eventLeaflet.event", DEFAULT_LABELS.event),
    ...labels,
  };
  const eventDay = flyer?.date ? jstMonthDay(flyer.date) : null;
  const postedDay = publishedAt ? jstMonthDay(publishedAt) : null;
  const rows: Array<[string, string]> = [];
  if (flyer?.time) rows.push([words.time, flyer.time]);
  if (flyer?.place) rows.push([words.place, flyer.place]);
  if (flyer?.bring) rows.push([words.bring, flyer.bring]);

  return (
    <li
      data-component="EventLeaflet"
      className="flex min-w-0 flex-col border-2 border-solid border-[#1E1B16] bg-[#FFFCF3] shadow-[6px_6px_0_rgba(30,27,22,0.14)]"
    >
      <div className="grid grid-cols-[96px_minmax(0,1fr)] items-stretch border-b-2 border-solid border-[#1E1B16]">
        <div className="flex flex-col items-center justify-center bg-[#C0392B] px-1 py-2 text-white">
          {eventDay ? (
            <time dateTime={flyer?.date ?? undefined} className="flex flex-col items-center">
              <span className="text-sm tracking-[0.16em]">{eventDay.month + 1}月</span>
              <span className="text-[2.4rem] leading-none tabular-nums">{eventDay.day}</span>
              <span className="text-sm">{WEEKDAY[eventDay.weekday]}</span>
            </time>
          ) : postedDay ? (
            <span className="flex flex-col items-center">
              <span className="text-xs tracking-widest">{words.posted}</span>
              <span className="text-2xl leading-tight tabular-nums">
                {postedDay.month + 1}/{postedDay.day}
              </span>
            </span>
          ) : (
            <span className="text-sm font-bold tracking-widest">{words.event}</span>
          )}
        </div>
        <div className="flex min-w-0 items-center justify-center bg-gradient-to-b from-[#FBF6EA] to-[#F3EAD6] p-2">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="h-[78px] w-full object-cover" />
          ) : (
            <SeasonMotif variant={variant} className="h-[78px] w-full" />
          )}
        </div>
      </div>

      <div className="flex h-full flex-col gap-1.5 px-4 pb-3.5 pt-3">
        <h3 className="text-xl font-bold leading-snug">
          <a className="underline" href={safeHref(url)}>
            {title}
          </a>
        </h3>
        {rows.length > 0 ? (
          <dl className="grid grid-cols-[3.6em_minmax(0,1fr)] gap-x-2 gap-y-0.5 text-sm">
            {rows.map(([term, value]) => (
              <div key={term} className="contents">
                <dt className="text-[#4B443A]">{term}</dt>
                <dd className="m-0 font-bold text-[#1E1B16]">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {excerpt ? <p className="text-sm leading-7 text-[#4B443A]">{excerpt}</p> : null}
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <a
            className="inline-flex min-h-[48px] items-center rounded-[2px] border-2 border-solid border-[#1F4A7C] bg-[#1F4A7C] px-3.5 py-1.5 text-sm font-bold text-white no-underline"
            href={applyHref(url, flyer?.apply)}
          >
            {words.apply}
          </a>
          <a
            className="inline-flex min-h-[48px] items-center rounded-[2px] border-2 border-solid border-[#1E1B16] bg-[#FFFCF3] px-3.5 py-1.5 text-sm font-bold text-[#1E1B16] no-underline"
            href={safeHref(url)}
          >
            {words.details}
          </a>
        </div>
      </div>
    </li>
  );
}
