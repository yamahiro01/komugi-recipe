import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SignupForm } from "@/app/signup/SignupForm";

export const metadata: Metadata = {
    title: "会員登録",
};

export default async function SignupPage() {
    // ログイン済みの人が、もう一つアカウントを作らないように
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (data?.claims.sub) redirect("/mypage");
    
    return (
        <main>
            <h1>会員登録</h1>
            <SignupForm />
        </main>
    );
}