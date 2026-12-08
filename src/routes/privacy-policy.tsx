import { createFileRoute } from "@tanstack/react-router";
import { AppLink } from "@/components/site/AppLink";
import { PageHeader } from "@/components/site/PageHeader";
import { contact } from "@/data/catalog";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Aaradhya Rose Nursery" },
      {
        name: "description",
        content: "How Aaradhya Rose Nursery collects, uses and protects your data.",
      },
      { property: "og:title", content: "Privacy Policy | Aaradhya Rose Nursery" },
      {
        property: "og:description",
        content: "How Aaradhya Rose Nursery collects, uses and protects your data.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absolutePublicUrl("/privacy-policy") },
    ],
    links: [{ rel: "canonical", href: absolutePublicUrl("/privacy-policy") }],
  }),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  const sections = [
    {
      h: "Information we collect",
      p: "We may collect your name, mobile number, email address, billing and delivery addresses, order and enquiry history, account details, payment status and communications with our team. For wholesale registration, we may also collect business details and documents such as GST, PAN, registration and identity records.",
    },
    {
      h: "How we use information",
      p: "We use this information to create and secure accounts, process and deliver orders, verify wholesale customers, prepare quotations, provide customer support, prevent fraud, maintain business records and meet legal or tax obligations. With your consent, we may also send offers, nursery updates and plant-care information.",
    },
    {
      h: "Payments and service providers",
      p: "Payments may be handled through UPI or other payment services displayed at checkout. We may share only the information reasonably required by delivery partners, payment providers, hosting providers and professional advisers to complete an order or operate the website. We do not sell or rent personal information.",
    },
    {
      h: "Cookies and local storage",
      p: "The website uses essential cookies for signed-in sessions and browser storage to remember your cart, wishlist and recently viewed products. You can clear these through your browser, but doing so may sign you out or remove saved shopping information.",
    },
    {
      h: "Security and retention",
      p: "We use reasonable administrative and technical safeguards to protect personal information. Information is retained only for as long as needed for the purposes described here, to provide your account or orders, or to satisfy legal, accounting and dispute-resolution requirements. No internet system can be guaranteed to be completely secure.",
    },
    {
      h: "Your choices and rights",
      p: `You may ask to access, correct or delete your personal information, subject to records we must keep by law. You may also withdraw consent for promotional messages at any time by contacting ${contact.email}. Transactional order and account messages may still be sent.`,
    },
    {
      h: "Third-party links and policy updates",
      p: "Links to external websites are provided for convenience and are governed by those websites' own privacy policies. We may update this policy when our services or legal requirements change; the revised version will be posted here with a new effective date.",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Privacy Policy"
        subtitle="How Aaradhya Rose Nursery collects, uses and protects your data."
        trail={[{ label: "Privacy Policy" }]}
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
          Privacy questions or requests?{" "}
          <AppLink to="/contact" className="text-primary hover:underline">
            Contact our team
          </AppLink>
          .
        </p>
      </div>
    </div>
  );
}
