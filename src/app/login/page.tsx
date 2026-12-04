import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "@/app/login/LoginForm";

export const metadata: Metadata = {
    title: "ログイン",
};

export default async function LoginPage() {
    // ログイン済みの人には、フォームではなくマイページを見せる
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (data?.claims.sub) redirect("/mypage");

    return (
        <main>
            <h1>ログイン</h1>
            <LoginForm />
            <p>
                <Link href="/reset-password">パスワードを忘れた方</Link>
            </p>
            <p>
                はじめての方は <Link href="/signup">会員登録</Link>
            </p>
        </main>
    );
}