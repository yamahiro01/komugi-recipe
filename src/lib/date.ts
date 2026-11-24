// "2026-11-24T10:00:00" → "2026.11.24"
// new Date() を使わないのは、サーバーの時差で日付がずれないようにするため
export function formatDate(date: string): string {
    return date.slice(0, 10).replaceAll("-", ".");
}