import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SignupForm } from "@/app/signup/SignupForm";
import Link from "next/link";
import form from "@/styles/form.module.css";

export const metadata: Metadata = {
    title: "会員登録",
};

export default async function SignupPage() {
    // ログイン済みの人が、もう一つアカウントを作らないように
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (data?.claims.sub) redirect("/mypage");
    return (
        <main className="page">
            <div className={`container ${form.card}`}>
                <h1 className={form.title}>会員登録</h1>
                <SignupForm />
                <div className={form.links}>
                    <p>
                        登録済みの方は <Link href="/login">ログイン</Link>
                    </p>
                </div>
            </div>
        </main>
    );
}