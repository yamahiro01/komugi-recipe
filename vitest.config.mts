import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
            // "server-only" はテストの中では何もしない空のファイルにする
            "server-only": fileURLToPath(
                new URL("./node_modules/server-only/empty.js", import.meta.url),
            ),
        },
    },
    test: {
        // テストのときだけ使う設定
        // TZ: 本番（Vercel）と同じ世界標準時で動かす
        // 鍵: ニセの鍵。.env.local（本物の鍵）は読まない
        env: {
            TZ: "UTC",
            STRIPE_SECRET_KEY: "sk_test_dummy_for_vitest",
            STRIPE_WEBHOOK_SECRET: "whsec_dummy_for_vitest",
        },
    },
});