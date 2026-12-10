import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { stripe } from "@/lib/stripe";
import { syncSubscription } from "@/lib/subscriptions";
import { POST } from "@/app/api/webhooks/stripe/route";

// 台帳係は本物の Stripe と DB に話しかけるので、ここだけ「呼ばれたか」を記録する偽物にする
vi.mock("@/lib/subscriptions", () => ({
    syncSubscription: vi.fn(),
}));

const SECRET = process.env.STRIPE_WEBHOOK_SECRET!;

// Stripe と同じ形のお知らせを作る
function makeEvent(type: string, object: Record<string, unknown>): string {
    return JSON.stringify({ id: "evt_test_1", object: "event", type, data: { object } });
}

// お知らせに印鑑（署名）を押して送る。鍵は、郵便受け（route.ts）と同じテスト用の鍵
function signedRequest(payload: string, secret = SECRET): NextRequest {
    const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
    return new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        body: payload,
        headers: { "stripe-signature": signature },
    });
}

beforeEach(() => {
    vi.mocked(syncSubscription).mockReset();
    // 失敗のテストで出るエラーの表示を静かにする
    vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("署名の確認", () => {
    it("署名がないと 400。台帳係は呼ばれない", async () => {
        const request = new NextRequest("http://localhost:3000/api/webhooks/stripe", {
            method: "POST",
            body: makeEvent("customer.subscription.updated", { id: "sub_1" }),
        });
        const response = await POST(request);
        expect(response.status).toBe(400);
        expect(syncSubscription).not.toHaveBeenCalled();
    });

    it("別の鍵で押した印鑑（ニセのお知らせ）は 400", async () => {
        const payload = makeEvent("customer.subscription.updated", { id: "sub_1" });
        const response = await POST(signedRequest(payload, "whsec_wrong_secret"));
        expect(response.status).toBe(400);
        expect(syncSubscription).not.toHaveBeenCalled();
    });

    it("印鑑を押したあとに中身を書き換えると 400", async () => {
        const payload = makeEvent("customer.subscription.updated", { id: "sub_1" });
        const signature = stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
        const tampered = payload.replace("sub_1", "sub_someone_else");
        const request = new NextRequest("http://localhost:3000/api/webhooks/stripe", {
            method: "POST",
            body: tampered,
            headers: { "stripe-signature": signature },
        });
        const response = await POST(request);
        expect(response.status).toBe(400);
        expect(syncSubscription).not.toHaveBeenCalled();
    });

    it("6分前に押された古い印鑑は 400（使い回しを防ぐ）", async () => {
        const payload = makeEvent("customer.subscription.updated", { id: "sub_1" });
        const sixMinutesAgo = Math.floor(Date.now() / 1000) - 6 * 60;
        const signature = stripe.webhooks.generateTestHeaderString({
            payload,
            secret: SECRET,
            timestamp: sixMinutesAgo,
        });
        const request = new NextRequest("http://localhost:3000/api/webhooks/stripe", {
            method: "POST",
            body: payload,
            headers: { "stripe-signature": signature },
        });
        const response = await POST(request);
        expect(response.status).toBe(400);
        expect(syncSubscription).not.toHaveBeenCalled();
    });
});

describe("お知らせの種類ごとの処理", () => {
    it("申し込み完了（subscription）なら、その契約の番号で台帳係を呼ぶ", async () => {
        const payload = makeEvent("checkout.session.completed", {
            id: "cs_1",
            mode: "subscription",
            subscription: "sub_new",
        });
        const response = await POST(signedRequest(payload));
        expect(response.status).toBe(200);
        expect(syncSubscription).toHaveBeenCalledTimes(1);
        expect(syncSubscription).toHaveBeenCalledWith("sub_new");
    });

    it("申し込み完了でも、1回きりの支払い（payment）なら何もしない", async () => {
        const payload = makeEvent("checkout.session.completed", {
            id: "cs_2",
            mode: "payment",
            subscription: null,
        });
        const response = await POST(signedRequest(payload));
        expect(response.status).toBe(200);
        expect(syncSubscription).not.toHaveBeenCalled();
    });

    it.each([
        "customer.subscription.created",
        "customer.subscription.updated",
        "customer.subscription.deleted",
    ])("%s なら、その契約の番号で台帳係を呼ぶ", async (type) => {
        const response = await POST(signedRequest(makeEvent(type, { id: "sub_abc" })));
        expect(response.status).toBe(200);
        expect(syncSubscription).toHaveBeenCalledWith("sub_abc");
    });

    it("関係ないお知らせ（請求書の支払い）は 200 を返して何もしない", async () => {
        const payload = makeEvent("invoice.paid", { id: "in_1" });
        const response = await POST(signedRequest(payload));
        expect(response.status).toBe(200);
        expect(syncSubscription).not.toHaveBeenCalled();
    });

    it("台帳係が失敗したら 500（Stripe に送り直してもらう）", async () => {
        vi.mocked(syncSubscription).mockRejectedValue(new Error("DB に書けません"));
        const payload = makeEvent("customer.subscription.updated", { id: "sub_abc" });
        const response = await POST(signedRequest(payload));
        expect(response.status).toBe(500);
    });
});