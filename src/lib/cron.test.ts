import { describe, it, expect } from "vitest";
import { isAuthorizedCron } from "@/lib/cron";

const SECRET = "test_cron_secret_1234567890";

describe("isAuthorizedCron（定期実行の合言葉が合っているか）", () => {
    it("Bearer ＋ 正しい合言葉なら true", () => {
        expect(isAuthorizedCron(`Bearer ${SECRET}`, SECRET)).toBe(true);
    });

    it("合言葉がちがうと false", () => {
        expect(isAuthorizedCron("Bearer wrong_secret", SECRET)).toBe(false);
    });

    it("合言葉の欄がない（null）と false", () => {
        expect(isAuthorizedCron(null, SECRET)).toBe(false);
    });

    it("Bearer が付いていないと false", () => {
        expect(isAuthorizedCron(SECRET, SECRET)).toBe(false);
    });

    it("サーバーに合言葉が設定されていないと、だれも通さない", () => {
        expect(isAuthorizedCron("Bearer undefined", undefined)).toBe(false);
    });

    it("サーバーの合言葉が空の文字でも、だれも通さない", () => {
        expect(isAuthorizedCron("Bearer ", "")).toBe(false);
    });
});