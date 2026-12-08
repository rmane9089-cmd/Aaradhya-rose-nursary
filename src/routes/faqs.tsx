import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { faqs } from "@/data/catalog";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/faqs")({
  head: () => ({
    meta: [
      { title: "Plant Delivery & Wholesale FAQs | Aaradhya Rose Nursery" },
      {
        name: "description",
        content:
          "Direct answers about plant ordering, delivery availability, damaged orders, payments and wholesale quotations from Aaradhya Rose Nursery.",
      },
      { property: "og:title", content: "Plant Delivery & Wholesale FAQs" },
      {
        property: "og:description",
        content: "Answers about ordering plants, delivery and bulk enquiries.",
      },
      { property: "og:url", content: absolutePublicUrl("/faqs") },
    ],
    links: [{ rel: "canonical", href: absolutePublicUrl("/faqs") }],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <div>
      <PageHeader
        title="Frequently Asked Questions"
        subtitle="Answers about plant care, delivery and wholesale ordering."
        trail={[{ label: "FAQs" }]}
      />
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Accordion type="single" collapsible>
          {faqs.map((item, index) => (
            <AccordionItem key={item.q} value={String(index)}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
