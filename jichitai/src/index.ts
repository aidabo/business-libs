"use client";

// 自治会の StackPage 部品（見本 jichitai-home.html の部品名）。
// いまは EventLeaflet から切り出しを始めた段階。ほかの部品は Host 側から順に移す。

import EventLeaflet from "./EventLeaflet";

export { EventLeaflet };
export { jstMonthDay } from "./core/calendar";
export type { EventFlyerFields } from "./core/types";

export const JichitaiComponents = {
  EventLeaflet,
};

export const JichitaiDefaultProps = {
  EventLeaflet: {
    title: "どんど焼き",
    url: "/article/sample",
    excerpt: "お正月のかざりを持ってきてください。おもち・たき火・ぜんざい。小雨決行。",
    publishedAt: null,
    flyer: { date: "2027-01-10", endDate: null, time: "10:00〜12:00", place: "丸崎公園", bring: "お正月のかざり", apply: null },
    variant: 0,
    _componentDesc: "component.jichitai.eventLeaflet.desc",
  },
};
