/** 会費の表示に使う純関数と型（Ghost を読む処理は持たない）。 */

export interface DeskFeeRound {
  id: string;
  year: number;
  round: number;
  name: string;
  amount: number | null;
  due_on: string | null;
}

export interface DeskFeePayment {
  id: string;
  round_id: string;
  household_id: string;
  amount: number | null;
  method: string;
  paid_on: string | null;
  band_name: string | null;
  memo: string | null;
  status: string;
  reversal_of: string | null;
  reversed_at: string | null;
}

export interface MemberFeeHousehold {
  id: string;
  name: string;
}

export interface MemberFees {
  ok: boolean;
  isMember: boolean;
  household: MemberFeeHousehold | null;
  rounds: DeskFeeRound[];
  payments: DeskFeePayment[];
}

/** 回ごとの「済」の判定（確定＋取り消しの合計で見る）。 */
export function memberRoundStatus(
  round: Pick<DeskFeeRound, "id" | "amount">,
  payments: DeskFeePayment[],
): { net: number; paid: boolean } {
  const net = payments
    .filter((payment) => payment.round_id === round.id && (payment.status === "confirmed" || payment.status === "reversal"))
    .reduce((sum, payment) => sum + (typeof payment.amount === "number" ? payment.amount : 0), 0);
  const target = typeof round.amount === "number" ? Math.max(round.amount, 0) : null;
  return { net, paid: target === null ? net > 0 : net >= target };
}

export const formatYen = (amount: number | null | undefined): string =>
  typeof amount === "number" && Number.isFinite(amount)
    ? `${new Intl.NumberFormat("ja-JP").format(amount)} 円`
    : "—";
