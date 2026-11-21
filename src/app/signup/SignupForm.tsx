"use client";

import { useActionState } from "react";
import { signup, type SignupState } from  "@/app/signup/actions";

const initialState: SignupState = {};

export function SignupForm() {
    const [state, formAction, pending] = useActionState(signup, initialState);

    if (state.done) {
        return (
            <p>確認メールを送りました。メールのリンクを開くと、登録が完了します。</p>
        );
    }

    return (
        <form action={formAction}>
            <label>
                表示名
                <input name="display_name" type="text" autoComplete="nickname" required />
            </label>
            <label>
                メールアドレス
                <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
                パスワード（8文字以上）
                <input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                />
            </label>

            {state.error && <p role="alert">{state.error}</p>}

            <button type="submit" disabled={pending}>
                {pending ? "送信中…" : "登録する"}
            </button>
        </form>
    );
}