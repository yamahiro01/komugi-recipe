"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/login/actions";

const initialState: LoginState = {};

export function LoginForm() {
    const [state, formAction, pending] = useActionState(login, initialState);

    return (
        <form action={formAction}>
            <label>
                メールアドレス
                <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
                パスワード
                <input
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                />
            </label>

            {state.error && <p role="alert">{state.error}</p>}

            <button type="submit" disabled={pending}>
                {pending ? "ログイン中…" : "ログイン"}
            </button>
        </form>
    );
}