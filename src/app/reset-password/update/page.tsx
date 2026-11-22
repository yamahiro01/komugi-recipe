import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { UpdatePasswordForm } from "@/app/reset-password/update/UpdatePasswordForm";

export const metadata: Metadata = {
    title: "新しいパスワードの設定",
};

export default async function UpdatePasswordPage() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();

    // メールのリンクを通らずに来た人（ログインしていない人）は追い返す
    if (!data?.claims) {
        redirect("/reset-password");
    }

    return (
        <main>
            <h1>新しいパスワードの設定</h1>
            <UpdatePasswordForm />
        </main>
    );
}