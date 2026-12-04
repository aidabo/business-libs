import { isFestivalMonth, jstMonthDay } from "./core/calendar";
import { safeHref } from "./core/links";
import { useJichitaiT } from "./contexts/JichitaiContext";

// EventCalendar（公開の年間予定）。見本 jichitai-home.html の祭りの帯の「年間の予定」。
// 12 か月（4 月始まり）の紙の帯。行事のある月は朱の枠。データは外から渡す。
// data-component は StackPage の部品名。

export interface EventCalendarMonth {
  month: number;
  year: number | null;
  label: string;
  entries: Array<{ id: string; date: string; title: string }>;
}

export interface EventCalendarCardProps {
  fiscalYear: number;
  months: EventCalendarMonth[];
  /** 空のときの文。 */
  emptyText?: string;
  /** 「年間の予定へ」のリンク先（無ければ出さない）。 */
  moreHref?: string;
}

export default function EventCalendarCard({ fiscalYear, months, emptyText, moreHref }: EventCalendarCardProps) {
  const t = useJichitaiT();
  const hasEntries = months.some((month) => month.entries.length > 0);
  return (
    <article data-component="EventCalendar" className="flex h-full min-w-0 flex-col border-2 border-solid border-[#1E1B16] bg-[#FFFCF3] text-[#1E1B16] shadow-[8px_8px_0_rgba(0,0,0,0.28)]">
      <div className="flex flex-wrap items-baseline gap-2 bg-[#C0392B] px-3.5 py-2 text-sm font-bold tracking-[0.12em] text-white">
        <span>{t("jichitai.eventCalendar.title", "年間の予定")}</span>
        <span className="ml-auto text-xs font-normal tracking-normal opacity-90">
          {t("jichitai.eventCalendar.yearSuffix", "{year} 年度").replace("{year}", String(fiscalYear))}
        </span>
      </div>
      <div className="flex h-full flex-col p-3.5">
        {moreHref ? (
          <div className="mb-2 text-right">
            <a className="text-xs font-bold underline" href={safeHref(moreHref)}>
              {t("jichitai.eventCalendar.more", "年間の予定へ")}
            </a>
          </div>
        ) : null}
        {!hasEntries ? (
          <p className="text-base text-[#4B443A]">{emptyText ?? t("jichitai.eventCalendar.empty", "いま公開されている予定はありません。")}</p>
        ) : (
          <ol className="grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {months.map((month) => {
              const hot = isFestivalMonth(month.entries);
              return (
                <li
                  key={month.month}
                  className={`min-w-0 border border-solid px-2 py-1.5 ${
                    hot ? "border-[#C0392B] bg-[#FFF4ED]" : "border-[#D8CDB8] bg-[#FFFDF7]"
                  }`}
                >
                  <div
                    className={`mb-1 flex items-baseline gap-1 border-b-2 border-solid pb-0.5 font-bold ${
                      hot ? "border-[#C0392B]" : "border-[#1E1B16]"
                    }`}
                  >
                    <span className="text-base">{month.label}</span>
                    {month.year ? <span className="ml-auto text-[10px] font-normal text-[#4B443A]">{month.year}</span> : null}
                  </div>
                  {month.entries.length === 0 ? (
                    <p className="text-xs text-[#9C9282]">—</p>
                  ) : (
                    <ul className="grid list-none gap-0.5 p-0 text-xs leading-snug">
                      {month.entries.map((entry) => {
                        const day = jstMonthDay(entry.date);
                        return (
                          <li key={entry.id} className="flex gap-0.5">
                            <span className="font-bold tabular-nums text-[#C0392B]">{day?.day ?? "—"}</span>
                            <span className="min-w-0">{entry.title}</span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        )}
        <p className="mt-3 text-xs text-[#4B443A]">
          {t("jichitai.eventCalendar.note", "住民向けの行事だけ。理事会・監査などの役員の予定は、役員の机にだけ出します。")}
        </p>
      </div>
    </article>
  );
}
