import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";
import styles from "@/components/Header.module.css";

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
        <header className={styles.header}>
            <div className={`container ${styles.inner}`}>
                <Link href="/" className={styles.logo}>
                    料理教室こむぎ
                </Link>
                <nav className={styles.nav}>
                    <Link href="/articles" className={styles.link}>
                        レシピ一覧
                    </Link>
                    {userId ? (
                        <>
                            <span className={styles.user}>{displayName ?? "会員"} さん</span>
                            <Link href="/mypage" className={styles.link}>
                                マイページ
                            </Link>
                            <form action={logout}>
                                <button type="submit" className={styles.textButton}>
                                    ログアウト
                                </button>
                            </form>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className={styles.link}>
                                ログイン
                            </Link>
                            <Link href="/signup" className={styles.button}>
                                会員登録
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}