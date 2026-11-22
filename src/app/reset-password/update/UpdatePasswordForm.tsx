"use client";

import { useActionState } from "react";
import {
    updatePassword,
    type UpdatePasswordState,
} from "@/app/reset-password/update/actions";

const initialState: UpdatePasswordState = {};

export function UpdatePasswordForm() {
    const [state, formAction, pending] = useActionState(
        updatePassword,
        initialState,
    );

    return (
        <form action={formAction}>
            <label>
                新しいパスワード（8文字以上）
                <input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                />
            </label>
            <label>
                新しいパスワード（確認）
                <input
                    name="password_confirm"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                />
            </label>

            {state.error && <p role="alert">{state.error}</p>}

            <button type="submit" disabled={pending}>
                {pending ? "変更中…" : "パスワードを変更する"}
            </button>
        </form>
    );
}