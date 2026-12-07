import { describe, it, expect } from "vitest";
import { formatDate, formatDateJst } from "@/lib/date";

describe("formatDate（WordPress の日付。すでに日本時間）", () => {
    it("日時から日付だけを取り出して . でつなぐ", () => {
        expect(formatDate("2026-11-24T10:00:00")).toBe("2026.11.24");
    });
});

describe("formatDateJst（DB の世界標準時を日本時間の日付にする）", () => {
    it("世界標準時 14:59 は、日本時間では同じ日の 23:59", () => {
        expect(formatDateJst("2026-12-31T14:59:59+00:00")).toBe("2026.12.31");
    });

    it("世界標準時 15:00 は、日本時間では次の日の 0:00（年もまたぐ）", () => {
        expect(formatDateJst("2026-12-31T15:00:00+00:00")).toBe("2027.01.01");
    });

    it("実際の更新日（2027-01-02 07:11 世界標準時）は 2027.01.02", () => {
        expect(formatDateJst("2027-01-02T07:11:58+00:00")).toBe("2027.01.02");
    });

    it("月と日が1桁でも2桁で出す", () => {
        expect(formatDateJst("2027-03-05T00:00:00+00:00")).toBe("2027.03.05");
    });
});