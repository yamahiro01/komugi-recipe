"use client";

import { useActionState } from "react";
import { signup, type SignupState } from "@/app/signup/actions";
import form from "@/styles/form.module.css";

const initialState: SignupState = {};

export function SignupForm() {
    const [state, formAction, pending] = useActionState(signup, initialState);

    if (state.done) {
        return (
            <p className={form.done}>
                確認メールを送りました。メールのリンクを開くと、登録が完了します。
            </p>
        );
    }

    return (
        <form action={formAction} className={form.form}>
            <label className={form.field}>
                <span className={form.label}>表示名</span>
                <input
                    className={form.input}
                    name="display_name"
                    type="text"
                    autoComplete="nickname"
                    required
                />
            </label>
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
            <label className={form.field}>
                <span className={form.label}>パスワード（8文字以上）</span>
                <input
                    className={form.input}
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                />
            </label>

            {state.error && (
                <p role="alert" className={form.error}>
                    {state.error}
                </p>
            )}

            <button type="submit" className={`btn ${form.submit}`} disabled={pending}>
                {pending ? "送信中…" : "登録する"}
            </button>
        </form>
    );
}