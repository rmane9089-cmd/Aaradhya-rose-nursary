import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { trackRetailOrder } from "@/server/retail-actions";

export const Route = createFileRoute("/track-order")({
  head: () => ({
    meta: [
      { title: "Track Your Order | Aaradhya Rose Nursery" },
      { name: "description", content: "Check the current status of your nursery order securely." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TrackOrderPage,
});

function TrackOrderPage() {
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<Awaited<ReturnType<typeof trackRetailOrder>> | null>(null);
  const [loading, setLoading] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setOrder(null);
    const form = new FormData(event.currentTarget);
    try {
      const result = await trackRetailOrder({
        data: {
          orderNumber: String(form.get("orderId") ?? ""),
          mobile: String(form.get("mobile") ?? ""),
        },
      });
      setOrder(result);
      if (!result)
        setMessage(
          "We could not find an order for these details. Please verify the order ID and mobile number.",
        );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Order tracking is temporarily unavailable.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div>
      <PageHeader
        title="Track Order"
        subtitle="Enter your retail order details to check its latest status."
        trail={[{ label: "Track Order" }]}
      />
      <section className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <form onSubmit={submit} className="rounded-md border border-border bg-card p-6">
          <label className="block text-sm">
            Order ID
            <input
              name="orderId"
              required
              placeholder="VR-ORDER-0001"
              autoCapitalize="characters"
              autoComplete="off"
              className="mt-1 h-11 w-full rounded-md border border-border px-3"
            />
          </label>
          <label className="mt-4 block text-sm">
            Registered mobile number
            <input
              name="mobile"
              required
              pattern="[6-9][0-9]{9}"
              inputMode="tel"
              autoComplete="tel"
              maxLength={10}
              className="mt-1 h-11 w-full rounded-md border border-border px-3"
            />
          </label>
          <button
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            <Search size={16} />
            {loading ? "Checking..." : "Track order"}
          </button>
          {order ? (
            <div className="mt-4 rounded-md bg-secondary p-4 text-sm text-leaf-deep">
              <p className="font-semibold">Order {order.order_number}</p>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                <dt>Status</dt>
                <dd className="text-right capitalize">{order.status.replaceAll("_", " ")}</dd>
                <dt>Payment</dt>
                <dd className="text-right capitalize">{order.payment_status}</dd>
                <dt>Shipping</dt>
                <dd className="text-right capitalize">{order.shipping_method}</dd>
                <dt>Order total</dt>
                <dd className="text-right">₹{Number(order.grand_total).toLocaleString("en-IN")}</dd>
              </dl>
            </div>
          ) : null}
          {message ? (
            <p className="mt-4 rounded-md bg-secondary p-3 text-sm text-leaf-deep">{message}</p>
          ) : null}
        </form>
      </section>
    </div>
  );
}
