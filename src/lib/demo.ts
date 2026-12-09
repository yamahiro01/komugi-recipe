// README で公開しているデモ用アカウントかどうかを確かめる
// DEMO_USER_ID が設定されていなければ、だれもデモ扱いしない
// （設定を忘れたときに、本物の会員の操作を止めてしまわないため）
export function isDemoUser(
    userId: string,
    demoUserId: string | undefined,
): boolean {
    if (!demoUserId) {
        return false;
    }
    return userId === demoUserId;
}