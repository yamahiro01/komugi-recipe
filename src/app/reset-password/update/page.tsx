import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { UpdatePasswordForm } from "@/app/reset-password/update/UpdatePasswordForm";
import form from "@/styles/form.module.css";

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
        <main className="page">
            <div className={`container ${form.card}`}>
                <h1 className={form.title}>新しいパスワードの設定</h1>
                <UpdatePasswordForm />
            </div>
        </main>
    );
}