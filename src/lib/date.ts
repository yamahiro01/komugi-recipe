// "2026-11-24T10:00:00" → "2026.11.24"
// new Date() を使わないのは、サーバーの時差で日付がずれないようにするため
export function formatDate(date: string): string {
    return date.slice(0, 10).replaceAll("-", ".");
}

// "2026-12-31T15:00:00+00:00"（世界標準時）→ "2027.01.01"（日本時間）
// DB の日時は世界標準時。Vercel のサーバーも世界標準時なので、日本時間を指定する
export function formatDateJst(date: string): string {
    return new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    })
        .format(new Date(date))
        .replaceAll("/", ".");
}