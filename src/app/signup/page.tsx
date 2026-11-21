import type { Metadata } from "next";
import { SignupForm } from "@/app/signup/SignupForm";

export const metadata: Metadata = {
    title: "会員登録",
};

export default function SignupPage() {
    return (
        <main>
            <h1>会員登録</h1>
            <SignupForm />
        </main>
    );
}