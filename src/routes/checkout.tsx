import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/site/PageHeader";
import { AppLink } from "@/components/site/AppLink";
import { inr, useStore } from "@/lib/store";
import {
  createRetailOrder,
  getCheckoutConfiguration,
  getRetailSession,
  verifyRetailRazorpayPayment,
} from "@/server/retail-actions";
import { getRetailCatalog } from "@/server/catalog-actions";
import { replaceCatalogData } from "@/data/catalog";

export const Route = createFileRoute("/checkout")({
  loader: async () => {
    const [session, config, catalog] = await Promise.all([
      getRetailSession(),
      getCheckoutConfiguration(),
      getRetailCatalog(),
    ]);
    return { session, config, catalog };
  },
  head: () => ({
    meta: [
      { title: "Checkout | Aaradhya Rose Nursery" },
      { name: "description", content: "Complete your plant order with UPI or cash on delivery." },
      { property: "og:title", content: "Checkout | Aaradhya Rose Nursery" },
      { property: "og:description", content: "Complete your plant order securely." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/checkout" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/checkout" }],
  }),
  component: Checkout,
});

type OrderResult = {
  orderId: number;
  orderNumber: string;
  grandTotal: number;
  status: string;
  paymentMethod: "upi" | "razorpay" | "cod";
  upiUrl: string | null;
  razorpay?: {
    keyId: string;
    orderId: string;
    amount: number;
    currency: string;
    customer: { name: string; email: string; mobile: string };
  };
};

type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayCheckout = { open: () => void };

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckout;
  }
}

let razorpayScriptPromise: Promise<void> | null = null;
const loadRazorpayCheckout = () => {
  if (typeof window === "undefined")
    return Promise.reject(new Error("Payment requires a browser."));
  if (window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;
  razorpayScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load secure payment checkout."));
    document.head.appendChild(script);
  });
  return razorpayScriptPromise;
};

function Checkout() {
  const { session, config, catalog } = Route.useLoaderData();
  const defaultAddress = config.defaultAddress as Record<string, unknown> | null;
  replaceCatalogData(catalog.products, catalog.categories);
  const { subtotal, plantOfferDiscount, cart, clearCart } = useStore();
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "razorpay" | "cod">(
    config.razorpayAvailable ? "razorpay" : config.upiAvailable ? "upi" : "cod",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [pendingPayment, setPendingPayment] = useState<OrderResult | null>(null);
  const adjustedSubtotal = subtotal - plantOfferDiscount;
  const shipping = shippingMethod === "express" ? 149 : adjustedSubtotal >= 999 ? 0 : 79;

  const openRazorpay = async (result: OrderResult) => {
    if (!result.razorpay) return;
    setSubmitting(true);
    setError("");
    try {
      await loadRazorpayCheckout();
      if (!window.Razorpay) throw new Error("Secure payment checkout is unavailable.");
      const checkout = new window.Razorpay({
        key: result.razorpay.keyId,
        amount: result.razorpay.amount,
        currency: result.razorpay.currency,
        name: "Aaradhya Rose Nursery",
        description: `Order ${result.orderNumber}`,
        order_id: result.razorpay.orderId,
        prefill: {
          name: result.razorpay.customer.name,
          email: result.razorpay.customer.email,
          contact: result.razorpay.customer.mobile,
        },
        theme: { color: "#166534" },
        modal: {
          ondismiss: () =>
            setError(
              `Payment was not completed. Order ${result.orderNumber} is waiting for payment.`,
            ),
        },
        handler: async (response: RazorpaySuccess) => {
          setSubmitting(true);
          try {
            await verifyRetailRazorpayPayment({
              data: {
                localOrderId: result.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
            });
            setOrder({ ...result, status: "placed" });
            setPendingPayment(null);
            clearCart();
          } catch (caught) {
            setError(
              caught instanceof Error
                ? caught.message
                : "Payment was received but could not be verified. Contact the nursery.",
            );
          } finally {
            setSubmitting(false);
          }
        },
      });
      checkout.open();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not open secure payment.");
    } finally {
      setSubmitting(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cart.length || submitting || pendingPayment) return;
    setSubmitting(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await createRetailOrder({
        data: {
          fullName: String(form.get("fullName") || ""),
          mobile: String(form.get("mobile") || ""),
          email: String(form.get("email") || ""),
          gstNumber: String(form.get("gstNumber") || ""),
          billingAddress: String(form.get("billingAddress") || ""),
          city: String(form.get("city") || ""),
          state: String(form.get("state") || ""),
          pinCode: String(form.get("pinCode") || ""),
          notes: String(form.get("notes") || ""),
          shippingMethod,
          paymentMethod,
          lines: cart.map((line) => ({
            slug: line.slug,
            qty: line.qty,
            size: line.size,
            pot: line.pot,
          })),
        },
      });
      const createdOrder = result as OrderResult;
      if (createdOrder.razorpay) {
        setPendingPayment(createdOrder);
        await openRazorpay(createdOrder);
      } else {
        setOrder(createdOrder);
        clearCart();
      }
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not place the order. Please retry.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (order)
    return (
      <div>
        <PageHeader
          title="Order received"
          subtitle="Thank you for shopping with Aaradhya."
          trail={[{ label: "Checkout" }]}
        />
        <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-soft">
            <p className="text-sm uppercase tracking-wide text-muted-foreground">Order number</p>
            <h1 className="mt-2 font-display text-3xl text-leaf-deep">{order.orderNumber}</h1>
            <p className="mt-4 text-lg font-semibold">Total: {inr(order.grandTotal)}</p>
            {order.upiUrl ? (
              <>
                <p className="mt-4 text-sm text-muted-foreground">
                  Your order is saved. Complete the UPI payment to continue processing.
                </p>
                <a
                  href={order.upiUrl}
                  className="mt-6 inline-block rounded-full bg-primary px-7 py-3 text-sm font-medium text-primary-foreground"
                >
                  Pay {inr(order.grandTotal)} with UPI
                </a>
              </>
            ) : order.paymentMethod === "razorpay" ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Payment confirmed. The nursery team will prepare your order for dispatch.
              </p>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Cash on Delivery selected. The nursery team will confirm your order before dispatch.
              </p>
            )}
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {session ? (
                <AppLink
                  to="/account"
                  className="rounded-full border border-border px-6 py-2.5 text-sm"
                >
                  View my orders
                </AppLink>
              ) : (
                <AppLink
                  to="/track-order"
                  className="rounded-full border border-border px-6 py-2.5 text-sm"
                >
                  Track your order
                </AppLink>
              )}
              <AppLink to="/category/all" className="rounded-full bg-secondary px-6 py-2.5 text-sm">
                Continue shopping
              </AppLink>
            </div>
          </div>
        </section>
      </div>
    );

  return (
    <div>
      <PageHeader
        title="Checkout"
        subtitle="Enter delivery details and place your order securely."
        trail={[{ label: "Cart", to: "/cart" }, { label: "Checkout" }]}
      />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8">
        <form onSubmit={submit} className="space-y-8">
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg">Contact & Billing</h2>
            {session ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Signed in as {String(session.user.email)}
              </p>
            ) : (
              <p className="mt-1 text-sm leading-5 text-muted-foreground">
                Checkout as a guest—no account or OTP required. Already registered?{" "}
                <AppLink to="/login" className="font-medium text-primary hover:underline">
                  Sign in
                </AppLink>
              </p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                name="fullName"
                label="Full name"
                defaultValue={
                  defaultAddress
                    ? String(defaultAddress["recipient_name"])
                    : session
                      ? String(session.user.full_name)
                      : ""
                }
                autoComplete="name"
              />
              <Field
                name="mobile"
                label="Mobile number"
                defaultValue={
                  defaultAddress
                    ? String(defaultAddress["mobile"])
                    : session
                      ? String(session.user.mobile)
                      : ""
                }
                inputMode="tel"
                autoComplete="tel"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
              />
              <Field
                name="email"
                label="Email address"
                defaultValue={session ? String(session.user.email) : ""}
                type="email"
                inputMode="email"
                autoComplete="email"
              />
              <Field name="gstNumber" label="GSTIN (optional)" required={false} />
              <Field
                name="billingAddress"
                label="Billing address"
                defaultValue={defaultAddress ? String(defaultAddress["address_line"]) : ""}
                autoComplete="street-address"
              />
              <Field
                name="city"
                label="City"
                defaultValue={defaultAddress ? String(defaultAddress["city"]) : ""}
                autoComplete="address-level2"
              />
              <Field
                name="state"
                label="State"
                defaultValue={defaultAddress ? String(defaultAddress["state"]) : ""}
                autoComplete="address-level1"
              />
              <Field
                name="pinCode"
                label="PIN code"
                defaultValue={defaultAddress ? String(defaultAddress["pin_code"]) : ""}
                inputMode="numeric"
                autoComplete="postal-code"
                pattern="[1-9][0-9]{5}"
                maxLength={6}
              />
            </div>
            <label className="mt-4 block text-sm">
              Order notes
              <textarea
                name="notes"
                rows={3}
                maxLength={1000}
                className="mt-1 w-full rounded-xl border border-border bg-background p-3 text-sm"
              />
            </label>
          </section>
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg">Shipping Method</h2>
            <label className="mt-3 flex min-h-11 items-center gap-3 rounded-xl border border-border p-3 text-sm">
              <input
                type="radio"
                name="ship"
                checked={shippingMethod === "standard"}
                onChange={() => setShippingMethod("standard")}
                className="accent-[var(--primary)]"
              />
              Standard delivery (3–7 days) — Free on orders of ₹999 or more
            </label>
            <label className="mt-3 flex min-h-11 items-center gap-3 rounded-xl border border-border p-3 text-sm">
              <input
                type="radio"
                name="ship"
                checked={shippingMethod === "express"}
                onChange={() => setShippingMethod("express")}
                className="accent-[var(--primary)]"
              />
              Express delivery (2–3 days) — ₹149
            </label>
          </section>
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg">Payment Method</h2>
            <label
              className={`mt-3 flex min-h-11 items-start gap-3 rounded-xl border border-border p-3 text-sm ${config.razorpayAvailable ? "" : "opacity-60"}`}
            >
              <input
                type="radio"
                name="pay"
                checked={paymentMethod === "razorpay"}
                disabled={!config.razorpayAvailable}
                onChange={() => setPaymentMethod("razorpay")}
                className="mt-0.5 accent-[var(--primary)]"
              />
              <span>
                Online payment via Razorpay
                <span className="block text-xs text-muted-foreground">
                  UPI, cards, netbanking and supported wallets
                </span>
              </span>
            </label>
            <label
              className={`mt-3 flex min-h-11 items-start gap-3 rounded-xl border border-border p-3 text-sm ${config.upiAvailable ? "" : "opacity-60"}`}
            >
              <input
                type="radio"
                name="pay"
                checked={paymentMethod === "upi"}
                disabled={!config.upiAvailable}
                onChange={() => setPaymentMethod("upi")}
                className="mt-0.5 accent-[var(--primary)]"
              />
              <span>
                UPI
                {!config.upiAvailable
                  ? " — add the verified UPI ID in server settings to enable"
                  : ""}
              </span>
            </label>
            <label className="mt-3 flex min-h-11 items-center gap-3 rounded-xl border border-border p-3 text-sm">
              <input
                type="radio"
                name="pay"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="accent-[var(--primary)]"
              />
              Cash on Delivery
            </label>
          </section>
          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}
          {pendingPayment ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <p>
                Order <strong>{pendingPayment.orderNumber}</strong> is waiting for payment.
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void openRazorpay(pendingPayment)}
                className="mt-3 rounded-full bg-primary px-5 py-2.5 font-medium text-primary-foreground disabled:opacity-60"
              >
                {submitting
                  ? "Opening payment…"
                  : `Retry payment — ${inr(pendingPayment.grandTotal)}`}
              </button>
            </div>
          ) : null}
          {!config.orderSchemaReady ? (
            <p
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
            >
              Online ordering will be available after the MySQL retail-order upgrade is applied.
            </p>
          ) : null}
          <button
            type="submit"
            disabled={
              !cart.length || submitting || Boolean(pendingPayment) || !config.orderSchemaReady
            }
            className="min-h-12 w-full rounded-full bg-primary px-8 py-3 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {pendingPayment
              ? "Complete the pending payment above"
              : submitting
                ? "Placing order…"
                : cart.length
                  ? `Place order — ${inr(adjustedSubtotal + shipping)}`
                  : "Your cart is empty"}
          </button>
        </form>
        <aside className="h-fit rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display text-lg">Order Summary</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {cart.reduce((total, line) => total + line.qty, 0)} item(s) in your cart
          </p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{inr(subtotal)}</dd>
            </div>
            {plantOfferDiscount > 0 ? (
              <div className="flex justify-between text-primary">
                <dt>Offer discount</dt>
                <dd>-{inr(plantOfferDiscount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt>Subtotal after offers</dt>
              <dd>{inr(adjustedSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>{shipping === 0 ? "Free" : inr(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-semibold">
              <dt>Total</dt>
              <dd>{inr(adjustedSubtotal + shipping)}</dd>
            </div>
          </dl>
          <AppLink
            to="/cart"
            className="mt-4 block text-center text-sm text-primary hover:underline"
          >
            Back to cart
          </AppLink>
        </aside>
      </div>
    </div>
  );
}

function Field({
  name,
  label,
  defaultValue,
  type = "text",
  required = true,
  inputMode,
  autoComplete,
  pattern,
  maxLength,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
  inputMode?: "numeric" | "tel" | "email";
  autoComplete?: string;
  pattern?: string;
  maxLength?: number;
}) {
  return (
    <label className="text-sm">
      {label}
      <input
        name={name}
        required={required}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        pattern={pattern}
        maxLength={maxLength}
        defaultValue={defaultValue}
        className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
      />
    </label>
  );
}
