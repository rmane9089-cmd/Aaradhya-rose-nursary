import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { images } from "@/data/catalog";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Aaradhya Rose Nursery, Talegaon Pune" },
      {
        name: "description",
        content:
          "Learn about Aaradhya Rose Nursery in Talegaon, Pune, serving home gardeners, landscapers, nurseries and business plant buyers.",
      },
    ],
    links: [{ rel: "canonical", href: absolutePublicUrl("/about") }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div>
      <PageHeader
        title="About Aaradhya Rose Nursery"
        subtitle="Nursery-grown plants for homes, gardens and businesses."
        trail={[{ label: "About Us" }]}
      />
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:items-center">
        <img
          src={images.aboutImg}
          alt="Aaradhya Rose Nursery in Talegaon, Pune"
          className="aspect-[4/3] w-full rounded-md object-cover"
        />
        <div>
          <h2 className="font-display text-2xl text-leaf-deep">Growing responsibly since 2009</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            Aaradhya Rose Nursery is based in Talegaon, Pune, Maharashtra. The nursery supplies
            plants, seeds, planters and gardening essentials for home gardens, balconies and larger
            planting requirements.
          </p>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            We serve home gardeners as well as nurseries, landscapers, institutions, hospitality
            businesses and corporate projects through retail ordering and wholesale enquiries.
          </p>
        </div>
      </section>
    </div>
  );
}
