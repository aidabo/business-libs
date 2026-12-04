import { formatYen, memberRoundStatus, type MemberFees } from "./core/fees";
import { safeHref } from "./core/links";

// 会費の状況（見本 jichitai-home.html の #fee）。ログインした会員の自分の世帯の分だけ。
// 済/未は「確定＋取り消しの合計」で判定する（memberRoundStatus）。
// 未ログインでは枠の中身を出さない（見本は破線の枠で示している）。
// props だけで描く。data-component は StackPage の部品名。

export default function FeeStatusCard({
  fees,
  signinHref,
}: {
  fees: MemberFees;
  /** 会員ログインの行き先（渡さなければリンクを出さない）。 */
  signinHref?: string;
}) {
  if (!fees.isMember) {
    return (
      <p className="mt-3 text-base leading-8 text-[#4B443A]">
        会費の状況（自分の世帯の支払い）は、ログインした会員だけに表示します。
        {signinHref && safeHref(signinHref) !== "#" ? (
          <a className="ml-2 font-bold underline" href={safeHref(signinHref)}>
            会員ログイン
          </a>
        ) : null}
      </p>
    );
  }
  if (!fees.ok) {
    return <p className="mt-3 text-base leading-8 text-[#4B443A]">会費の状況を読み込めませんでした。時間をおいて開き直してください。</p>;
  }
  if (!fees.household) {
    return <p className="mt-3 text-base leading-8 text-[#4B443A]">世帯がまだ結ばれていません。役員に伝えてください。</p>;
  }

  return (
    <div data-component="FeeStatus" className="mt-3">
      <p className="text-base font-bold">{fees.household.name} の会費</p>
      {fees.rounds.length === 0 ? (
        <p className="mt-2 text-base text-[#4B443A]">まだ会費の回がありません。</p>
      ) : (
        <div className="mt-2 overflow-x-auto border-2 border-solid border-[#1E1B16] bg-[#FFFCF3] px-4 py-2">
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b border-solid border-[#D8CDB8] text-left">
                <th scope="col" className="px-1.5 py-2 font-bold">回</th>
                <th scope="col" className="px-1.5 py-2 font-bold">期日</th>
                <th scope="col" className="px-1.5 py-2 text-right font-bold">金額</th>
                <th scope="col" className="px-1.5 py-2 font-bold">状況</th>
              </tr>
            </thead>
            <tbody>
              {fees.rounds.map((round) => {
                const status = memberRoundStatus(round, fees.payments);
                const remaining = round.amount != null ? round.amount - status.net : 0;
                return (
                  <tr key={round.id} className="border-b border-solid border-[#D8CDB8] last:border-b-0">
                    <td className="px-1.5 py-2">
                      {round.round}回
                      {round.name ? <span className="ml-1 text-[#4B443A]">{round.name}</span> : null}
                    </td>
                    <td className="px-1.5 py-2 text-[#4B443A]">{round.due_on ? `期限 ${round.due_on.slice(0, 10)}` : "—"}</td>
                    <td className="px-1.5 py-2 text-right">
                      {round.amount != null ? formatYen(round.amount) : "金額は未設定"}
                      {status.net > 0 ? <span className="ml-1 text-xs text-[#4B443A]">（入金 {formatYen(status.net)}）</span> : null}
                    </td>
                    <td className="px-1.5 py-2">
                      {status.paid ? (
                        <span className="font-bold text-[#3F7A46]">済</span>
                      ) : (
                        <span className="inline-block border-2 border-solid border-[#C0392B] px-1.5 py-0.5 font-bold text-[#C0392B]">未</span>
                      )}
                      {!status.paid && remaining > 0 ? (
                        <span className="ml-2 text-xs font-bold text-[#C0392B]">残り {formatYen(remaining)}</span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-2 text-sm text-[#4B443A]">集金は班長がうかがいます。済は会計が確かめた分です。</p>
    </div>
  );
}
