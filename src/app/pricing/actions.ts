"use server";

import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMembership } from "@/lib/membership";

export async function startCheckout() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims.sub;
    const email = data?.claims.email;

    // ログインしていなければ、ログイン画面へ
    if (!userId) {
        redirect("/login");
    }

    // もう会員なら、二重に申し込ませない
    if ((await getMembership()) === "member") {
        redirect("/articles");
    }

    const customerId = await getOrCreateCustomer(userId, email);

    const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        customer: customerId,
        line_items: [{ price: process.env.STRIPE_PRICE_ID!, quantity: 1 }],
        // Webhook（手順6）で「誰の契約か」を分かるようにする
        client_reference_id: userId,
        subscription_data: {
            metadata: { user_id: userId },
        },
        success_url: `${process.env.SITE_URL}/checkout/success`,
        cancel_url: `${process.env.SITE_URL}/pricing`,
        locale: "ja",
    });

    if (!session.url) {
        throw new Error("決済画面の URL を作れませんでした");
    }

    // Stripe の決済画面へ移動する（try / catch の外に書く）
    redirect(session.url);
}

// Stripe の顧客 ID を返す。まだなければ作って profiles に保存する
async function getOrCreateCustomer(
    userId: string,
    email: string | undefined,
): Promise<string> {
    // 読むのは、ふだんの道具（RLS で自分の行だけ）
    const supabase = await createClient();
    const { data: profile, error } = await supabase
        .from("profiles")
        .select("stripe_customer_id")
        .eq("id", userId)
        .single();

    if (error) {
        throw new Error(`会員情報の取得に失敗しました: ${error.message}`);
    }

    if (profile.stripe_customer_id) {
        return profile.stripe_customer_id;
    }

    // ボタンの二度押しで顧客が2人できないように、同じ鍵（idempotencyKey）を付ける
    const customer = await stripe.customers.create(
        { email, metadata: { user_id: userId } },
        { idempotencyKey: `create-customer-${userId}` },
    );

    // 書くのは、管理者用の道具（会員本人はこの列を書けない）
    const admin = createAdminClient();
    const { error: updateError } = await admin
        .from("profiles")
        .update({ stripe_customer_id: customer.id })
        .eq("id", userId);

    if (updateError) {
        throw new Error(`顧客 ID の保存に失敗しました: ${updateError.message}`);
    }

    return customer.id;
}