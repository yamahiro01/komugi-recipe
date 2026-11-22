"use client";

import { useActionState } from "react";
import {
    requestPasswordReset,
    type ResetPasswordState,
} from "@/app/reset-password/actions";

const initialState: ResetPasswordState = {};

export function ResetPasswordForm() {
    const [state, formAction, pending] = useActionState(
        requestPasswordReset,
        initialState,
    );

    if (state.done) {
        return (
            <p>
                ご登録のメールアドレスに、再設定用のメールを送りました。メールのリンクから、新しいパスワードを設定してください。
            </p>
        );
    }

    return (
        <form action={formAction}>
            <label>
                メールアドレス
                <input name="email" type="email" autoComplete="email" required />
            </label>

            {state.error && <p role="alert">{state.error}</p>}

            <button type="submit" disabled={pending}>
                {pending ? "送信中…" : "再設定メールを送る"}
            </button>
        </form>
    );
}