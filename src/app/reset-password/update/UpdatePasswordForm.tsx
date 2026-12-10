"use client";

import { useActionState } from "react";
import {
    updatePassword,
    type UpdatePasswordState,
} from "@/app/reset-password/update/actions";
import form from "@/styles/form.module.css";

const initialState: UpdatePasswordState = {};

export function UpdatePasswordForm() {
    const [state, formAction, pending] = useActionState(
        updatePassword,
        initialState,
    );

    return (
        <form action={formAction} className={form.form}>
            <label className={form.field}>
                <span className={form.label}>新しいパスワード（8文字以上）</span>
                <input
                    className={form.input}
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                />
            </label>
            <label className={form.field}>
                <span className={form.label}>新しいパスワード（確認）</span>
                <input
                    className={form.input}
                    name="password_confirm"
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
                {pending ? "変更中…" : "パスワードを変更する"}
            </button>
        </form>
    );
}