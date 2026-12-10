import type { Metadata } from "next";
import { ResetPasswordForm } from "@/app/reset-password/ResetPasswordForm";
import form from "@/styles/form.module.css";

export const metadata: Metadata = {
    title: "パスワードの再設定",
};

export default function ResetPasswordPage() {
    return (
        <main className="page">
            <div className={`container ${form.card}`}>
                <h1 className={form.title}>パスワードの再設定</h1>
                <p className={form.lead}>登録したメールアドレスを入力してください。</p>
                <ResetPasswordForm />
            </div>
        </main>
    );
}