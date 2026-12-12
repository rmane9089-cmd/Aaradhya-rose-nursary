import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { db, isDatabaseConfigured } from "./db";
import { bundledProducts, type Product } from "@/data/catalog";

// Catalogue queries intentionally select heterogeneous SQL rows before mapping them into Product.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any;

function bundledCatalog() {
  const categories = Array.from(
    new Map(
      bundledProducts.map((product) => [
        product.categorySlug,
        {
          name: product.category,
          slug: product.categorySlug,
          description: `Shop ${product.category} from our nursery catalogue.`,
        },
      ]),
    ).values(),
  );

  return {
    products: bundledProducts,
    categories: categories.map((category, index) => ({
      id: index + 1,
      ...category,
      image: null,
      sortOrder: index,
    })),
  };
}

function jsonArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

const bundledBySlug = new Map(bundledProducts.map((product) => [product.slug, product]));
const isSourceOnlyImage = (path: string) =>
  /^(?:\/src\/|src\/|@\/|\.\.?\/src\/)/i.test(path.trim());
const retiredProductSlugs = new Set([
  "bulk-landscaping-sapling-pack",
  "ceramic-planter-ivory",
  "terracotta-pot-set-of-4",
  "self-watering-planter",
  "hibiscus-plant",
  "lemon-fruit-plant",
  "rose-plant-desi-red",
  "tulsi-plant",
  "anthurium-orange-5-inch-pot",
  "anthurium-pink-5-inch-pot",
  "anthurium-pink-variegated-5-inch-pot",
  "anthurium-red-5-inch-pot",
  "anthurium-red-vine-5-inch-pot",
  "anthurium-white-5-inch-pot",
  "chrysanthemum-yellow-5-inch-pot",
  "syngonium-albo-white-5-inch-pot",
  "syngonium-brownie-5-inch-pot",
  "syngonium-pink-perfection-5-inch-pot",
  "variegated-white-rubber-plant-5-inch-white-pot",
]);

async function loadRetailCatalog() {
  if (!isDatabaseConfigured) return bundledCatalog();

  const [rows, imageRows, categories, offers, offerProducts] = await Promise.all([
    db
      .prepare(
        `SELECT p.*,c.name category,c.slug category_slug
         FROM products p JOIN product_categories c ON c.id=p.category_id
         WHERE p.active=1 AND p.deleted_at IS NULL AND c.active=1 ORDER BY c.sort_order,p.featured DESC,p.id DESC`,
      )
      .all<Row>(),
    db
      .prepare("SELECT product_id,path,sort_order FROM product_images ORDER BY sort_order,id")
      .all<Row>(),
    db
      .prepare(
        "SELECT id,name,slug,description,image,sort_order FROM product_categories WHERE active=1 ORDER BY sort_order,name",
      )
      .all<Row>(),
    db
      .prepare(
        `SELECT * FROM offers WHERE active=1
         AND (starts_at IS NULL OR starts_at<=CURRENT_TIMESTAMP)
         AND (ends_at IS NULL OR ends_at>=CURRENT_TIMESTAMP) ORDER BY id DESC`,
      )
      .all<Row>(),
    db.prepare("SELECT offer_id,product_id FROM offer_products").all<Row>(),
  ]);
  const imageMap = new Map<number, string[]>();
  for (const image of imageRows) {
    const list = imageMap.get(Number(image.product_id)) ?? [];
    list.push(String(image.path));
    imageMap.set(Number(image.product_id), list);
  }
  const offerProductMap = new Map<number, Set<number>>();
  for (const item of offerProducts) {
    const set = offerProductMap.get(Number(item.offer_id)) ?? new Set<number>();
    set.add(Number(item.product_id));
    offerProductMap.set(Number(item.offer_id), set);
  }
  const products: Product[] = rows
    .filter(
      (row) =>
        !["POT-003", "POT-004", "POT-005"].includes(String(row.source_id)) &&
        !retiredProductSlugs.has(String(row.slug)),
    )
    .map((row) => {
      const bundledProduct = bundledBySlug.get(String(row.slug));
      const storedGallery = imageMap.get(Number(row.id)) ?? [];
      if (!storedGallery.length && row.image) storedGallery.push(String(row.image));
      const usesBundledImages = storedGallery.some(isSourceOnlyImage) || !storedGallery.length;
      let gallery = storedGallery.map((path, index) =>
        isSourceOnlyImage(path)
          ? bundledProduct?.gallery[index] || bundledProduct?.image || ""
          : path,
      );
      if (!gallery.length && bundledProduct?.image) gallery.push(...bundledProduct.gallery);
      if (bundledProduct?.galleryLabels?.length) gallery = [...bundledProduct.gallery];
      const groups = jsonArray(row.product_groups);
      if (row.featured && !groups.includes("bestsellers")) groups.push("bestsellers");
      if (row.is_new && !groups.includes("new")) groups.push("new");
      const offer = offers.find((candidate) => {
        const selected = offerProductMap.get(Number(candidate.id));
        if (selected?.size) return selected.has(Number(row.id));
        return !candidate.category_id || Number(candidate.category_id) === Number(row.category_id);
      });
      return {
        id: String(row.sku || row.source_id || `DB-${row.id}`),
        slug: String(row.slug),
        name:
          (bundledProduct?.galleryLabels?.length ? bundledProduct.name : undefined) ||
          String(row.name),
        category: String(row.category),
        categorySlug: String(row.category_slug),
        groups,
        price: Number(row.retail_price),
        mrp: Math.max(Number(row.mrp || 0), Number(row.retail_price)),
        wholesalePrice: Number(row.wholesale_price),
        moq: Number(row.minimum_quantity),
        // Older catalogue summary values are not evidence of genuine customer reviews.
        // Keep them hidden until approved review records become the source of truth.
        rating: 0,
        reviews: 0,
        image:
          (usesBundledImages ? bundledProduct?.image : undefined) ||
          gallery[0] ||
          String(row.image || ""),
        hoverImage:
          (usesBundledImages ? bundledProduct?.hoverImage : undefined) ||
          gallery[1] ||
          gallery[0] ||
          String(row.image || ""),
        gallery,
        galleryLabels: bundledProduct?.galleryLabels,
        galleryTitles: bundledProduct?.galleryTitles,
        galleryDescriptions: bundledProduct?.galleryDescriptions,
        isClientProduct: gallery.length > 1,
        inStock: Number(row.stock) > 0,
        isNew: Boolean(row.is_new),
        wholesale: Boolean(row.wholesale_enabled),
        botanical: String(row.botanical || "Plantae sp."),
        sunlight: row.sunlight || "Bright Indirect",
        water: row.water_requirement || "Medium",
        size: row.size_label || "Medium",
        potSize: String(row.pot_size || "6 inch"),
        potType:
          (bundledProduct?.galleryLabels?.length ? bundledProduct.potType : undefined) ||
          String(row.pot_type || "Nursery Pot"),
        placement: row.placement || "Indoor",
        petSafe: Boolean(row.pet_safe),
        difficulty: row.difficulty || "Easy",
        description:
          (bundledProduct?.galleryLabels?.length ? bundledProduct.description : undefined) ||
          String(row.description || ""),
        care: jsonArray(row.care_instructions),
        offerId: offer ? Number(offer.id) : undefined,
        offerName: offer ? String(offer.name) : undefined,
        offerType: offer?.offer_type,
        offerValue: offer ? Number(offer.discount_value) : undefined,
        offerBuyQuantity: offer ? Number(offer.buy_quantity) : undefined,
        offerRewardQuantity: offer ? Number(offer.reward_quantity) : undefined,
      } as Product;
    });
  return {
    products,
    categories: categories.map((category) => ({
      id: Number(category.id),
      name: String(category.name),
      slug: String(category.slug),
      description: category.description ? String(category.description) : null,
      image: category.image ? String(category.image) : null,
      sortOrder: Number(category.sort_order),
    })),
  };
}

function uniqueProducts(items: Product[]) {
  return [...new Map(items.map((product) => [product.slug, product])).values()];
}

export const getRetailCatalog = createServerFn({ method: "GET" }).handler(loadRetailCatalog);

export type ProductSearchItem = Pick<Product, "id" | "slug" | "name" | "category" | "image">;

export const getCatalogSearchIndex = createServerFn({ method: "GET" }).handler(async () => {
  const catalog = await loadRetailCatalog();
  return catalog.products.map(({ id, slug, name, category, image }) => ({
    id,
    slug,
    name,
    category,
    image,
  })) satisfies ProductSearchItem[];
});

export const getHomeCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const catalog = await loadRetailCatalog();
  const indoor = catalog.products.filter((product) => product.categorySlug === "indoor-plants");
  const outdoor = catalog.products.filter((product) => product.categorySlug === "outdoor-plants");
  const offer = catalog.products.find((product) => product.offerId);
  return {
    ...catalog,
    products: uniqueProducts([
      ...indoor.slice(0, 4),
      ...outdoor.slice(0, 4),
      ...(offer ? [offer] : []),
    ]),
  };
});

export const getProductCatalog = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().trim().min(1).max(180) }))
  .handler(async ({ data }) => {
    const catalog = await loadRetailCatalog();
    const selected = catalog.products.find((product) => product.slug === data.slug);
    if (!selected) return { ...catalog, products: [] };
    const similar = catalog.products
      .filter(
        (product) =>
          product.categorySlug === selected.categorySlug && product.slug !== selected.slug,
      )
      .slice(0, 8);
    const essentials = catalog.products
      .filter((product) => product.groups.includes("essentials"))
      .slice(0, 3);
    return {
      ...catalog,
      products: uniqueProducts([selected, ...similar, ...essentials]),
    };
  });
