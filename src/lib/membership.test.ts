import { describe, it, expect } from "vitest";
import { toMembership, canReadArticle } from "@/lib/membership";

describe("toMembership（契約の状態から会員かどうかを決める）", () => {
    it("active の契約があれば member", () => {
        expect(toMembership(["active"])).toBe("member");
    });

    it("解約済みと有効の2件あれば member（申し込み直した人）", () => {
        expect(toMembership(["canceled", "active"])).toBe("member");
    });

    it("契約が0件なら free", () => {
        expect(toMembership([])).toBe("free");
    });

    it("解約済み（canceled）だけなら free", () => {
        expect(toMembership(["canceled"])).toBe("free");
    });

    it("支払い失敗（past_due）は会員にしない", () => {
        expect(toMembership(["past_due"])).toBe("free");
    });

    it("お試し（trialing）や未完了（incomplete）も会員にしない", () => {
        expect(toMembership(["trialing", "incomplete"])).toBe("free");
    });

    it("DB から読めなかった（null）ときは、会員として扱わない", () => {
        expect(toMembership(null)).toBe("free");
    });

    it("大文字の ACTIVE は別の文字として扱う（ゆるく一致させない）", () => {
        expect(toMembership(["ACTIVE"])).toBe("free");
    });
});

describe("canReadArticle（本文を読んでよいか）", () => {
    it("無料記事は、ログインしていなくても読める", () => {
        expect(canReadArticle(false, null)).toBe(true);
    });

    it("限定記事は、会員なら読める", () => {
        expect(canReadArticle(true, "member")).toBe(true);
    });

    it("限定記事は、ログインしただけの人（free）は読めない", () => {
        expect(canReadArticle(true, "free")).toBe(false);
    });

    it("限定記事は、ログインしていない人（guest）は読めない", () => {
        expect(canReadArticle(true, "guest")).toBe(false);
    });

    it("限定記事で、会員かどうかわからない（null）ときは読めない", () => {
        expect(canReadArticle(true, null)).toBe(false);
    });
});