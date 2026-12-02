import "server-only";
import Stripe from "stripe";

// Stripe と話す道具。シークレットキーを使うのでサーバー専用
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);