"use client";

// 自治会の StackPage 部品（見本 jichitai-home.html の部品名）。
// ページ編集から置く部品だけをここに置く（机の画面など、ページ編集で使わない部品は Host 側）。

import CircularCard from "./CircularCard";
import EventCalendarCard, { type EventCalendarMonth } from "./EventCalendarCard";
import EventLeaflet from "./EventLeaflet";
import FeeStatusCard from "./FeeStatusCard";
import PhotoGrid from "./PhotoGrid";
import type { MemberFees } from "./core/fees";
import { JichitaiProvider } from "./contexts/JichitaiContext";

export { CircularCard, EventLeaflet, EventCalendarCard, FeeStatusCard, PhotoGrid };
export { JichitaiProvider, useJichitaiT, type JichitaiTranslate } from "./contexts/JichitaiContext";
export { jstMonthDay } from "./core/calendar";
export { safeHref } from "./core/links";
export type { EventFlyerFields } from "./core/types";
export type { MemberFees } from "./core/fees";

const MONTHS: EventCalendarMonth[] = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3].map((month) => ({
  month: month - 1,
  year: month >= 4 ? 2026 : 2027,
  label: `${month}月`,
  entries:
    month === 7
      ? [{ id: "sample-bon", date: "2026-07-25", title: "夏祭り" }]
      : month === 12
        ? [{ id: "sample-bousai", date: "2026-12-14", title: "防災訓練" }]
        : month === 1
          ? [{ id: "sample-dondo", date: "2027-01-10", title: "どんど焼き" }]
          : [],
}));

const FEES: MemberFees = {
  ok: true,
  isMember: true,
  household: { id: "sample-household", name: "1-1・山田" },
  rounds: [
    { id: "r1", year: 2026, round: 1, name: "第1回", amount: 3600, due_on: "2026-05-31" },
    { id: "r2", year: 2026, round: 2, name: "第2回", amount: 3600, due_on: "2026-08-31" },
    { id: "r3", year: 2026, round: 3, name: "第3回", amount: 3600, due_on: "2026-12-31" },
  ],
  payments: [
    {
      id: "p1",
      round_id: "r1",
      household_id: "sample-household",
      amount: 3600,
      method: "cash",
      paid_on: "2026-05-10",
      band_name: "1班",
      memo: null,
      status: "confirmed",
      reversal_of: null,
      reversed_at: null,
    },
    {
      id: "p2",
      round_id: "r2",
      household_id: "sample-household",
      amount: 3600,
      method: "transfer",
      paid_on: "2026-08-20",
      band_name: "1班",
      memo: null,
      status: "confirmed",
      reversal_of: null,
      reversed_at: null,
    },
  ],
};

// 使い方（Host 側）:
//   <JichitaiProvider t={(key, fallback) => i18n.t(key) === key ? fallback : i18n.t(key)}>
//     <CircularCard ... />
//   </JichitaiProvider>
export const JichitaiComponents = {
  JichitaiProvider,
  CircularCard,
  EventLeaflet,
  EventCalendar: EventCalendarCard,
  EventPhotoGrid: PhotoGrid,
  FeeStatus: FeeStatusCard,
};

export const JichitaiDefaultProps = {
  CircularCard: {
    id: "sample-circular",
    title: "12月の自治会だより",
    url: "/article/sample",
    excerpt: "年末のごみ収集の日程と、年末年始の当番をお知らせします。",
    label: "circular",
    dateText: "11月28日",
    _componentDesc: "component.jichitai.circularCard.desc",
  },
  EventLeaflet: {
    title: "どんど焼き",
    url: "/article/sample",
    excerpt: "お正月のかざりを持ってきてください。おもち・たき火・ぜんざい。小雨決行。",
    publishedAt: null,
    flyer: { date: "2027-01-10", endDate: null, time: "10:00〜12:00", place: "丸崎公園", bring: "お正月のかざり", apply: null },
    variant: 0,
    _componentDesc: "component.jichitai.eventLeaflet.desc",
  },
  EventCalendar: {
    fiscalYear: 2026,
    months: MONTHS,
    emptyText: "いま公開されている予定はありません。",
    moreHref: "/jichitai/schedule",
    _componentDesc: "component.jichitai.eventCalendar.desc",
  },
  EventPhotoGrid: {
    photos: [
      { id: "sample-photo-1", url: "/default-logo.png", thumbnailUrl: "/default-logo.png", name: "どんど焼き", createdAt: "2027-01-10T00:00:00.000Z" },
      { id: "sample-photo-2", url: "/default-logo.png", thumbnailUrl: "/default-logo.png", name: "夏祭り", createdAt: "2026-07-25T00:00:00.000Z" },
      { id: "sample-photo-3", url: "/default-logo.png", thumbnailUrl: "/default-logo.png", name: "防災訓練", createdAt: "2026-12-14T00:00:00.000Z" },
    ],
    fallbackAlt: "行事の写真",
    _componentDesc: "component.jichitai.eventPhotoGrid.desc",
  },
  FeeStatus: {
    fees: FEES,
    _componentDesc: "component.jichitai.feeStatus.desc",
  },
};
