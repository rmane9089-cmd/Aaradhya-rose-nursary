import { createFileRoute, notFound } from "@tanstack/react-router";
import { AppLink } from "@/components/site/AppLink";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { blogs } from "@/data/catalog";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/blogs_/$slug")({
  loader: ({ params }) => {
    const post = blogs.find((item) => item.slug === params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.title} | Aaradhya Rose Nursery`
      : "Garden Journal | Aaradhya Rose Nursery";
    const description = loaderData?.excerpt ?? "Practical gardening advice from our nursery.";
    const canonical = absolutePublicUrl(`/blogs/${loaderData?.slug ?? ""}`);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        {
          property: "og:url",
          content: canonical,
        },
        ...(loaderData
          ? [
              { property: "og:image", content: absolutePublicUrl(loaderData.image) },
              { property: "article:published_time", content: loaderData.datePublished },
              { name: "twitter:title", content: title },
              { name: "twitter:description", content: description },
              { name: "twitter:image", content: absolutePublicUrl(loaderData.image) },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: loaderData
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "BlogPosting",
                    "@id": `${canonical}#article`,
                    headline: loaderData.title,
                    description,
                    image: [absolutePublicUrl(loaderData.image)],
                    datePublished: loaderData.datePublished,
                    author: { "@type": "Person", name: loaderData.author },
                    publisher: { "@id": absolutePublicUrl("/#business") },
                    mainEntityOfPage: canonical,
                    inLanguage: "en-IN",
                  },
                  {
                    "@type": "BreadcrumbList",
                    itemListElement: [
                      {
                        "@type": "ListItem",
                        position: 1,
                        name: "Home",
                        item: absolutePublicUrl("/"),
                      },
                      {
                        "@type": "ListItem",
                        position: 2,
                        name: "Garden Journal",
                        item: absolutePublicUrl("/blogs"),
                      },
                      { "@type": "ListItem", position: 3, name: loaderData.title },
                    ],
                  },
                ],
              }),
            },
          ]
        : [],
    };
  },
  component: BlogPostPage,
});

function BlogPostPage() {
  const post = Route.useLoaderData();
  const related = blogs.filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <article>
      <header className="mx-auto max-w-4xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
        <Breadcrumbs trail={[{ label: "Garden Journal", to: "/blogs" }, { label: post.title }]} />
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          {post.category}
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-leaf-deep sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">{post.excerpt}</p>
        <p className="mt-5 text-sm text-muted-foreground">
          By {post.author} · {post.date} · {post.read}
        </p>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <img
          src={post.image}
          alt={post.title}
          className="aspect-[16/8] w-full rounded-3xl object-cover shadow-soft"
        />
      </div>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 text-base leading-8 sm:px-6 sm:py-14">
        {post.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <section className="border-t border-border bg-secondary/50 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="font-display text-2xl text-leaf-deep">Keep reading</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {related.map((item) => (
              <AppLink
                key={item.slug}
                to="/blogs/$slug"
                params={{ slug: item.slug }}
                className="rounded-2xl border border-border bg-card p-5 shadow-soft"
              >
                <span className="text-xs font-medium text-primary">{item.category}</span>
                <span className="mt-2 block font-display text-lg text-leaf-deep">{item.title}</span>
              </AppLink>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
