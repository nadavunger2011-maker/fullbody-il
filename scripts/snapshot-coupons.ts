// Refreshes src/data/iherbCouponsSnapshot.json, the build fallback for /iherb-coupon, from the public site_promo rows.
// Run: bun scripts/snapshot-coupons.ts
import { writeFileSync } from "node:fs";
import { COUPON_SELECT } from "../src/lib/iherbCoupon";

const url = process.env.VITE_SUPABASE_URL ?? "https://jfogxnstkykpsyeegmnm.supabase.co";
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_DHeJCSNaEDhIm0dDZx5N_g_vzZ7t2W6";
const res = await fetch(`${url}/rest/v1/site_promo?select=${COUPON_SELECT}&order=created_at.asc,code.asc`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(10_000) });
if (!res.ok) throw new Error(`site_promo read failed: ${res.status}`);
const rows = await res.json();
if (!Array.isArray(rows) || !rows.length) throw new Error("site_promo returned no rows; snapshot left unchanged");
writeFileSync("src/data/iherbCouponsSnapshot.json", JSON.stringify(rows, null, 2) + "\n");
console.log(`snapshot written: ${rows.map((r: { code: string }) => r.code).join(", ")}`);
