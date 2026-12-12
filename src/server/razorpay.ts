import { createHmac, timingSafeEqual } from "node:crypto";

type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
};

type RazorpayPayment = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
};

const credentials = () => {
  const keyId = process.env["RAZORPAY_KEY_ID"]?.trim();
  const keySecret = process.env["RAZORPAY_KEY_SECRET"]?.trim();
  if (!keyId || !keySecret) throw new Error("Online payment is temporarily unavailable.");
  return { keyId, keySecret };
};

const request = async <T>(path: string, init?: RequestInit) => {
  const { keyId, keySecret } = credentials();
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    ...init,
    headers: {
      authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      "content-type": "application/json",
      ...init?.headers,
    },
  });
  if (!response.ok) {
    console.error("Razorpay request failed", response.status, await response.text());
    throw new Error("The payment provider could not be reached. Please retry shortly.");
  }
  return (await response.json()) as T;
};

export const isRazorpayConfigured = () => {
  const keyId = process.env["RAZORPAY_KEY_ID"]?.trim();
  const keySecret = process.env["RAZORPAY_KEY_SECRET"]?.trim();
  return Boolean(keyId && keySecret);
};

export const getRazorpayKeyId = () => credentials().keyId;

export const createRazorpayOrder = (input: {
  amountPaise: number;
  receipt: string;
  localOrderId: number;
}) =>
  request<RazorpayOrder>("/orders", {
    method: "POST",
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.receipt,
      notes: { local_order_id: String(input.localOrderId) },
    }),
  });

export const verifyRazorpaySignature = (input: {
  orderId: string;
  paymentId: string;
  signature: string;
}) => {
  const expected = createHmac("sha256", credentials().keySecret)
    .update(`${input.orderId}|${input.paymentId}`)
    .digest("hex");
  const received = input.signature.toLowerCase();
  if (expected.length !== received.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(received));
};

export const getRazorpayPayment = (paymentId: string) =>
  request<RazorpayPayment>(`/payments/${encodeURIComponent(paymentId)}`);

export const captureRazorpayPayment = (paymentId: string, amountPaise: number) =>
  request<RazorpayPayment>(`/payments/${encodeURIComponent(paymentId)}/capture`, {
    method: "POST",
    body: JSON.stringify({ amount: amountPaise, currency: "INR" }),
  });
