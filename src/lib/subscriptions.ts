import "server-only";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

// Stripe から契約の最新の状態を取り直して、subscriptions に上書きする
// お知らせの中身はそのまま使わない（順番が入れ替わったり、2回届いたりするため）
export async function syncSubscription(subscriptionId: string): Promise<void> {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);

    // 申し込みのときに預けた会員番号（手順5）
    const userId = subscription.metadata.user_id;
    if (!userId) {
        // このサイトから申し込まれた契約ではないので、何もしない
        console.error("会員番号のない契約です:", subscription.id);
        return;
    }

    // 1つの契約に商品は1つだけ（レシピ会員）
    const item = subscription.items.data[0];

    const admin = createAdminClient();
    const { error } = await admin.from("subscriptions").upsert({
        id: subscription.id,
        user_id: userId,
        status: subscription.status,
        price_id: item.price.id,
        current_period_end: new Date(item.current_period_end * 1000).toISOString(),
        // 解約の予約は、cancel_at_period_end か cancel_at のどちらかで届く（API の版による）
        cancel_at_period_end:
            subscription.cancel_at_period_end || subscription.cancel_at !== null,
        updated_at: new Date().toISOString(),
    });

    if (error) {
        throw new Error(`契約の保存に失敗しました: ${error.message}`);
    }
}