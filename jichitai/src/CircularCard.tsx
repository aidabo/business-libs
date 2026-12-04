"use client";

import CardCap from "./CardCap";
import { safeHref } from "./core/links";
import { useJichitaiT } from "./contexts/JichitaiContext";

// 回覧・お知らせ・緊急のカード（見本 jichitai-home.html の紙のカード .sheet）。
// 頭に色帯（回覧＝藍・お知らせ＝若草・緊急＝朱）、題名は大きく、下に係の印と「読む」。
// 押すと記事を開き、会員は既読を送る（CircularReadLink）。
// props だけで描く。data-component は StackPage の部品名。

/** 表示の種類（言葉は Provider の t で決める。circular=回覧・notice=お知らせ・urgent=緊急）。 */
export type CircularCardLabel = "circular" | "notice" | "urgent";

// 2026-12-04 より前の保存データは日本語の表示値がそのまま入っている。キーに読み替える。
type LegacyLabel = "回覧" | "お知らせ" | "緊急";
const LEGACY_KEY: Record<LegacyLabel, CircularCardLabel> = {
  回覧: "circular",
  お知らせ: "notice",
  緊急: "urgent",
};

export type CircularCardLabelInput = CircularCardLabel | LegacyLabel;

const LABEL_FALLBACK: Record<CircularCardLabel, string> = {
  circular: "回覧",
  notice: "お知らせ",
  urgent: "緊急",
};

const keyOf = (label: CircularCardLabelInput): CircularCardLabel => LEGACY_KEY[label as LegacyLabel] ?? (label as CircularCardLabel);

export interface CircularCardProps {
  id: string;
  title: string;
  url: string;
  excerpt?: string;
  /** circular / notice / urgent（古い保存値の「回覧」なども受け付ける）。 */
  label: CircularCardLabelInput;
  /** 掲載日（整形済み。「11月28日」など）。 */
  dateText?: string;
  /** 「読む」の言葉（別の言語にするとき）。 */
  readLabel?: string;
  /** 開いたときに呼ぶ（Host は既読の送信を渡す）。 */
  onRead?: (postId: string) => void;
}

const colorOf = (label: CircularCardLabel) =>
  label === "urgent" ? "#C0392B" : label === "notice" ? "#3F7A46" : "#1F4A7C";

export default function CircularCard({ id, title, url, excerpt = "", label, dateText = "", readLabel, onRead }: CircularCardProps) {
  const open = () => onRead?.(id);
  const t = useJichitaiT();
  const key = keyOf(label);
  const color = colorOf(key);
  const labelText = t(`jichitai.circularCard.label.${key}`, LABEL_FALLBACK[key]);
  return (
    <li
      data-component="CircularCard"
      data-post-id={id}
      className="flex min-w-0 flex-col border-2 border-solid border-[#1E1B16] bg-[#FFFCF3] shadow-[6px_6px_0_rgba(30,27,22,0.14)]"
    >
      <CardCap color={color}>{labelText}</CardCap>
      <div className="flex h-full flex-col gap-2 px-4 pb-3 pt-3.5">
        <h3 className="text-xl font-bold leading-snug">
          <a className="underline" href={safeHref(url)} onClick={open}>
            {title}
          </a>
        </h3>
        {dateText ? (
          <p className="text-sm tabular-nums text-[#4B443A]">
            {dateText}
            <span className="ml-3">{t("jichitai.circularCard.allMembers", "全会員")}</span>
          </p>
        ) : null}
        {excerpt ? <p className="text-sm leading-7 text-[#4B443A]">{excerpt}</p> : null}
        <div className="mt-auto flex items-center gap-2 pt-1 text-sm">
          <span
            aria-hidden="true"
            className="border-2 border-solid px-2 text-xs font-bold tracking-widest"
            style={{ borderColor: color, color }}
          >
            {labelText}
          </span>
          <a className="font-bold underline" href={safeHref(url)} onClick={open}>
            {readLabel ?? t("jichitai.circularCard.read", "読む")}
          </a>
        </div>
      </div>
    </li>
  );
}
