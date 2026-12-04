import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";

export async function Header() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims.sub;

    let displayName: string | null = null;
    if (userId) {
        // RLS で、自分の行しか読めない
        const { data: profile } = await supabase
            .from("profiles")
            .select("display_name")
            .eq("id", userId)
            .maybeSingle();
        displayName = profile?.display_name ?? null;
    }

    return (
        <header>
            <Link href="/">料理教室こむぎ</Link>
            <nav>
                <Link href="/articles">レシピ一覧</Link>
                {userId ? (
                    <>
                        <span>{displayName ?? "会員"} さん</span>
                        <Link href="/mypage">マイページ</Link>
                        <form action={logout}>
                            <button type="submit">ログアウト</button>
                        </form>
                    </>
                ) : (
                    <>
                        <Link href="/login">ログイン</Link>
                        <Link href="/signup">会員登録</Link>
                    </>
                )}
            </nav>
        </header>
    );
}