import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// 会員として扱う契約の状態（設計書 7章①）
// past_due（支払い失敗）は含めない。trialing（お試し）は今回作らない
const MEMBER_STATUSES = ["active"];

// guest：ログインしていない / free：ログインしているが契約なし / member：会員
export type Membership = "guest" | "free" | "member";

// 契約の状態の一覧から、会員かどうかを決める
// null は「DB から読めなかった」。そのときは会員として扱わない
export function toMembership(statuses: string[] | null): Membership {
    if (statuses === null) {
        return "free";
    }
    return statuses.some((status) => MEMBER_STATUSES.includes(status))
        ? "member"
        : "free";
}

// 記事の本文を読んでよいか。無料記事は誰でも、限定記事は会員だけ
export function canReadArticle(
    isMembersOnly: boolean,
    membership: Membership | null,
): boolean {
    return !isMembersOnly || membership === "member";
}

export const getMembership = cache(async (): Promise<Membership> => {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims.sub;

    if (!userId) {
        return "guest";
    }

    // RLS で、自分の契約しか読めない
    const { data: subscriptions, error } = await supabase
        .from("subscriptions")
        .select("status")
        .eq("user_id", userId);

    // 調べられなかったときは「会員ではない」として扱う
    if (error) {
        console.error("membership error:", error.message);
        return toMembership(null);
    }

    return toMembership(subscriptions.map((row) => row.status));
});