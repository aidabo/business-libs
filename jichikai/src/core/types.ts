/** 行事のチラシの欄（Host の reader.ts の EventFlyerFields と同じ形）。 */
export interface EventFlyerFields {
  date: string | null;
  endDate: string | null;
  time: string | null;
  place: string | null;
  bring: string | null;
  apply: string | null;
}
