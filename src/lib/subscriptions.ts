import "server-only";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

// subscriptions テーブルに入れる1行の形（Supabase の型から取り出す）
type SubscriptionRow = Database["public"]["Tables"]["subscriptions"]["Insert"];

// Stripe の契約を、DB に入れる1行の形に直す
// 会員番号がない契約は、このサイトのものではないので null を返す
export function toSubscriptionRow(
    subscription: Stripe.Subscription,
    now: Date,
): SubscriptionRow | null {
    // 申し込みのときに預けた会員番号（手順5）
    const userId = subscription.metadata.user_id;
    if (!userId) return null;

    // 1つの契約に商品は1つだけ（レシピ会員）
    const item = subscription.items.data[0];

    return {
        id: subscription.id,
        user_id: userId,
        status: subscription.status,
        price_id: item.price.id,
        current_period_end: new Date(item.current_period_end * 1000).toISOString(),
        // 解約の予約は、cancel_at_period_end か cancel_at のどちらかで届く（API の版による）
        cancel_at_period_end:
            subscription.cancel_at_period_end || subscription.cancel_at !== null,
        updated_at: now.toISOString(),
    };
}

// Stripe から契約の最新の状態を取り直して、subscriptions に上書きする
// お知らせの中身はそのまま使わない（順番が入れ替わったり、2回届いたりするため）
export async function syncSubscription(subscriptionId: string): Promise<void> {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);

    const row = toSubscriptionRow(subscription, new Date());
    if (!row) {
        // このサイトから申し込まれた契約ではないので、何もしない
        console.error("会員番号のない契約です:", subscription.id);
        return;
    }

    const admin = createAdminClient();
    const { error } = await admin.from("subscriptions").upsert(row);

    if (error) {
        throw new Error(`契約の保存に失敗しました: ${error.message}`);
    }
}