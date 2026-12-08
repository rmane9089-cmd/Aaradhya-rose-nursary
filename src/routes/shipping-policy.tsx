import { createFileRoute } from "@tanstack/react-router";
import { AppLink } from "@/components/site/AppLink";
import { PageHeader } from "@/components/site/PageHeader";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/shipping-policy")({
  head: () => ({
    meta: [
      { title: "Shipping Policy | Aaradhya Rose Nursery" },
      { name: "description", content: "How we pack and deliver plants safely across India." },
      { property: "og:title", content: "Shipping Policy | Aaradhya Rose Nursery" },
      {
        property: "og:description",
        content: "How we pack and deliver plants safely across India.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absolutePublicUrl("/shipping-policy") },
    ],
    links: [{ rel: "canonical", href: absolutePublicUrl("/shipping-policy") }],
  }),
  component: ShippingPolicy,
});

function ShippingPolicy() {
  const sections = [
    {
      h: "Where we deliver",
      p: "We deliver within India to locations serviceable by our courier or transport partners. Delivery availability is checked using the address and pin code supplied with the order. Some live plants or large wholesale consignments may not be available for every location.",
    },
    {
      h: "Dispatch and delivery estimates",
      p: "Retail orders are normally prepared for dispatch within 24 working hours and are generally delivered within 3 to 7 working days after dispatch. Remote locations, weather, public holidays and courier limitations may add 2 to 3 working days. Wholesale consignments are usually dispatched within 2 to 4 working days after order and payment confirmation, unless a different schedule is agreed in the quotation.",
    },
    {
      h: "Packaging",
      p: "Plants are checked before dispatch and packed in ventilated, protective cartons with the pot or root ball secured. We may prune or remove delicate flowers and foliage where reasonably necessary for safer transport; healthy new growth should resume with appropriate care.",
    },
    {
      h: "Shipping charges",
      p: "Retail orders above ₹999 qualify for free standard delivery. A flat ₹79 shipping charge applies to lower-value retail orders. Wholesale freight, special vehicles and delivery to multiple addresses are quoted separately based on destination, size and handling requirements.",
    },
    {
      h: "Address and delivery attempts",
      p: "Customers must provide a complete address, correct pin code and reachable phone number. If a delivery cannot be completed because the address is incorrect, the recipient is unavailable or delivery is refused, any reasonable re-delivery or return charges may be payable by the customer.",
    },
    {
      h: "Delays and tracking",
      p: "Delivery dates are estimates rather than guarantees. We will provide tracking information when available and will help raise an enquiry with the delivery partner if an order is delayed. We are not responsible for delays outside our reasonable control, but your legal rights and any remedy for a lost or undelivered order remain unaffected.",
    },
    {
      h: "Damage in transit",
      p: "Please inspect the package promptly. If a plant or product arrives damaged, unhealthy, missing or incorrect, contact us within 48 hours of delivery and share clear photographs or an unboxing video of the product and packaging. Eligible claims are handled under our Return and Refund Policy.",
    },
    {
      h: "Sundays and public holidays",
      p: "Dispatches and deliveries may not take place on Sundays or public holidays. Working-day estimates exclude these days unless the delivery partner confirms otherwise.",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Shipping Policy"
        subtitle="How we pack and deliver plants safely across India."
        trail={[{ label: "Shipping Policy" }]}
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
