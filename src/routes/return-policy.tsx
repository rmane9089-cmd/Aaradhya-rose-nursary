import { createFileRoute } from "@tanstack/react-router";
import { AppLink } from "@/components/site/AppLink";
import { PageHeader } from "@/components/site/PageHeader";
import { contact } from "@/data/catalog";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/return-policy")({
  head: () => ({
    meta: [
      { title: "Return and Refund Policy | Aaradhya Rose Nursery" },
      {
        name: "description",
        content:
          "Order cancellation, damaged plant replacement and refunds at Aaradhya Rose Nursery.",
      },
      { property: "og:title", content: "Return and Refund Policy | Aaradhya Rose Nursery" },
      {
        property: "og:description",
        content:
          "Order cancellation, damaged plant replacement and refunds at Aaradhya Rose Nursery.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absolutePublicUrl("/return-policy") },
    ],
    links: [{ rel: "canonical", href: absolutePublicUrl("/return-policy") }],
  }),
  component: ReturnPolicy,
});

function ReturnPolicy() {
  const sections = [
    {
      h: "Cancel within 24 hours",
      p: "You may cancel any plant order within 24 hours of placing it. A prepaid order cancelled within this period is eligible for a full refund to the original payment method, even if preparation has started. Cash-on-delivery orders cancelled within this period will be closed without charge.",
    },
    {
      h: "How to request cancellation",
      p: `Send the cancellation request with your order number by phone, WhatsApp or email at ${contact.email} within 24 hours of placing the order. Requests received after 24 hours cannot normally be accepted because live plants may already be packed or dispatched.`,
    },
    {
      h: "Damaged, unhealthy or incorrect items",
      p: "Contact us within 48 hours of delivery if a plant or product arrives damaged, unhealthy, missing, defective or different from what was ordered. Please keep the product and packaging and provide clear photographs or an unboxing video so our team can review the claim.",
    },
    {
      h: "Replacement or refund",
      p: "For an approved claim, we will normally send a replacement at no additional cost. If a suitable replacement is unavailable, or where a refund is otherwise required, we will refund the amount paid for the affected item. This does not limit remedies available under applicable consumer law.",
    },
    {
      h: "Refund timeline",
      p: "Approved refunds are initiated promptly and normally reach the original payment method within 5 to 7 working days. Your bank or payment provider may require additional processing time. Cash-on-delivery refunds may require verified bank or UPI details from the customer.",
    },
    {
      h: "Living plant variation and aftercare",
      p: "Natural differences in plant height, shape, foliage, colour or flowering stage are not defects when the plant is healthy and corresponds to the ordered variety. Once a healthy plant is delivered, damage caused by unsuitable light, watering, soil, repotting, weather, pests or neglect is not eligible for replacement or refund.",
    },
    {
      h: "Non-returnable items",
      p: "Because of their perishable or hygienic nature, healthy live plants, opened seed packets, opened soil or manure and used tools cannot be returned merely because of a change of mind after delivery. This exclusion does not apply to an incorrect, damaged or defective item, or where applicable law provides a remedy.",
    },
    {
      h: "Return instructions",
      p: "Do not send an item back without contacting us first. If a physical return is necessary, our team will confirm the return address and instructions. Approved return shipping for an incorrect or defective item will be arranged or reimbursed by us.",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Return and Refund Policy"
        subtitle="Cancellation, replacement and refund support for your nursery order."
        trail={[{ label: "Return and Refund Policy" }]}
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-sm text-muted-foreground">Effective date: 2 December 2026</p>
        {sections.map((section) => (
          <section key={section.h} className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg text-leaf-deep">{section.h}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{section.p}</p>
          </section>
        ))}
        <p className="text-sm text-muted-foreground">
          Need to cancel an order or report a problem?{" "}
          <AppLink to="/contact" className="text-primary hover:underline">
            Contact our team
          </AppLink>
          .
        </p>
      </div>
    </div>
  );
}
