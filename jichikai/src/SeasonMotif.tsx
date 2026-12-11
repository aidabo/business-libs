// 行事の挿絵（写真が無い行事に出す）。inline SVG だけ（外部の画像は使わない）。
// 見本の線画に寄せて、板・藍・若草・朱の 4 色に絞る。

export default function SeasonMotif({ variant, className = "" }: { variant: number; className?: string }) {
  if (variant % 3 === 2) {
    // 秋: もみじ
    return (
      <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true" focusable="false">
        <rect width="240" height="180" fill="#FFFCF3" />
        <circle cx="120" cy="86" r="42" fill="#C0392B" opacity="0.9" />
        <path d="M120 44v86M78 86h86M94 60l54 54M148 60l-54 54" stroke="#1E1B16" strokeWidth="3" opacity="0.25" />
      </svg>
    );
  }
  if (variant % 3 === 1) {
    // 冬: 雪の結晶
    return (
      <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true" focusable="false">
        <rect width="240" height="180" fill="#FFFCF3" />
        <g stroke="#1F4A7C" strokeWidth="4" strokeLinecap="round">
          <path d="M120 40v100M75 65l90 50M165 65l-90 50" />
          <path d="M120 52l-10 12M120 52l10 12M120 128l-10-12M120 128l10-12" />
        </g>
      </svg>
    );
  }
  // 春夏: 太陽と丘
  return (
    <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true" focusable="false">
      <rect width="240" height="180" fill="#FFFCF3" />
      <circle cx="176" cy="52" r="26" fill="#C99700" />
      <path d="M0 132c40-28 80-28 120 0s80 28 120 0v48H0Z" fill="#3F7A46" opacity="0.9" />
    </svg>
  );
}
