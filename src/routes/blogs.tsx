import { createFileRoute } from "@tanstack/react-router";
import { AppLink } from "@/components/site/AppLink";
import { PageHeader } from "@/components/site/PageHeader";
import { blogs } from "@/data/catalog";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/blogs")({
  head: () => ({
    meta: [
      { title: "Plant Care & Gardening Guides India | Aaradhya Rose Nursery" },
      {
        name: "description",
        content:
          "Read practical plant care, balcony gardening and kitchen garden guides for Indian homes from Aaradhya Rose Nursery.",
      },
      { property: "og:title", content: "Plant Care & Gardening Guides India" },
      {
        property: "og:description",
        content: "Practical plant care and home gardening guidance for Indian conditions.",
      },
      { property: "og:url", content: absolutePublicUrl("/blogs") },
    ],
    links: [{ rel: "canonical", href: absolutePublicUrl("/blogs") }],
  }),
  component: BlogsPage,
});

function BlogsPage() {
  return (
    <div>
      <PageHeader
        title="Gardening Journal"
        subtitle="Practical nursery advice for healthier plants."
        trail={[{ label: "Blogs" }]}
      />
      <section className="mx-auto grid max-w-6xl gap-5 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {blogs.map((post) => (
          <article
            key={post.slug}
            className="overflow-hidden rounded-md border border-border bg-card"
          >
            <img src={post.image} alt={post.title} className="aspect-[16/9] w-full object-cover" />
            <div className="p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-primary">
                {post.category} · {post.read}
              </p>
              <h2 className="mt-2 font-display text-lg text-leaf-deep">{post.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
              <AppLink
                to="/blogs/$slug"
                params={{ slug: post.slug }}
                className="mt-4 inline-block text-sm font-medium text-primary"
              >
                Read article →
              </AppLink>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
