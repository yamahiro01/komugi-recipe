"use server";

import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

export async function openPortal() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims.sub;
    if (!userId) redirect("/login");

    // Stripe の顧客番号は、本人の行から取る（ブラウザからは受け取らない）
    const { data: profile } = await supabase
        .from("profiles")
        .select("stripe_customer_id")
        .eq("id", userId)
        .maybeSingle();
    const customerId = profile?.stripe_customer_id;
    if (!customerId) redirect("/pricing");

    // ポータルの入口を作る。終わったらマイページに戻る
    const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${process.env.SITE_URL}/mypage`,
        locale: "ja",
    });

    redirect(session.url);
}