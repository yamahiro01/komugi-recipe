"use client";

import { useActionState } from "react";
import {
    requestPasswordReset,
    type ResetPasswordState,
} from "@/app/reset-password/actions";
import form from "@/styles/form.module.css";

const initialState: ResetPasswordState = {};

export function ResetPasswordForm() {
    const [state, formAction, pending] = useActionState(
        requestPasswordReset,
        initialState,
    );

    if (state.done) {
        return (
            <p className={form.done}>
                ご登録のメールアドレスに、再設定用のメールを送りました。メールのリンクから、新しいパスワードを設定してください。
            </p>
        );
    }

    return (
        <form action={formAction} className={form.form}>
            <label className={form.field}>
                <span className={form.label}>メールアドレス</span>
                <input
                    className={form.input}
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                />
            </label>

            {state.error && (
                <p role="alert" className={form.error}>
                    {state.error}
                </p>
            )}

            <button type="submit" className={`btn ${form.submit}`} disabled={pending}>
                {pending ? "送信中…" : "再設定メールを送る"}
            </button>
        </form>
    );
}