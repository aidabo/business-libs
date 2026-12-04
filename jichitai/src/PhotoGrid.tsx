"use client";

import { useEffect, useRef, useState } from "react";
import { jstMonthDay } from "./core/calendar";
import { safeHref } from "./core/links";
import { useJichitaiT } from "./contexts/JichitaiContext";

// 行事の写真の升目（見本 jichitai-home.html の「行事の写真」）。
// 紙に貼った写真（白い縁・4:3・影）に行事名と日付。押すと大きく出る。
// JavaScript が無いときは元の写真を別のタブで開く（href はそのまま残す）。
// props だけで描く。data-component は StackPage の部品名。

export interface PhotoGridItem {
  id: string;
  url: string;
  thumbnailUrl?: string | null;
  name?: string | null;
  /** 撮影の日（初めて上げた日時）。 */
  createdAt?: string | null;
}

export interface PhotoGridProps {
  photos: PhotoGridItem[];
  /** 1 枚の説明の既定（名前が無いとき）。 */
  fallbackAlt?: string;
}

const dateText = (value: string | null | undefined, now: Date): string => {
  if (!value) return "";
  const day = jstMonthDay(value);
  if (!day) return "";
  const sameYear = day.year === now.getFullYear();
  return sameYear ? `${day.month + 1}/${day.day}` : `${day.year} ${day.month + 1}/${day.day}`;
};

export default function PhotoGrid({ photos, fallbackAlt }: PhotoGridProps) {
  const t = useJichitaiT();
  const altFallback = fallbackAlt ?? t("jichitai.eventPhotoGrid.alt", "行事の写真");
  const [openPhoto, setOpenPhoto] = useState<PhotoGridItem | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  // 描画のたびに「今」を変えない（同じ日付でも SSR と食い違わないように、初回だけで作る）
  const [now] = useState(() => new Date());

  useEffect(() => {
    if (!openPhoto) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPhoto(null);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [openPhoto]);

  return (
    <>
      <ul data-component="EventPhotoGrid" className="mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {photos.map((photo) => {
          const when = dateText(photo.createdAt, now);
          const href = safeHref(photo.url);
          const src = safeHref(photo.thumbnailUrl || photo.url);
          return (
            <li key={photo.id} className="min-w-0">
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                onClick={(event) => {
                  // 修飾キー付き・中クリックはブラウザの動きに任せる
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                  event.preventDefault();
                  setOpenPhoto(photo);
                }}
                className="block bg-white p-1.5 text-[#1E1B16] no-underline shadow-[4px_4px_0_rgba(30,27,22,0.15)] ring-2 ring-[#1E1B16]"
              >
                {/* 1 枚ずつ遅延で読む（まとめて読まない）。 */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={photo.name || altFallback}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                <span className="flex items-baseline justify-between gap-1.5 px-1 pt-1.5 text-sm">
                  <span className="min-w-0 truncate font-bold">{photo.name || altFallback}</span>
                  {when ? (
                    <time dateTime={photo.createdAt ?? undefined} className="shrink-0 tabular-nums text-[#4B443A]">
                      {when}
                    </time>
                  ) : null}
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      {openPhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={openPhoto.name || altFallback}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(30,27,22,0.86)] p-5"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpenPhoto(null);
          }}
        >
          <button
            ref={closeRef}
            type="button"
            aria-label={t("jichitai.eventPhotoGrid.close", "閉じる")}
            onClick={() => setOpenPhoto(null)}
            className="absolute right-2 top-2 flex min-h-[56px] min-w-[56px] items-center justify-center text-[52px] leading-none text-[#FFFCF3]"
          >
            ×
          </button>
          <figure className="m-0 w-full max-w-[640px] border-[3px] border-solid border-[#1E1B16] bg-[#FFFCF3] p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={safeHref(openPhoto.url)}
              alt={openPhoto.name || altFallback}
              className="block w-full object-contain"
            />
            <figcaption className="pt-2 text-sm">
              {openPhoto.name || altFallback}
              {openPhoto.createdAt ? (
                <span className="ml-3 tabular-nums text-[#4B443A]">{dateText(openPhoto.createdAt, now)}</span>
              ) : null}
            </figcaption>
          </figure>
        </div>
      ) : null}
    </>
  );
}
