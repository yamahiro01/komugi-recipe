import type { NextRequest } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { syncSubscription } from "@/lib/subscriptions";

export async function POST(request: NextRequest) {
    // 署名を確かめるには、届いた本文を「そのまま」使う（JSON に変えない）
    const body = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
        return new Response("署名がありません", { status: 400 });
    }

    let event: Stripe.Event;
    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!,
        );
    } catch (error) {
        console.error("Webhook の署名が正しくありません:", error);
        return new Response("署名が正しくありません", { status: 400 });
    }

    switch (event.type) {
        case "checkout.session.completed": {
            const session = event.data.object;
            if (session.mode === "subscription" && typeof session.subscription === "string") {
                await syncSubscription(session.subscription);
            }
            break;
        }
        case "customer.subscription.created":
        case "customer.subscription.updated":
        case "customer.subscription.deleted":
            await syncSubscription(event.data.object.id);
            break;
    }

    // 受け取ったことを Stripe に伝える
    return new Response("ok", { status: 200 });
}