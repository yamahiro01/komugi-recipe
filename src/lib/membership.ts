import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// 会員として扱う契約の状態（設計書 7章①）
// past_due（支払い失敗）は含めない。trialing（お試し）は今回作らない
const MEMBER_STATUSES = ["active"];

// guest：ログインしていない / free：ログインしているが契約なし / member：会員
export type Membership = "guest" | "free" | "member";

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
        .select("id")
        .eq("user_id", userId)
        .in("status", MEMBER_STATUSES)
        .limit(1);

    // 調べられなかったときは「会員ではない」として扱う
    if (error) {
        console.error("membership error:", error.message);
        return "free";
    }

    return subscriptions.length > 0 ? "member" : "free";
});