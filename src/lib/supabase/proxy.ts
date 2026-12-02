import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient<Database>(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet, headers) {
                    // ① このあと動くページにも、新しい cookie を渡す
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value),
                    );
                    supabaseResponse = NextResponse.next({ request });
                    // ② ブラウザにも、新しい cookie を返す
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options),
                    );
                    // ③ ログイン情報入りの返事を、キャッシュさせない
                    Object.entries(headers).forEach(([key, value]) =>
                        supabaseResponse.headers.set(key, value),
                    );
                }
            },
        },
    );

    // createServerClient と getClaims の間には、何も書かない
    // getClaims を消すと、会員が勝手にログアウトされることがある
    await supabase.auth.getClaims();

    // 作り直した supabaseResponse を、そのまま返す
    return supabaseResponse;
}