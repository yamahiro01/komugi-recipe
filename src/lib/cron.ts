// 定期実行（Vercel）からの呼び出しかどうかを、合言葉で確かめる
// Vercel は「Authorization: Bearer <CRON_SECRET>」を付けて呼んでくる
export function isAuthorizedCron(
    authorization: string | null,
    secret: string | undefined,
): boolean {
    // サーバーに合言葉が設定されていなければ、だれも通さない
    if (!secret) {
        return false;
    }
    return authorization === `Bearer ${secret}`;
}