import { NextResponse } from "next/server";
import crypto from "crypto";

const plans = { PRO: { amount: 39900 }, ELITE: { amount: 59900 }, MAX: { amount: 99900 } } as const;

export async function POST(request: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return NextResponse.json({ error: "Payment gateway is not configured." }, { status: 503 });
  const { plan } = await request.json();
  if (!(plan in plans)) return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
  const amount = plans[plan as keyof typeof plans].amount;
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount, currency: "INR", receipt: `musicclub_${crypto.randomUUID()}`, notes: { plan } }),
    cache: "no-store",
  });
  const order = await response.json();
  if (!response.ok) return NextResponse.json({ error: "Unable to create payment order." }, { status: 502 });
  return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId });
}