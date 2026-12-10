"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/login/actions";
import form from "@/styles/form.module.css";

const initialState: LoginState = {};

export function LoginForm() {
    const [state, formAction, pending] = useActionState(login, initialState);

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
            <label className={form.field}>
                <span className={form.label}>パスワード</span>
                <input
                    className={form.input}
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                />
            </label>

            {state.error && (
                <p role="alert" className={form.error}>
                    {state.error}
                </p>
            )}

            <button type="submit" className={`btn ${form.submit}`} disabled={pending}>
                {pending ? "ログイン中…" : "ログイン"}
            </button>
        </form>
    );
}