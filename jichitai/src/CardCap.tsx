import type { ReactNode } from "react";

/** 紙のカードの頭の色帯（回覧＝藍・お知らせ＝若草・緊急＝朱）。 */
export default function CardCap({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div className="px-3 py-[5px] text-sm font-bold tracking-[0.14em] text-[#FFFCF3]" style={{ backgroundColor: color }}>
      {children}
    </div>
  );
}
