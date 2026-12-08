import { describe, it, expect } from "vitest";
import type Stripe from "stripe";
import { toSubscriptionRow } from "@/lib/subscriptions";

// テスト用の Stripe の契約。使う項目だけを本物と同じ形で作り、変えたいところだけ上書きする
function makeSubscription(overrides: {
    status?: Stripe.Subscription.Status;
    metadata?: Record<string, string>;
    cancel_at_period_end?: boolean;
    cancel_at?: number | null;
}): Stripe.Subscription {
    return {
        id: "sub_test_123",
        status: overrides.status ?? "active",
        metadata: overrides.metadata ?? { user_id: "user-uuid-1" },
        cancel_at_period_end: overrides.cancel_at_period_end ?? false,
        cancel_at: overrides.cancel_at ?? null,
        items: {
            data: [
                {
                    price: { id: "price_test_980" },
                    // 2027-01-02T07:11:58Z（秒）
                    current_period_end: 1798873918,
                },
            ],
        },
    } as unknown as Stripe.Subscription;
}

const NOW = new Date("2026-12-05T00:00:00.000Z");

describe("toSubscriptionRow（Stripe の契約 → DB の1行）", () => {
    it("有効な契約を、DB の列の形に直す", () => {
        expect(toSubscriptionRow(makeSubscription({}), NOW)).toEqual({
            id: "sub_test_123",
            user_id: "user-uuid-1",
            status: "active",
            price_id: "price_test_980",
            current_period_end: "2027-01-02T07:11:58.000Z",
            cancel_at_period_end: false,
            updated_at: "2026-12-05T00:00:00.000Z",
        });
    });

    it("cancel_at に日時が入った場合（ポータルの解約）も、解約予定として保存", () => {
        const row = toSubscriptionRow(makeSubscription({ cancel_at: 1798873918 }), NOW);
        expect(row?.cancel_at_period_end).toBe(true);
    });

    it("cancel_at_period_end: true で予約された場合も、解約予定として保存", () => {
        const row = toSubscriptionRow(makeSubscription({ cancel_at_period_end: true }), NOW);
        expect(row?.cancel_at_period_end).toBe(true);
    });

    it("解約済み（canceled）の状態をそのまま保存", () => {
        const row = toSubscriptionRow(makeSubscription({ status: "canceled" }), NOW);
        expect(row?.status).toBe("canceled");
    });

    it("会員番号（metadata.user_id）がない契約は保存しない（null）", () => {
        expect(toSubscriptionRow(makeSubscription({ metadata: {} }), NOW)).toBeNull();
    });

    it("会員番号が空の文字でも保存しない（null）", () => {
        expect(toSubscriptionRow(makeSubscription({ metadata: { user_id: "" } }), NOW)).toBeNull();
    });
});