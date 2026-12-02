import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { AppLink } from "@/components/site/AppLink";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/cancellation-policy")({
  head: () => ({
    meta: [
      { title: "Cancellation Policy — Aaradhya rose nursary" },
      {
        name: "description",
        content: "How to cancel or amend a retail or wholesale nursery order.",
      },
      { property: "og:title", content: "Cancellation Policy — Aaradhya rose nursary" },
      {
        property: "og:description",
        content: "How to cancel or amend a retail or wholesale nursery order.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absolutePublicUrl("/cancellation-policy") },
    ],
    links: [{ rel: "canonical", href: absolutePublicUrl("/cancellation-policy") }],
  }),
  component: CancellationPolicy,
});

function CancellationPolicy() {
  const sections = [
    {
      h: "Cancellation within 24 hours",
      p: "You may request cancellation of a retail plant order within 24 hours of placing it, provided the order has not already been dispatched. Contact us by phone, WhatsApp or email with your order number. Approved cancellations are free of charge.",
    },
    {
      h: "After 24 hours or dispatch",
      p: "After 24 hours, cancellation is not guaranteed because live plants may already be prepared and packed. Once a consignment has been dispatched it cannot be cancelled, but an eligible damaged or incorrect delivery remains covered by our Return and Refund Policy.",
    },
    {
      h: "Wholesale orders",
      p: "Confirmed bulk orders can be rescheduled once. Cancellation within 48 hours of dispatch attracts a 10% handling fee.",
    },
    {
      h: "Refunds",
      p: "If an eligible prepaid order is cancelled within the 24-hour window, the full amount paid will be refunded to the original payment method. We initiate approved refunds within 5 to 7 working days; your bank or payment provider may take additional time to credit the amount. Cash on Delivery orders have no prepaid amount to refund.",
    },
  ];
  return (
    <div>
      <PageHeader
        title="Cancellation Policy"
        subtitle="How to cancel or amend a retail or wholesale nursery order."
        trail={[{ label: "Cancellation Policy" }]}
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        {sections.map((s) => (
          <section key={s.h} className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg text-leaf-deep">{s.h}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.p}</p>
          </section>
        ))}
        <p className="text-sm text-muted-foreground">
          Questions?{" "}
          <AppLink to="/contact" className="text-primary hover:underline">
            Contact our team
          </AppLink>
          .
        </p>
      </div>
    </div>
  );
}
