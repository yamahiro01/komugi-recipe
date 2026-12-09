import { describe, it, expect } from "vitest";
import { isDemoUser } from "@/lib/demo";

// 本物の ID ではなく、テスト用の作り物の ID を使う
const DEMO_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_ID = "22222222-2222-4222-8222-222222222222";

describe("isDemoUser（デモ用アカウントかどうか）", () => {
    it("デモ用アカウントの ID と同じなら true", () => {
        expect(isDemoUser(DEMO_ID, DEMO_ID)).toBe(true);
    });

    it("ちがう ID なら false（ふつうの会員）", () => {
        expect(isDemoUser(OTHER_ID, DEMO_ID)).toBe(false);
    });

    it("DEMO_USER_ID が設定されていなければ、だれもデモ扱いしない", () => {
        expect(isDemoUser(DEMO_ID, undefined)).toBe(false);
    });

    it("DEMO_USER_ID が空の文字でも、だれもデモ扱いしない", () => {
        expect(isDemoUser("", "")).toBe(false);
    });
});