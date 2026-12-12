import heroIndoor from "@/assets/hero-1.webp";
import heroIndoorMobile from "@/assets/hero-1-768.webp";
import heroWholesale from "@/assets/hero-2.webp";
import heroWholesaleMobile from "@/assets/hero-2-768.webp";
import heroBalcony from "@/assets/hero-3.webp";
import heroBalconyMobile from "@/assets/hero-3-768.webp";
import heroSeasonal from "@/assets/hero-4.webp";
import heroSeasonalMobile from "@/assets/hero-4-768.webp";
import bannerSeasonal from "@/assets/banner-seasonal.jpg";
import corporateImg from "@/assets/corporate.jpg";
import aboutImg from "@/assets/about-nursery-v2.webp";
import pIndoor from "@/assets/p-indoor.webp";
import pFlowering from "@/assets/p-flowering.webp";
import pSeeds from "@/assets/p-seeds.webp";
import pPots from "@/assets/p-pots.webp";
import pTools from "@/assets/p-tools.webp";
import pFertilizer from "@/assets/p-fertilizer.webp";
import pKit from "@/assets/p-kit.webp";
import pSnake from "@/assets/p-snake.webp";
import { newIndoorImages, replacementIndoorImages } from "@/assets/Indoor-webp";
import { outdoorImages } from "@/assets/Outdoor-plants";
import { potImages } from "@/assets/POTS";

export const images = {
  heroIndoor,
  heroWholesale,
  heroBalcony,
  heroSeasonal,
  bannerSeasonal,
  corporateImg,
  aboutImg,
  pIndoor,
  pFlowering,
  pSeeds,
  pPots,
  pTools,
  pFertilizer,
  pKit,
  pSnake,
};

export const contact = {
  phone: "+91 77449 02148",
  phoneHref: "tel:+917744902148",
  whatsapp: "+91 77449 02148",
  whatsappHref: "https://wa.me/917744902148",
  email: "rmane9089@gmail.com",
  wholesaleEmail: "rmane9089@gmail.com",
  instagramHref: "https://www.instagram.com/aaradhya.rose.nursury/",
  facebookHref: "https://www.facebook.com/aaradhya.rose.nursury/",
  address: "Survey No. 42, Green Belt Road, Talegaon, Pune, Maharashtra 410507",
  hours: "Mon – Sat: 9:00 AM – 5:30 PM | Sun: 9:00 AM – 1:00 PM",
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  groups: string[];
  price: number;
  mrp: number;
  wholesalePrice: number;
  moq: number;
  rating: number;
  reviews: number;
  image: string;
  hoverImage: string;
  gallery: string[];
  galleryLabels?: string[] | undefined;
  galleryTitles?: string[] | undefined;
  galleryDescriptions?: string[] | undefined;
  isClientProduct: boolean;
  inStock: boolean;
  isNew?: boolean | undefined;
  wholesale?: boolean | undefined;
  botanical: string;
  sunlight: "Bright Indirect" | "Full Sun" | "Partial Shade" | "Low Light";
  water: "Low" | "Medium" | "High";
  size: "Small" | "Medium" | "Large";
  potSize: string;
  potType: string;
  placement: "Indoor" | "Outdoor";
  petSafe: boolean;
  difficulty: "Easy" | "Moderate";
  description: string;
  care: string[];
  offerId?: number | undefined;
  offerName?: string | undefined;
  offerType?: "percentage" | "fixed" | "buy_x_get_percentage" | undefined;
  offerValue?: number | undefined;
  offerBuyQuantity?: number | undefined;
  offerRewardQuantity?: number | undefined;
};

type Seed = Partial<Product> & {
  name: string;
  category: string;
  price: number;
  mrp: number;
  image: string;
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const catSlug: Record<string, string> = {
  "Indoor Plants": "indoor-plants",
  "Outdoor Plants": "outdoor-plants",
  "Flowering Plants": "flowering-plants",
  Seeds: "seeds",
  "Pots & Planters": "pots-planters",
  "Gardening Tools": "gardening-tools",
  "Fertilizers & Manures": "fertilizers-manures",
  "Gardening Kits": "gardening-kits",
};

function make(seed: Seed, i: number): Product {
  const sourceName = seed.name;
  const name = sourceName.replace(/\s*-\s*[56]\s*inch(?:\s+(?:brown|black|white))?\s+pot$/i, "");
  const category = seed.category;
  const hoverImage = seed.hoverImage ?? seed.gallery?.[1] ?? seed.image;
  const potColor = sourceName.match(/\b(Brown|Black|White) Pot\b/i)?.[1];
  // Preserve every selling price. Products without an existing markdown receive
  // a compare-at MRP so the storefront can consistently show the discount row.
  const mrp = seed.mrp > seed.price ? seed.mrp : Math.round(seed.price / 0.62);
  return {
    id: seed.id ?? `VR-${1000 + i}`,
    slug: slugify(sourceName),
    name,
    category,
    categorySlug: catSlug[category] ?? slugify(category),
    groups: seed.groups ?? [],
    price: seed.price,
    mrp,
    wholesalePrice: seed.wholesalePrice ?? Math.round(seed.price * 0.62),
    moq: seed.moq ?? 25,
    rating: seed.rating ?? 0,
    reviews: seed.reviews ?? 0,
    image: seed.image,
    hoverImage,
    gallery: seed.gallery ?? Array.from(new Set([seed.image, hoverImage])),
    galleryLabels: seed.galleryLabels,
    galleryTitles: seed.galleryTitles,
    galleryDescriptions: seed.galleryDescriptions,
    isClientProduct: seed.gallery !== undefined,
    inStock: seed.inStock ?? true,
    isNew: seed.isNew ?? false,
    wholesale: seed.wholesale ?? true,
    botanical: seed.botanical ?? "Plantae sp.",
    sunlight: seed.sunlight ?? "Bright Indirect",
    water: seed.water ?? "Medium",
    size: seed.size ?? "Medium",
    potSize: seed.potSize ?? "6 inch",
    potType: seed.potType ?? (potColor ? `${potColor} Pot` : "Nursery Pot"),
    placement: seed.placement ?? "Indoor",
    petSafe: seed.petSafe ?? true,
    difficulty: seed.difficulty ?? "Easy",
    description:
      seed.description ??
      `${name} is nursery-grown at our Pune farm, hardened for Indian weather and dispatched in protective packaging so it reaches you healthy and ready to grow.`,
    care: seed.care ?? [
      "Water when the top 2 inches of soil feel dry.",
      "Keep away from harsh afternoon sun for the first two weeks.",
      "Feed with organic vermicompost once every 30 days.",
      "Wipe leaves gently once a fortnight to keep pores clean.",
    ],
  };
}

const seeds: Seed[] = [
  {
    name: "Tulsi Plant",
    category: "Outdoor Plants",
    price: 179,
    mrp: 249,
    image: pFlowering,
    hoverImage: pIndoor,
    groups: ["vastu", "medicinal", "bestsellers", "balcony"],
    botanical: "Ocimum tenuiflorum",
    placement: "Outdoor",
    sunlight: "Full Sun",
  },
  {
    name: "Rose Plant Desi Red",
    category: "Flowering Plants",
    price: 329,
    mrp: 499,
    image: pFlowering,
    hoverImage: pIndoor,
    groups: ["flowering", "balcony", "full-sun", "bestsellers"],
    botanical: "Rosa indica",
    placement: "Outdoor",
    sunlight: "Full Sun",
    water: "High",
  },
  {
    name: "Aloe Vera",
    category: "Outdoor Plants",
    price: 199,
    mrp: 299,
    image: pSnake,
    hoverImage: pIndoor,
    groups: ["medicinal", "low-maintenance", "balcony"],
    botanical: "Aloe barbadensis",
    sunlight: "Partial Shade",
    water: "Low",
  },
  {
    name: "Hibiscus Plant",
    category: "Flowering Plants",
    price: 379,
    mrp: 549,
    image: pFlowering,
    hoverImage: pSeeds,
    groups: ["flowering", "full-sun", "outdoor"],
    botanical: "Hibiscus rosa-sinensis",
    placement: "Outdoor",
    sunlight: "Full Sun",
  },
  {
    name: "Bougainvillea Pink",
    category: "Flowering Plants",
    price: 449,
    mrp: 649,
    image: pFlowering,
    hoverImage: pIndoor,
    groups: ["flowering", "full-sun", "outdoor", "new"],
    botanical: "Bougainvillea glabra",
    placement: "Outdoor",
    sunlight: "Full Sun",
    size: "Large",
  },
  {
    name: "Jasmine Mogra",
    category: "Flowering Plants",
    price: 299,
    mrp: 429,
    image: pFlowering,
    hoverImage: pSnake,
    groups: ["flowering", "balcony", "vastu"],
    botanical: "Jasminum sambac",
    placement: "Outdoor",
    sunlight: "Full Sun",
  },
  {
    name: "Lemon Fruit Plant",
    category: "Outdoor Plants",
    price: 549,
    mrp: 799,
    image: pFlowering,
    hoverImage: pSeeds,
    groups: ["fruit", "outdoor", "full-sun"],
    botanical: "Citrus limon",
    placement: "Outdoor",
    sunlight: "Full Sun",
    size: "Large",
  },
  {
    id: "OUT-001",
    name: "China Doll Green - 12 Inch Pot",
    category: "Outdoor Plants",
    price: 699,
    mrp: 999,
    image: outdoorImages.chinaDollCard,
    gallery: [outdoorImages.chinaDoll],
    groups: ["new", "outdoor", "balcony"],
    botanical: "Radermachera sinica",
    placement: "Outdoor",
    sunlight: "Partial Shade",
    potSize: "12 inch",
    size: "Large",
    wholesale: false,
  },
  {
    id: "OUT-002",
    name: "Golden Cypress - 8 Inch Pot",
    category: "Outdoor Plants",
    price: 199,
    mrp: 299,
    image: outdoorImages.goldenCypressCard,
    gallery: [outdoorImages.goldenCypress],
    groups: ["new", "outdoor", "full-sun", "low-maintenance"],
    botanical: "Cupressus macrocarpa Goldcrest",
    placement: "Outdoor",
    sunlight: "Full Sun",
    water: "Medium",
    potSize: "8 inch",
    wholesale: false,
  },
  {
    id: "OUT-003",
    name: "Golden Thuja - 16 Inch Pot",
    category: "Outdoor Plants",
    price: 640,
    mrp: 899,
    image: outdoorImages.goldenThujaCard[0],
    hoverImage: outdoorImages.goldenThujaCard[1],
    gallery: [...outdoorImages.goldenThuja],
    groups: ["new", "outdoor", "full-sun", "landscaping"],
    botanical: "Platycladus orientalis Aurea Nana",
    placement: "Outdoor",
    sunlight: "Full Sun",
    potSize: "16 inch",
    size: "Large",
    wholesale: false,
  },
  {
    id: "OUT-004",
    name: "Grafted Bougainvillea - 16 Inch Round Pot",
    category: "Outdoor Plants",
    price: 19999,
    mrp: 24999,
    image: outdoorImages.graftedBougainvilleaCard,
    gallery: [outdoorImages.graftedBougainvillea],
    groups: ["new", "outdoor", "flowering", "full-sun", "landscaping"],
    botanical: "Bougainvillea glabra",
    placement: "Outdoor",
    sunlight: "Full Sun",
    water: "Low",
    potSize: "16 inch",
    potType: "Round Pot",
    size: "Large",
    wholesale: false,
  },
  {
    id: "OUT-005",
    name: "Yellow Hibiscus - 6 Inch Pot",
    category: "Outdoor Plants",
    price: 99,
    mrp: 149,
    image: outdoorImages.yellowHibiscusCard,
    gallery: [outdoorImages.yellowHibiscus],
    groups: ["new", "outdoor", "flowering", "full-sun"],
    botanical: "Hibiscus rosa-sinensis",
    placement: "Outdoor",
    sunlight: "Full Sun",
    water: "High",
    potSize: "6 inch",
    wholesale: false,
  },
  {
    id: "OUT-006",
    name: "Ixora Red - 9 x 9 Grow Bag",
    category: "Outdoor Plants",
    price: 89,
    mrp: 149,
    image: outdoorImages.ixoraCard[0],
    hoverImage: outdoorImages.ixoraCard[1],
    gallery: [...outdoorImages.ixora],
    groups: ["new", "outdoor", "flowering", "full-sun"],
    botanical: "Ixora coccinea",
    placement: "Outdoor",
    sunlight: "Full Sun",
    water: "Medium",
    potSize: "9 x 9 inch",
    potType: "Grow Bag",
    wholesale: false,
  },
  {
    id: "OUT-007",
    name: "Fiddle Leaf Fig - 8 Inch Pot",
    category: "Outdoor Plants",
    price: 449,
    mrp: 649,
    image: outdoorImages.fiddleLeafFigCard,
    gallery: [outdoorImages.fiddleLeafFig],
    groups: ["new", "outdoor", "balcony"],
    botanical: "Ficus lyrata",
    placement: "Outdoor",
    sunlight: "Partial Shade",
    potSize: "8 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    id: "OUT-008",
    name: "Red Velvet Plant - 6 Inch Pot",
    category: "Outdoor Plants",
    price: 149,
    mrp: 229,
    image: outdoorImages.redVelvetCard,
    gallery: [outdoorImages.redVelvet],
    groups: ["new", "outdoor", "foliage"],
    botanical: "Acalypha wilkesiana",
    placement: "Outdoor",
    sunlight: "Partial Shade",
    potSize: "6 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    id: "OUT-009",
    name: "Tagar Plant - 8 x 8 Grow Bag",
    category: "Outdoor Plants",
    price: 89,
    mrp: 149,
    image: outdoorImages.tagarCard,
    gallery: [outdoorImages.tagar],
    groups: ["new", "outdoor", "flowering", "full-sun"],
    botanical: "Tabernaemontana divaricata",
    placement: "Outdoor",
    sunlight: "Full Sun",
    potSize: "8 x 8 inch",
    potType: "Grow Bag",
    wholesale: false,
  },
  {
    id: "OUT-010",
    name: "Vibrant Variegated Croton",
    category: "Outdoor Plants",
    price: 399,
    mrp: 599,
    image: outdoorImages.variegatedCrotonCard,
    gallery: [outdoorImages.variegatedCroton],
    groups: ["new", "outdoor", "foliage", "balcony"],
    botanical: "Codiaeum variegatum",
    placement: "Outdoor",
    sunlight: "Partial Shade",
    potSize: "8 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    id: "OUT-011",
    name: "ZZ Plant - 6 Inch Pot",
    category: "Outdoor Plants",
    price: 149,
    mrp: 229,
    image: outdoorImages.zzPlantCard,
    gallery: [outdoorImages.zzPlant],
    groups: ["new", "outdoor", "low-maintenance", "balcony"],
    botanical: "Zamioculcas zamiifolia",
    placement: "Outdoor",
    sunlight: "Partial Shade",
    water: "Low",
    potSize: "6 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Marigold Seeds",
    category: "Seeds",
    price: 79,
    mrp: 129,
    image: pSeeds,
    hoverImage: pFlowering,
    groups: ["seeds", "flower-seeds", "seasonal", "bestsellers"],
    botanical: "Tagetes erecta",
    placement: "Outdoor",
    sunlight: "Full Sun",
    moq: 100,
    wholesalePrice: 42,
  },
  {
    name: "Tomato Seeds Hybrid",
    category: "Seeds",
    price: 99,
    mrp: 149,
    image: pSeeds,
    hoverImage: pKit,
    groups: ["seeds", "vegetable-seeds", "seasonal"],
    botanical: "Solanum lycopersicum",
    placement: "Outdoor",
    sunlight: "Full Sun",
    moq: 100,
    wholesalePrice: 55,
  },
  {
    name: "Coriander Seeds",
    category: "Seeds",
    price: 59,
    mrp: 99,
    image: pSeeds,
    hoverImage: pKit,
    groups: ["seeds", "herb-seeds", "seasonal", "bestsellers"],
    botanical: "Coriandrum sativum",
    placement: "Outdoor",
    moq: 100,
    wholesalePrice: 32,
  },
  {
    name: "Microgreen Starter Seeds",
    category: "Seeds",
    price: 149,
    mrp: 229,
    image: pSeeds,
    hoverImage: pKit,
    groups: ["seeds", "microgreen", "new"],
    botanical: "Mixed micro varieties",
    moq: 50,
  },
  {
    name: "Sunflower Seeds",
    category: "Seeds",
    price: 89,
    mrp: 139,
    image: pSeeds,
    hoverImage: pFlowering,
    groups: ["seeds", "flower-seeds", "seasonal"],
    botanical: "Helianthus annuus",
    placement: "Outdoor",
    sunlight: "Full Sun",
    moq: 100,
  },
  {
    name: "Organic Vermicompost 5kg",
    category: "Fertilizers & Manures",
    price: 299,
    mrp: 449,
    image: pFertilizer,
    hoverImage: pKit,
    groups: ["essentials", "bestsellers", "manure"],
    botanical: "Organic input",
    moq: 20,
  },
  {
    name: "Cocopeat Block 5kg",
    category: "Fertilizers & Manures",
    price: 249,
    mrp: 379,
    image: pFertilizer,
    hoverImage: pKit,
    groups: ["essentials", "manure"],
    botanical: "Coir pith",
    moq: 20,
  },
  {
    name: "Neem Cake Powder 2kg",
    category: "Fertilizers & Manures",
    price: 219,
    mrp: 329,
    image: pFertilizer,
    hoverImage: pSeeds,
    groups: ["essentials", "manure", "new"],
    botanical: "Azadirachta indica cake",
    moq: 20,
  },
  {
    id: "POT-001",
    name: "Arty Round Plastic Pot - 6 Inch",
    category: "Pots & Planters",
    price: 149,
    mrp: 229,
    image: potImages.artyRound[0],
    hoverImage: potImages.artyRound[1],
    gallery: [...potImages.artyRound],
    groups: ["essentials", "new"],
    botanical: "Durable plastic",
    moq: 12,
    potSize: "6 inch",
    potType: "Plastic Pot",
    petSafe: true,
  },
  {
    id: "POT-002",
    name: "Dura Plastic Pot - 5 Inch",
    category: "Pots & Planters",
    price: 99,
    mrp: 149,
    image: potImages.dura[0],
    gallery: [...potImages.dura],
    groups: ["essentials", "new"],
    botanical: "Durable plastic",
    moq: 12,
    potSize: "5 inch",
    potType: "Plastic Pot",
    petSafe: true,
  },
  {
    id: "POT-006",
    name: "Classic White Pot - 8 Inch",
    category: "Pots & Planters",
    price: 159,
    mrp: 249,
    image: potImages.classicEightInch[0],
    hoverImage: potImages.classicEightInch[3],
    gallery: [...potImages.classicEightInch],
    galleryLabels: ["White", "White", "White", "Purple", "Purple", "Brown", "Black", "Black"],
    galleryDescriptions: [
      "A clean white 8-inch ribbed plastic pot that brightens indoor shelves, balconies and tabletops. Lightweight, durable and easy to clean.",
      "An alternate front view of the white 8-inch ribbed plastic pot, showing its tapered shape and vertical textured finish.",
      "A top view of the white 8-inch pot, showing the smooth interior and wide planting opening.",
      "A vibrant purple 8-inch ribbed plastic pot that adds a bold pop of colour to indoor and balcony plants. Lightweight, durable and easy to clean.",
      "A top view of the purple 8-inch pot, showing its planting space and drainage holes.",
      "A warm brown 8-inch ribbed plastic pot with an earthy finish that complements foliage and flowering plants. Lightweight, durable and easy to clean.",
      "A modern black 8-inch ribbed plastic pot that creates a strong contrast with green foliage. Lightweight, durable and easy to clean.",
      "A top view of the black ribbed pot, showing its deep planting space and removable drainage base.",
    ],
    groups: ["essentials", "new"],
    botanical: "Durable plastic",
    moq: 12,
    potSize: "8 inch",
    potType: "White Plastic Pot",
    description:
      "A clean white 8-inch ribbed plastic pot that brightens indoor shelves, balconies and tabletops. Lightweight, durable and easy to clean.",
    petSafe: true,
  },
  {
    id: "POT-007",
    name: "Ribbed Plastic Pot",
    category: "Pots & Planters",
    price: 199,
    mrp: 299,
    image: potImages.ribbed[0],
    hoverImage: potImages.ribbed[1],
    gallery: [...potImages.ribbed],
    groups: ["essentials", "new"],
    botanical: "Durable plastic",
    moq: 12,
    potType: "Ribbed Plastic Pot",
    petSafe: true,
  },
  {
    id: "POT-008",
    name: "Grey & White Plastic Pot",
    category: "Pots & Planters",
    price: 199,
    mrp: 299,
    image: potImages.greyWhite[0],
    hoverImage: potImages.greyWhite[1],
    gallery: [...potImages.greyWhite],
    groups: ["essentials", "new"],
    botanical: "Durable plastic",
    moq: 12,
    potType: "Plastic Pot",
    petSafe: true,
  },
  {
    id: "POT-009",
    name: "Orange Round Plastic Pot",
    category: "Pots & Planters",
    price: 149,
    mrp: 229,
    image: potImages.orangeRound[0],
    gallery: [...potImages.orangeRound],
    groups: ["essentials", "new"],
    botanical: "Durable plastic",
    moq: 12,
    potType: "Round Plastic Pot",
    petSafe: true,
  },
  {
    id: "POT-010",
    name: "Red Round Plastic Pot - 7 Inch",
    category: "Pots & Planters",
    price: 149,
    mrp: 229,
    image: potImages.redRound[0],
    gallery: [...potImages.redRound],
    groups: ["essentials", "new"],
    botanical: "Durable plastic",
    moq: 12,
    potSize: "7 inch",
    potType: "Round Plastic Pot",
    petSafe: true,
  },
  {
    id: "POT-011",
    name: "White Round Plastic Pot - 5 Inch",
    category: "Pots & Planters",
    price: 99,
    mrp: 149,
    image: potImages.whiteRound[0],
    gallery: [...potImages.whiteRound],
    groups: ["essentials", "new"],
    botanical: "Durable plastic",
    moq: 12,
    potSize: "5 inch",
    potType: "Round Plastic Pot",
    petSafe: true,
  },
  {
    id: "POT-012",
    name: "Colourful Nursery Pot",
    category: "Pots & Planters",
    price: 99,
    mrp: 149,
    image: potImages.nurseryRound[0],
    hoverImage: potImages.nurseryRound[1],
    gallery: [...potImages.nurseryRound],
    groups: ["essentials", "new"],
    botanical: "Durable plastic",
    moq: 12,
    potType: "Nursery Pot",
    petSafe: true,
  },
  {
    id: "POT-013",
    name: "Colourful Decorative Stones",
    category: "Pots & Planters",
    price: 199,
    mrp: 299,
    image: potImages.decorativeStones[0],
    gallery: [...potImages.decorativeStones],
    groups: ["essentials", "new"],
    botanical: "Decorative stone",
    moq: 12,
    potType: "Planter Decoration",
    petSafe: true,
  },
  {
    name: "Gardening Tool Kit 5 Piece",
    category: "Gardening Tools",
    price: 799,
    mrp: 1199,
    image: pTools,
    hoverImage: pKit,
    groups: ["essentials", "bestsellers"],
    botanical: "Carbon steel & beech wood",
    moq: 10,
  },
  {
    name: "Pruning Secateur Pro",
    category: "Gardening Tools",
    price: 499,
    mrp: 749,
    image: pTools,
    hoverImage: pKit,
    groups: ["essentials"],
    botanical: "Stainless steel",
    moq: 10,
  },
  {
    name: "Watering Can 5L",
    category: "Gardening Tools",
    price: 399,
    mrp: 599,
    image: pTools,
    hoverImage: pPots,
    groups: ["essentials", "new"],
    botanical: "Powder coated metal",
    moq: 10,
  },
  {
    name: "Kitchen Garden Grow Kit",
    category: "Gardening Kits",
    price: 999,
    mrp: 1499,
    image: pKit,
    hoverImage: pSeeds,
    groups: ["kits", "bestsellers", "new"],
    botanical: "Complete grow set",
    moq: 10,
  },
  {
    name: "Balcony Herb Kit",
    category: "Gardening Kits",
    price: 849,
    mrp: 1249,
    image: pKit,
    hoverImage: pSeeds,
    groups: ["kits", "balcony"],
    botanical: "Herb starter set",
    moq: 10,
  },
  {
    name: "Microgreens Grow Kit",
    category: "Gardening Kits",
    price: 749,
    mrp: 1099,
    image: pKit,
    hoverImage: pSeeds,
    groups: ["kits", "new"],
    botanical: "Micro grow set",
    moq: 10,
  },
  {
    name: "Bulk Landscaping Sapling Pack",
    category: "Outdoor Plants",
    price: 4999,
    mrp: 6999,
    image: pFlowering,
    hoverImage: pIndoor,
    groups: ["wholesale", "landscaping"],
    botanical: "Mixed avenue saplings",
    placement: "Outdoor",
    sunlight: "Full Sun",
    moq: 5,
    wholesalePrice: 3499,
    size: "Large",
  },
  {
    name: "Anthurium Brown - 5 Inch Pot",
    category: "Indoor Plants",
    price: 329,
    mrp: 329,
    image: newIndoorImages.anthuriumBrown[0],
    gallery: [...newIndoorImages.anthuriumBrown],
    groups: ["new", "indoor", "flowering", "office"],
    botanical: "Anthurium andraeanum",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Anthurium Orange - 5 Inch Pot",
    category: "Indoor Plants",
    price: 329,
    mrp: 329,
    image: newIndoorImages.anthuriumOrange[0],
    gallery: [...newIndoorImages.anthuriumOrange],
    groups: ["new", "indoor", "flowering", "office"],
    botanical: "Anthurium andraeanum",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Anthurium Pink - 5 Inch Pot",
    category: "Indoor Plants",
    price: 329,
    mrp: 329,
    image: newIndoorImages.anthuriumPink[0],
    gallery: [...newIndoorImages.anthuriumPink],
    groups: ["new", "indoor", "flowering", "office"],
    botanical: "Anthurium andraeanum",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Anthurium Pink Variegated - 5 Inch Pot",
    category: "Indoor Plants",
    price: 329,
    mrp: 329,
    image: newIndoorImages.anthuriumPinkVariegated[0],
    gallery: [...newIndoorImages.anthuriumPinkVariegated],
    groups: ["new", "indoor", "flowering", "office"],
    botanical: "Anthurium andraeanum",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Anthurium Red - 5 Inch Pot",
    category: "Indoor Plants",
    price: 329,
    mrp: 329,
    image: newIndoorImages.anthuriumRed[0],
    hoverImage: newIndoorImages.anthuriumRed[1],
    gallery: [...newIndoorImages.anthuriumRed],
    groups: ["new", "indoor", "flowering", "office"],
    botanical: "Anthurium andraeanum",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Anthurium Red Vine - 5 Inch Pot",
    category: "Indoor Plants",
    price: 329,
    mrp: 329,
    image: newIndoorImages.anthuriumRedVine[0],
    gallery: [...newIndoorImages.anthuriumRedVine],
    groups: ["new", "indoor", "flowering", "office"],
    botanical: "Anthurium andraeanum",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Anthurium White - 5 Inch Pot",
    category: "Indoor Plants",
    price: 329,
    mrp: 329,
    image: newIndoorImages.anthuriumWhite[0],
    gallery: [...newIndoorImages.anthuriumWhite],
    groups: ["new", "indoor", "flowering", "office"],
    botanical: "Anthurium andraeanum",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Calathea Peacock - 6 Inch Pot",
    category: "Indoor Plants",
    price: 699,
    mrp: 699,
    image: newIndoorImages.calatheaPeacock[0],
    hoverImage: newIndoorImages.calatheaPeacock[1],
    gallery: [...newIndoorImages.calatheaPeacock],
    groups: ["new", "indoor", "low-light"],
    botanical: "Goeppertia makoyana",
    sunlight: "Low Light",
    water: "High",
    potSize: "6 inch",
    wholesale: false,
  },
  {
    name: "Chamaedorea Elegans - 5 Inch Pot",
    category: "Indoor Plants",
    price: 299,
    mrp: 299,
    image: newIndoorImages.chamaedoreaElegans[0],
    hoverImage: newIndoorImages.chamaedoreaElegans[1],
    gallery: [...newIndoorImages.chamaedoreaElegans],
    groups: ["new", "indoor", "air-purifying", "office"],
    botanical: "Chamaedorea elegans",
    sunlight: "Low Light",
    potSize: "5 inch",
    petSafe: true,
    wholesale: false,
  },
  {
    name: "Chrysanthemum Brownie - 5 Inch Pot",
    category: "Indoor Plants",
    price: 199,
    mrp: 199,
    image: newIndoorImages.chrysanthemumBrownie[0],
    hoverImage: newIndoorImages.chrysanthemumBrownie[1],
    gallery: [...newIndoorImages.chrysanthemumBrownie],
    groups: ["new", "indoor", "flowering"],
    botanical: "Chrysanthemum morifolium",
    sunlight: "Bright Indirect",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Chrysanthemum Yellow - 5 Inch Pot",
    category: "Indoor Plants",
    price: 199,
    mrp: 199,
    image: newIndoorImages.chrysanthemumYellow[0],
    gallery: [...newIndoorImages.chrysanthemumYellow],
    groups: ["new", "indoor", "flowering"],
    botanical: "Chrysanthemum morifolium",
    sunlight: "Bright Indirect",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Dracaena Dara Singh - 5 Inch Pot",
    category: "Indoor Plants",
    price: 299,
    mrp: 299,
    image: newIndoorImages.dracaenaDaraSingh[0],
    gallery: [...newIndoorImages.dracaenaDaraSingh],
    groups: ["new", "indoor", "low-maintenance", "office"],
    botanical: "Dracaena fragrans",
    water: "Low",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Green Umbrella Plant - 5 Inch Pot",
    category: "Indoor Plants",
    price: 349,
    mrp: 349,
    image: newIndoorImages.greenUmbrellaPlant[0],
    gallery: [...newIndoorImages.greenUmbrellaPlant],
    groups: ["new", "indoor", "office"],
    botanical: "Heptapleurum arboricola",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Philodendron Green Xanadu - 5 Inch Pot",
    category: "Indoor Plants",
    price: 249,
    mrp: 249,
    image: newIndoorImages.philodendronGreenXanadu[0],
    hoverImage: newIndoorImages.philodendronGreenXanadu[1],
    gallery: [...newIndoorImages.philodendronGreenXanadu],
    groups: ["new", "indoor", "office"],
    botanical: "Thaumatophyllum xanadu",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Syngonium Airo Green - 5 Inch Pot",
    category: "Indoor Plants",
    price: 249,
    mrp: 249,
    image: newIndoorImages.syngoniumAiroGreen[0],
    gallery: [...newIndoorImages.syngoniumAiroGreen],
    groups: ["new", "indoor", "low-light"],
    botanical: "Syngonium podophyllum",
    sunlight: "Low Light",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Syngonium Albo White - 5 Inch Pot",
    category: "Indoor Plants",
    price: 249,
    mrp: 249,
    image: newIndoorImages.syngoniumAlboWhite[0],
    gallery: [...newIndoorImages.syngoniumAlboWhite],
    groups: ["new", "indoor", "low-light"],
    botanical: "Syngonium podophyllum 'Albo'",
    sunlight: "Low Light",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Syngonium Brownie - 5 Inch Pot",
    category: "Indoor Plants",
    price: 249,
    mrp: 249,
    image: newIndoorImages.syngoniumBrownie[0],
    gallery: [...newIndoorImages.syngoniumBrownie],
    groups: ["new", "indoor", "low-light"],
    botanical: "Syngonium podophyllum",
    sunlight: "Low Light",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Syngonium Pink Perfection - 5 Inch Pot",
    category: "Indoor Plants",
    price: 249,
    mrp: 249,
    image: newIndoorImages.syngoniumPinkPerfection[0],
    gallery: [...newIndoorImages.syngoniumPinkPerfection],
    groups: ["new", "indoor", "low-light"],
    botanical: "Syngonium podophyllum 'Pink Perfection'",
    sunlight: "Low Light",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Variegated Alpinia - 5 Inch Pot",
    category: "Indoor Plants",
    price: 549,
    mrp: 549,
    image: newIndoorImages.variegatedAlpinia[0],
    hoverImage: newIndoorImages.variegatedAlpinia[1],
    gallery: [...newIndoorImages.variegatedAlpinia],
    groups: ["new", "indoor", "premium"],
    botanical: "Alpinia zerumbet 'Variegata'",
    potSize: "5 inch",
    wholesale: false,
  },
  {
    name: "Aglaonema Ellen - 6 Inch Brown Pot",
    category: "Indoor Plants",
    price: 450,
    mrp: 450,
    image: replacementIndoorImages.aglaonemaEllen[0],
    gallery: [...replacementIndoorImages.aglaonemaEllen],
    groups: ["new", "indoor", "low-light", "office"],
    botanical: "Aglaonema 'Ellen'",
    sunlight: "Low Light",
    water: "Medium",
    size: "Medium",
    potSize: "6 inch",
    petSafe: false,
    difficulty: "Easy",
    wholesale: false,
    description:
      "Aglaonema Ellen is an easy-care indoor plant supplied in a 6-inch brown nursery pot.",
  },
  {
    name: "Aglaonema Lady Valentine - 5 Inch Pot",
    category: "Indoor Plants",
    price: 449,
    mrp: 449,
    image: replacementIndoorImages.redAglaonema[0],
    hoverImage: replacementIndoorImages.redAglaonema[1],
    gallery: [...replacementIndoorImages.redAglaonema],
    groups: ["new", "indoor", "office"],
    botanical: "Aglaonema 'Lady Valentine'",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Aglaonema Pink - 6 Inch Brown Pot",
    category: "Indoor Plants",
    price: 449,
    mrp: 449,
    image: replacementIndoorImages.pinkAglaonema[0],
    hoverImage: replacementIndoorImages.pinkAglaonema[1],
    gallery: [...replacementIndoorImages.pinkAglaonema],
    groups: ["new", "indoor", "office"],
    botanical: "Aglaonema sp.",
    potSize: "6 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Aglaonema Silver Line - 5 Inch Black Pot",
    category: "Indoor Plants",
    price: 399,
    mrp: 399,
    image: replacementIndoorImages.aglaonemaSilverLine[0],
    gallery: [...replacementIndoorImages.aglaonemaSilverLine],
    groups: ["new", "indoor", "low-light", "office"],
    botanical: "Aglaonema sp.",
    sunlight: "Low Light",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Aglaonema Super White - 5 Inch White Pot",
    category: "Indoor Plants",
    price: 499,
    mrp: 499,
    image: replacementIndoorImages.aglaonemaSuperWhite[0],
    gallery: [...replacementIndoorImages.aglaonemaSuperWhite],
    groups: ["new", "indoor", "low-light", "office"],
    botanical: "Aglaonema 'Super White'",
    sunlight: "Low Light",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Anthurium Jenmanii - 5 Inch Brown Pot",
    category: "Indoor Plants",
    price: 1099,
    mrp: 1099,
    image: replacementIndoorImages.anthuriumJenmanii[0],
    gallery: [...replacementIndoorImages.anthuriumJenmanii],
    groups: ["new", "indoor", "premium"],
    botanical: "Anthurium jenmanii",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Asparagus Fern - 5 Inch Brown Pot",
    category: "Indoor Plants",
    price: 249,
    mrp: 249,
    image: replacementIndoorImages.asparagusFern[0],
    hoverImage: replacementIndoorImages.asparagusFern[1],
    gallery: [...replacementIndoorImages.asparagusFern],
    groups: ["new", "indoor"],
    botanical: "Asparagus setaceus",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Bird's Nest Fern - 6 Inch Black Pot",
    category: "Indoor Plants",
    price: 299,
    mrp: 299,
    image: replacementIndoorImages.birdNestFern[0],
    gallery: [...replacementIndoorImages.birdNestFern],
    groups: ["new", "indoor"],
    botanical: "Asplenium nidus",
    water: "High",
    potSize: "6 inch",
    petSafe: true,
    wholesale: false,
  },
  {
    name: "Calathea Munjentha - 5 Inch Black Pot",
    category: "Indoor Plants",
    price: 499,
    mrp: 499,
    image: replacementIndoorImages.calatheaMunjentha[0],
    gallery: [...replacementIndoorImages.calatheaMunjentha],
    groups: ["new", "indoor", "low-light"],
    botanical: "Calathea sp.",
    water: "High",
    potSize: "5 inch",
    wholesale: false,
  },
  {
    name: "Calathea Roseopicta - 5 Inch Brown Pot",
    category: "Indoor Plants",
    price: 449,
    mrp: 449,
    image: replacementIndoorImages.calatheaRoseopicta[0],
    gallery: [...replacementIndoorImages.calatheaRoseopicta],
    groups: ["new", "indoor", "low-light"],
    botanical: "Calathea roseopicta",
    water: "High",
    potSize: "5 inch",
    wholesale: false,
  },
  {
    name: "Calathea Rufibarba - 6 Inch Pot",
    category: "Indoor Plants",
    price: 499,
    mrp: 499,
    image: replacementIndoorImages.calatheaRufibarba[0],
    gallery: [...replacementIndoorImages.calatheaRufibarba],
    groups: ["new", "indoor", "low-light"],
    botanical: "Goeppertia rufibarba",
    water: "High",
    potSize: "6 inch",
    wholesale: false,
  },
  {
    name: "Calathea Silver - 6 Inch Pot",
    category: "Indoor Plants",
    price: 499,
    mrp: 499,
    image: replacementIndoorImages.calatheaSilver[0],
    gallery: [...replacementIndoorImages.calatheaSilver],
    groups: ["new", "indoor", "low-light"],
    botanical: "Calathea sp.",
    water: "High",
    potSize: "6 inch",
    wholesale: false,
  },
  {
    name: "Calathea Zebrina - 5 Inch Black Pot",
    category: "Indoor Plants",
    price: 499,
    mrp: 499,
    image: replacementIndoorImages.calatheaZebrina[0],
    gallery: [...replacementIndoorImages.calatheaZebrina],
    groups: ["new", "indoor", "low-light"],
    botanical: "Goeppertia zebrina",
    water: "High",
    potSize: "5 inch",
    wholesale: false,
  },
  {
    name: "Dieffenbachia Dumb Cane",
    category: "Indoor Plants",
    price: 349,
    mrp: 349,
    image: replacementIndoorImages.dieffenbachiaDumbCane[0],
    gallery: [...replacementIndoorImages.dieffenbachiaDumbCane],
    groups: ["new", "indoor", "low-light", "office"],
    botanical: "Dieffenbachia seguine",
    sunlight: "Low Light",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Dracaena Compacta - 5 Inch Brown Pot",
    category: "Indoor Plants",
    price: 349,
    mrp: 349,
    image: replacementIndoorImages.dracaenaCompacta[0],
    gallery: [...replacementIndoorImages.dracaenaCompacta],
    groups: ["new", "indoor", "low-light", "office"],
    botanical: "Dracaena fragrans 'Compacta'",
    sunlight: "Low Light",
    water: "Low",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Dracaena Lemon Lime - 6 Inch Black Pot",
    category: "Indoor Plants",
    price: 499,
    mrp: 499,
    image: replacementIndoorImages.stripedDracaena[0],
    gallery: [...replacementIndoorImages.stripedDracaena],
    groups: ["new", "indoor", "office"],
    botanical: "Dracaena fragrans 'Lemon Lime'",
    water: "Low",
    potSize: "6 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Golden Homalomena - 5 Inch Pot",
    category: "Indoor Plants",
    price: 449,
    mrp: 449,
    image: replacementIndoorImages.goldenHomalomena[0],
    gallery: [...replacementIndoorImages.goldenHomalomena],
    groups: ["new", "indoor", "low-light"],
    botanical: "Homalomena sp.",
    sunlight: "Low Light",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Philodendron Birkin - 5 Inch White Pot",
    category: "Indoor Plants",
    price: 499,
    mrp: 499,
    image: replacementIndoorImages.philodendronBirkin[0],
    gallery: [...replacementIndoorImages.philodendronBirkin],
    groups: ["new", "indoor", "office"],
    botanical: "Philodendron 'Birkin'",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Pachira Bonsai - 5 Inch Pot",
    category: "Indoor Plants",
    price: 499,
    mrp: 499,
    image: replacementIndoorImages.pachiraMoneyTree[0],
    gallery: [...replacementIndoorImages.pachiraMoneyTree],
    groups: ["new", "indoor", "bonsai", "vastu"],
    botanical: "Pachira aquatica",
    potSize: "5 inch",
    wholesale: false,
  },
  {
    name: "Sansevieria - 5 Inch Brown Pot",
    category: "Indoor Plants",
    price: 499,
    mrp: 499,
    image: replacementIndoorImages.sansevieria[0],
    gallery: [...replacementIndoorImages.sansevieria],
    groups: ["new", "indoor", "low-light", "low-maintenance"],
    botanical: "Dracaena trifasciata",
    sunlight: "Low Light",
    water: "Low",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Variegated Pink Rubber Plant - 5 Inch White Pot",
    category: "Indoor Plants",
    price: 399,
    mrp: 399,
    image: replacementIndoorImages.variegatedPinkRubber[0],
    gallery: [...replacementIndoorImages.variegatedPinkRubber],
    groups: ["new", "indoor", "office"],
    botanical: "Ficus elastica",
    water: "Low",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
  {
    name: "Variegated White Rubber Plant - 5 Inch White Pot",
    category: "Indoor Plants",
    price: 399,
    mrp: 399,
    image: replacementIndoorImages.variegatedWhiteRubber[0],
    gallery: [...replacementIndoorImages.variegatedWhiteRubber],
    groups: ["new", "indoor", "office"],
    botanical: "Ficus elastica",
    water: "Low",
    potSize: "5 inch",
    petSafe: false,
    wholesale: false,
  },
];

type VariantGroup = {
  canonicalSlug: string;
  name: string;
  variantSlugs: string[];
};

function mergeVariantGroups(items: Product[], groups: VariantGroup[]) {
  let mergedItems = [...items];

  for (const group of groups) {
    const variants = group.variantSlugs
      .map((slug) => mergedItems.find((product) => product.slug === slug))
      .filter((product): product is Product => Boolean(product));
    const canonical = variants.find((product) => product.slug === group.canonicalSlug);
    if (!canonical || variants.length < 2) continue;

    const gallery = variants.flatMap((product) => product.gallery);
    const galleryLabels = variants.flatMap((product) =>
      product.gallery.map(() => product.name.replace(/\s*-\s*\d+\s*Inch.*$/i, "")),
    );
    const galleryTitles = variants.flatMap((product) => product.gallery.map(() => product.name));
    const galleryDescriptions = variants.flatMap((product) =>
      product.gallery.map(() => product.description),
    );
    const mergedSlugs = new Set(group.variantSlugs.filter((slug) => slug !== group.canonicalSlug));

    mergedItems = mergedItems
      .filter((product) => !mergedSlugs.has(product.slug))
      .map((product) =>
        product.slug === group.canonicalSlug
          ? {
              ...canonical,
              name: group.name,
              image: gallery[0] ?? canonical.image,
              hoverImage: gallery[1] ?? gallery[0] ?? canonical.hoverImage,
              gallery,
              galleryLabels,
              galleryTitles,
              galleryDescriptions,
              description: `Choose your preferred ${group.name.toLowerCase()} variety from the gallery. Each selection is nursery-grown and supplied ready for Indian home conditions.`,
              isClientProduct: true,
            }
          : product,
      );
  }

  return mergedItems;
}

const variantGroups: VariantGroup[] = [
  {
    canonicalSlug: "anthurium-brown-5-inch-pot",
    name: "Anthurium Colour Varieties - 5 Inch Pot",
    variantSlugs: [
      "anthurium-brown-5-inch-pot",
      "anthurium-orange-5-inch-pot",
      "anthurium-pink-5-inch-pot",
      "anthurium-pink-variegated-5-inch-pot",
      "anthurium-red-5-inch-pot",
      "anthurium-red-vine-5-inch-pot",
      "anthurium-white-5-inch-pot",
    ],
  },
  {
    canonicalSlug: "chrysanthemum-brownie-5-inch-pot",
    name: "Chrysanthemum Colour Varieties - 5 Inch Pot",
    variantSlugs: ["chrysanthemum-brownie-5-inch-pot", "chrysanthemum-yellow-5-inch-pot"],
  },
  {
    canonicalSlug: "syngonium-airo-green-5-inch-pot",
    name: "Syngonium Colour Varieties - 5 Inch Pot",
    variantSlugs: [
      "syngonium-airo-green-5-inch-pot",
      "syngonium-albo-white-5-inch-pot",
      "syngonium-brownie-5-inch-pot",
      "syngonium-pink-perfection-5-inch-pot",
    ],
  },
  {
    canonicalSlug: "variegated-pink-rubber-plant-5-inch-white-pot",
    name: "Variegated Rubber Plant - 5 Inch White Pot",
    variantSlugs: [
      "variegated-pink-rubber-plant-5-inch-white-pot",
      "variegated-white-rubber-plant-5-inch-white-pot",
    ],
  },
];

const retiredBundledProductSlugs = new Set([
  "hibiscus-plant",
  "rose-plant-desi-red",
  "tulsi-plant",
]);

// These distinct legacy catalogue products are still valid for sale. They use
// the bundled category artwork until the nursery uploads product-specific
// photos from the admin panel. Variant-only and retired records stay excluded.
const approvedLegacyProductSlugs = new Set([
  "aloe-vera",
  "bulk-landscaping-sapling-pack",
  "lemon-fruit-plant",
  "bougainvillea-pink",
  "jasmine-mogra",
  "coriander-seeds",
  "marigold-seeds",
  "microgreen-starter-seeds",
  "sunflower-seeds",
  "tomato-seeds-hybrid",
  "cocopeat-block-5kg",
  "neem-cake-powder-2kg",
  "organic-vermicompost-5kg",
  "gardening-tool-kit-5-piece",
  "pruning-secateur-pro",
  "watering-can-5l",
  "balcony-herb-kit",
  "kitchen-garden-grow-kit",
  "microgreens-grow-kit",
]);

let legacySeedIndex = 0;
// Keep the build-time catalogue immutable. Route loaders replace `products` with
// request-specific data for rendering, so using that mutable export as the
// server fallback can permanently shrink a warm server instance (for example,
// the home loader intentionally returns only eight featured products).
export const bundledProducts: Product[] = mergeVariantGroups(
  seeds
    .map((seed) => make(seed, seed.id ? -1 : legacySeedIndex++))
    .filter(
      (product) =>
        (product.isClientProduct || approvedLegacyProductSlugs.has(product.slug)) &&
        !retiredBundledProductSlugs.has(product.slug),
    ),
  variantGroups,
);
export let products: Product[] = [...bundledProducts];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const byGroup = (g: string, n = 8) =>
  products.filter((p) => p.groups.includes(g)).slice(0, n);
export const byCategory = (slug: string, n = 12) =>
  products
    .filter((p) => p.categorySlug === slug)
    .sort((a, b) => Number(b.isClientProduct) - Number(a.isClientProduct))
    .slice(0, n);

export type CategoryDef = {
  slug: string;
  title: string;
  blurb: string;
  match: (p: Product) => boolean;
  managed?: boolean | undefined;
};

export let categoryPages: CategoryDef[] = [
  {
    slug: "all",
    title: "All Products",
    blurb: "Every plant, seed and gardening essential from our nursery.",
    match: () => true,
  },
  {
    slug: "plants",
    title: "Plants",
    blurb: "Nursery-grown, hardened and quality checked before dispatch.",
    match: (p) => ["indoor-plants", "outdoor-plants", "flowering-plants"].includes(p.categorySlug),
  },
  {
    slug: "indoor-plants",
    title: "Indoor Plants",
    blurb: "Air-purifying greens that thrive inside Indian homes and offices.",
    match: (p) => p.categorySlug === "indoor-plants",
  },
  {
    slug: "outdoor-plants",
    title: "Outdoor Plants",
    blurb: "Sun-loving plants for terraces, balconies and gardens.",
    match: (p) => p.categorySlug === "outdoor-plants",
  },
  {
    slug: "flowering-plants",
    title: "Flowering Plants",
    blurb: "Season-long blooms in classic Indian garden favourites.",
    match: (p) => p.categorySlug === "flowering-plants",
  },
  {
    slug: "seeds",
    title: "Seeds",
    blurb: "High germination flower, vegetable, herb and microgreen seeds.",
    match: (p) => p.categorySlug === "seeds",
  },
  {
    slug: "flower-seeds",
    title: "Flower Seeds",
    blurb: "Bright, easy-to-grow blooms for every season.",
    match: (p) => p.groups.includes("flower-seeds"),
  },
  {
    slug: "vegetable-seeds",
    title: "Vegetable Seeds",
    blurb: "Grow your own kitchen garden harvest.",
    match: (p) => p.groups.includes("vegetable-seeds"),
  },
  {
    slug: "herb-seeds",
    title: "Herb Seeds",
    blurb: "Fresh herbs for your windowsill and balcony.",
    match: (p) => p.groups.includes("herb-seeds"),
  },
  {
    slug: "pots-planters",
    title: "Pots & Planters",
    blurb: "Terracotta, ceramic and self-watering planters.",
    match: (p) => p.categorySlug === "pots-planters",
  },
  {
    slug: "gardening-tools",
    title: "Gardening Tools",
    blurb: "Durable tools built for everyday gardening.",
    match: (p) => p.categorySlug === "gardening-tools",
  },
  {
    slug: "fertilizers-manures",
    title: "Fertilizers & Manures",
    blurb: "Organic manures, cocopeat and soil conditioners.",
    match: (p) => p.categorySlug === "fertilizers-manures",
  },
  {
    slug: "gardening-kits",
    title: "Gardening Kits",
    blurb: "Ready-to-grow kits with everything in one box.",
    match: (p) => p.categorySlug === "gardening-kits",
  },
  {
    slug: "sustainable-living",
    title: "Sustainable Living",
    blurb: "Compost, coir and low-waste gardening essentials.",
    match: (p) => p.groups.includes("manure") || p.groups.includes("kits"),
  },
  {
    slug: "wholesale-products",
    title: "Wholesale Products",
    blurb: "Bulk pricing for nurseries, landscapers and businesses.",
    match: (p) => p.wholesale === true,
  },
  {
    slug: "offers",
    title: "Offers",
    blurb: "Limited period nursery deals across every category.",
    match: (p) => Boolean(p.offerId),
  },
  {
    slug: "new-arrivals",
    title: "New Arrivals",
    blurb: "Freshly added to the nursery this season.",
    match: (p) => Boolean(p.isNew) || p.groups.includes("new"),
  },
  {
    slug: "bestsellers",
    title: "Bestsellers",
    blurb: "Most loved by our retail and wholesale customers.",
    match: (p) => p.groups.includes("bestsellers"),
  },
  {
    slug: "air-purifying",
    title: "Air Purifying Plants",
    blurb: "Greens that quietly clean the air around you.",
    match: (p) => p.groups.includes("air-purifying"),
  },
  {
    slug: "low-maintenance",
    title: "Low Maintenance Plants",
    blurb: "Forgiving plants for busy people.",
    match: (p) => p.groups.includes("low-maintenance"),
  },
  {
    slug: "pet-friendly",
    title: "Pet Friendly Plants",
    blurb: "Safe around cats, dogs and curious toddlers.",
    match: (p) => p.petSafe,
  },
  {
    slug: "vastu-plants",
    title: "Vastu Plants",
    blurb: "Traditional plants believed to bring positivity home.",
    match: (p) => p.groups.includes("vastu"),
  },
  {
    slug: "office-plants",
    title: "Office Plants",
    blurb: "Desk and lobby greens for workspaces.",
    match: (p) => p.groups.includes("office"),
  },
  {
    slug: "balcony-plants",
    title: "Balcony Plants",
    blurb: "Compact plants that love a sunny balcony.",
    match: (p) => p.groups.includes("balcony"),
  },
  {
    slug: "full-sun-plants",
    title: "Full Sun Plants",
    blurb: "Built for bright, direct Indian sunlight.",
    match: (p) => p.sunlight === "Full Sun",
  },
  {
    slug: "low-light-plants",
    title: "Low Light Plants",
    blurb: "Happy in shaded corners and north-facing rooms.",
    match: (p) => p.sunlight === "Low Light",
  },
  {
    slug: "medicinal-plants",
    title: "Medicinal Plants",
    blurb: "Ayurvedic and home-remedy favourites.",
    match: (p) => p.groups.includes("medicinal"),
  },
  {
    slug: "succulents-cactus",
    title: "Succulents & Cactus",
    blurb: "Water-wise plants with sculptural character.",
    match: (p) => p.water === "Low",
  },
  {
    slug: "fruit-plants",
    title: "Fruit Plants",
    blurb: "Home-grown fruit for terrace gardens.",
    match: (p) => p.groups.includes("fruit"),
  },
  {
    slug: "bonsai-plants",
    title: "Bonsai Plants",
    blurb: "Hand-trained miniature trees.",
    match: (p) => p.groups.includes("bonsai"),
  },
  {
    slug: "microgreen-seeds",
    title: "Microgreen Seeds",
    blurb: "Fast, nutrient-dense greens in 10 days.",
    match: (p) => p.groups.includes("microgreen"),
  },
  {
    slug: "seasonal-seeds",
    title: "Seasonal Seeds",
    blurb: "Sowing-ready varieties for the current season.",
    match: (p) => p.groups.includes("seasonal"),
  },
  {
    slug: "fruit-seeds",
    title: "Fruit Seeds",
    blurb: "Start fruit plants from seed at home.",
    match: (p) => p.groups.includes("seeds"),
  },
  {
    slug: "organic-manures",
    title: "Organic Manures",
    blurb: "Chemical-free nutrition for healthy soil.",
    match: (p) => p.groups.includes("manure"),
  },
  {
    slug: "cocopeat-soil",
    title: "Cocopeat & Soil",
    blurb: "Potting mixes and coir blocks.",
    match: (p) => p.groups.includes("manure"),
  },
  {
    slug: "plant-care",
    title: "Plant Care Products",
    blurb: "Everything to keep your plants thriving.",
    match: (p) => p.groups.includes("essentials"),
  },
];

export function replaceCatalogData(
  nextProducts: Product[],
  managedCategories: { name: string; slug: string; description?: string | null }[],
) {
  products = nextProducts;
  const baseCategories = categoryPages.filter((category) => !category.managed);
  categoryPages = [
    ...baseCategories,
    ...managedCategories
      .filter((category) => !baseCategories.some((existing) => existing.slug === category.slug))
      .map((category) => ({
        slug: category.slug,
        title: category.name,
        blurb: category.description || `Shop ${category.name} from our nursery catalogue.`,
        match: (product: Product) => product.categorySlug === category.slug,
        managed: true,
      })),
  ];
}

export const getCategory = (slug: string) => categoryPages.find((c) => c.slug === slug);

export const homeCategories = [
  { title: "Plants", slug: "plants", image: pIndoor },
  { title: "Indoor Plants", slug: "indoor-plants", image: pSnake },
  { title: "Outdoor Plants", slug: "outdoor-plants", image: pFlowering },
  { title: "Seasonal Plants", slug: "plants", image: pFlowering },
  { title: "Bonsai Plants", slug: "bonsai-plants", image: pIndoor },
  { title: "Flower Seeds", slug: "flower-seeds", image: pSeeds },
  { title: "Fruit Seeds", slug: "fruit-seeds", image: pSeeds },
  { title: "Herb Seeds", slug: "herb-seeds", image: pSeeds },
  { title: "Seasonal Seeds", slug: "seasonal-seeds", image: pSeeds },
  { title: "Pots & Planters", slug: "pots-planters", image: pPots },
  { title: "Gardening Tools", slug: "gardening-tools", image: pTools },
  { title: "Cocopeat & Soil", slug: "cocopeat-soil", image: pFertilizer },
];

export const megaMenus = {
  plants: {
    label: "Plants",
    items: [
      "Indoor Plants|indoor-plants",
      "Outdoor Plants|outdoor-plants",
      "Seasonal Plants|plants",
      "Bonsai Plants|bonsai-plants",
    ],
  },
  seeds: {
    label: "Seeds",
    items: [
      "Flower Seeds|flower-seeds",
      "Fruit Seeds|fruit-seeds",
      "Herb Seeds|herb-seeds",
      "Seasonal Seeds|seasonal-seeds",
    ],
  },
  gardening: {
    label: "Gardening",
    items: [
      "Pots and Planters|pots-planters",
      "Gardening Tools|gardening-tools",
      "Cocopeat and Soil|cocopeat-soil",
    ],
  },
};

export const blogs = [
  {
    slug: "best-indoor-plants-for-indian-homes",
    title: "Best Indoor Plants for Indian Homes",
    category: "Indoor Gardening",
    date: "12 July 2026",
    datePublished: "2026-07-12",
    author: "Ananya Kulkarni",
    read: "6 min read",
    image: pIndoor,
    excerpt:
      "Ten hardy indoor plants that survive Indian summers, humidity and our famously unpredictable watering habits.",
    body: [
      "Indian homes get a very particular kind of light — bright but filtered, hot through the afternoon, and dusty for a good part of the year. The plants that thrive here are the ones that tolerate swings rather than demand perfection.",
      "Start with money plant, snake plant and ZZ plant. All three handle low light, irregular watering and travel well between rooms. If you have a bright window, add a peace lily for flowers and an areca palm for volume.",
      "Group plants together to raise local humidity, and rotate the pot a quarter turn every week so growth stays even. Wipe the leaves fortnightly — a dusty leaf is a leaf that cannot breathe.",
      "Finally, do not repot immediately after delivery. Give the plant two weeks to settle into its new light before you disturb the roots.",
    ],
  },
  {
    slug: "how-to-care-for-plants-during-summer",
    title: "How to Care for Plants During Summer",
    category: "Plant Care",
    date: "28 June 2026",
    datePublished: "2026-06-28",
    author: "Rahul Deshpande",
    read: "5 min read",
    image: pFlowering,
    excerpt:
      "Watering timings, shade nets and mulch tricks that keep your garden alive through 42°C afternoons.",
    body: [
      "Water early morning or after sunset. Midday watering shocks warm roots and most of it evaporates before it is absorbed.",
      "Mulch every outdoor pot with dry leaves, cocopeat or coconut husk. A two-inch mulch layer can cut water loss by nearly half.",
      "Move tender indoor plants away from west-facing windows, and use a 50% shade net over terrace gardens between April and June.",
      "Skip fertiliser during peak heat. Feeding a heat-stressed plant pushes weak growth that burns within days.",
    ],
  },
  {
    slug: "beginners-guide-to-kitchen-gardening",
    title: "Beginner's Guide to Kitchen Gardening",
    category: "Kitchen Garden",
    date: "09 June 2026",
    datePublished: "2026-06-09",
    author: "Meera Nair",
    read: "8 min read",
    image: pKit,
    excerpt:
      "From coriander in a tray to tomatoes in a grow bag — a simple first-season plan for Indian balconies.",
    body: [
      "Begin with three forgiving crops: coriander, methi and spinach. All three germinate within a week and forgive beginner mistakes.",
      "Use a potting mix of 40% garden soil, 40% cocopeat and 20% vermicompost. This drains well and still holds moisture through the day.",
      "Grow bags are cheaper and lighter than pots, and their fabric walls air-prune roots, which produces stronger plants.",
      "Harvest often. Regular clipping tells the plant to keep producing, and you get fresher greens than any market can offer.",
    ],
  },
  {
    slug: "how-to-choose-plants-for-your-balcony",
    title: "How to Choose Plants for Your Balcony",
    category: "Balcony Garden",
    date: "21 May 2026",
    datePublished: "2026-05-21",
    author: "Ananya Kulkarni",
    read: "4 min read",
    image: pPots,
    excerpt:
      "Direction, wind and weight limits matter more than looks. Here is how to pick plants that actually survive.",
    body: [
      "First, note the direction. South and west balconies get harsh sun and suit bougainvillea, hibiscus and adenium. North and east balconies suit ferns, peace lilies and syngonium.",
      "Second, respect wind. High-floor balconies dry pots out quickly — choose thicker-leaved plants and heavier ceramic planters.",
      "Third, check load. Filled large pots can weigh 30 kg or more. Use lightweight potting mix and railing planters where weight is a concern.",
      "Finally, plan for maintenance while you travel. Self-watering planters and a neighbour with a key are both excellent inventions.",
    ],
  },
];

export const servicePromises = [
  {
    title: "Nursery-grown plants",
    text: "Plants are selected and checked at our nursery before they are prepared for dispatch.",
  },
  {
    title: "Protective packaging",
    text: "Roots, soil and foliage are secured to reduce movement and damage during delivery.",
  },
  {
    title: "Practical plant guidance",
    text: "Product pages and care guidance help you choose plants suited to your space and routine.",
  },
  {
    title: "Retail and wholesale support",
    text: "Home gardeners and verified businesses can contact the nursery team for order assistance.",
  },
  {
    title: "Transparent catalogue",
    text: "Published product details, prices and availability help you review an order before checkout.",
  },
];

export const services = [
  {
    slug: "retail-plant-sales",
    title: "Retail Plant Sales",
    icon: "Sprout",
    short: "Plants and gardening products for home gardeners.",
    detail:
      "Browse the current online catalogue of nursery-grown plants, seeds and gardening essentials. Product availability, prices and delivery options are shown during ordering.",
  },
  {
    slug: "wholesale-plant-supply",
    title: "Wholesale Plant Supply",
    icon: "Truck",
    short: "Bulk plants at business pricing with dedicated support.",
    detail:
      "Send your requirement on WhatsApp to confirm current bulk pricing, product availability, invoicing and delivery options.",
  },
  {
    slug: "landscaping-plants",
    title: "Landscaping Plants",
    icon: "Trees",
    short: "Avenue trees, hedges and ground cover in volume.",
    detail:
      "We supply avenue plants, hedging, shrubs and ground cover for townships, highways and campus projects, with phased delivery aligned to your site schedule.",
  },
  {
    slug: "corporate-plant-gifting",
    title: "Corporate Plant Gifting",
    icon: "Gift",
    short: "Branded plant gifts for clients and employees.",
    detail:
      "Custom ceramic planters, branded sleeves and care cards, packed and shipped to multiple addresses across India from a single order.",
  },
  {
    slug: "office-plant-setup",
    title: "Office Plant Setup",
    icon: "Building2",
    short: "Complete green setup for workspaces.",
    detail:
      "Contact the nursery to discuss plant selection for different light conditions, planter requirements, setup and ongoing care support.",
  },
  {
    slug: "garden-consultation",
    title: "Garden Consultation",
    icon: "ClipboardList",
    short: "Expert planning for balconies, terraces and gardens.",
    detail:
      "Share details about your space, sunlight and budget so the nursery team can recommend suitable plants, pot sizes and seasonal care.",
  },
  {
    slug: "plant-maintenance",
    title: "Plant Maintenance",
    icon: "Scissors",
    short: "Scheduled care so your green stays green.",
    detail:
      "Ask the nursery about available support for pruning, feeding, pest management and repotting in your location.",
  },
  {
    slug: "bulk-seed-supply",
    title: "Bulk Seed Supply",
    icon: "Wheat",
    short: "Flower, vegetable and herb seeds in bulk quantities.",
    detail:
      "Contact the nursery to confirm current flower, vegetable, herb and microgreen seed varieties, pack sizes and availability.",
  },
  {
    slug: "custom-gardening-kits",
    title: "Custom Gardening Kits",
    icon: "Package",
    short: "Kits designed for your brand or programme.",
    detail:
      "Build your own kit — seeds, soil, planter and tools — with custom packaging for schools, CSR programmes and retail private labels.",
  },
];

export const faqs = [
  {
    q: "What is the minimum order quantity for wholesale?",
    a: "Minimum quantities can vary by product. Check the quantity shown on a wholesale product or request a quotation for the products you need.",
  },
  {
    q: "How do I request a wholesale quotation?",
    a: "Complete the short wholesale enquiry form and continue on WhatsApp. Our team will confirm availability, pricing and delivery details directly.",
  },
  {
    q: "Do you deliver across India?",
    a: "Delivery depends on the product and destination postcode. Enter your delivery details while ordering or contact the nursery to confirm availability and timing.",
  },
  {
    q: "What if a plant arrives damaged?",
    a: "Contact the nursery promptly with your order details and clear photos of the package and plant. The team will review the issue under the published return and refund policy.",
  },
  {
    q: "Can I get a GST invoice?",
    a: "Add your GSTIN to the checkout details or wholesale enquiry. The nursery team will confirm the invoice details before the order is completed.",
  },
  {
    q: "Do wholesale prices change with quantity?",
    a: "Bulk pricing depends on the product, quantity and current availability. Request a quotation for an exact price.",
  },
  {
    q: "Do you offer recurring supply contracts?",
    a: "Businesses can ask about repeat supply requirements. Availability, frequency, pricing and delivery terms are confirmed in the quotation.",
  },
  {
    q: "Which payment methods are accepted?",
    a: "UPI and cash on delivery are available for retail orders. Wholesale payment terms are confirmed with your quotation.",
  },
];

export const trustFeatures = [
  {
    icon: "ShieldCheck",
    title: "Quality Checked Plants",
    text: "Selected and checked before preparation",
  },
  {
    icon: "Package",
    title: "Safe Plant Packaging",
    text: "Roots, soil and foliage secured for delivery",
  },
  {
    icon: "Truck",
    title: "Delivery Support",
    text: "Availability confirmed by destination postcode",
  },
  { icon: "Lock", title: "Secure Payments", text: "UPI and cash on delivery" },
  { icon: "Leaf", title: "Gardening Guidance", text: "Free care cards and expert support" },
  { icon: "Store", title: "Retail & Wholesale", text: "One nursery, two ways to buy" },
];

export const requirementShortcuts = [
  { title: "Low Maintenance", slug: "low-maintenance", icon: "Sprout" },
  { title: "Air Purifying", slug: "air-purifying", icon: "Wind" },
  { title: "Pet Friendly", slug: "pet-friendly", icon: "PawPrint" },
  { title: "Vastu Friendly", slug: "vastu-plants", icon: "Compass" },
  { title: "Office Plants", slug: "office-plants", icon: "Building2" },
  { title: "Balcony Plants", slug: "balcony-plants", icon: "Home" },
  { title: "Full Sun Plants", slug: "full-sun-plants", icon: "Sun" },
  { title: "Low Light Plants", slug: "low-light-plants", icon: "Moon" },
];

export const heroSlides = [
  {
    image: heroIndoor,
    mobileImage: heroIndoorMobile,
    heading: "Bring Nature Closer to Your Home",
    sub: "Healthy plants, premium seeds and complete gardening essentials.",
    primary: { label: "Shop Plants", to: "/category/plants" },
    secondary: { label: "Explore Categories", to: "/category/all" },
  },
  {
    image: heroWholesale,
    mobileImage: heroWholesaleMobile,
    heading: "Wholesale Plants at Business Prices",
    sub: "Bulk plants and nursery supplies for dealers, landscapers and businesses.",
    primary: { label: "Wholesale Enquiry", to: "/wholesale" },
    secondary: { label: "View Wholesale Products", to: "/category/wholesale-products" },
  },
  {
    image: heroBalcony,
    mobileImage: heroBalconyMobile,
    heading: "Grow Your Dream Garden",
    sub: "Discover quality plants, seeds, pots and gardening kits.",
    primary: { label: "Shop Now", to: "/category/all" },
    secondary: { label: "View Bestsellers", to: "/category/bestsellers" },
  },
  {
    image: heroSeasonal,
    mobileImage: heroSeasonalMobile,
    heading: "Seasonal Plants & Exclusive Offers",
    sub: "Explore new arrivals and special nursery collections.",
    primary: { label: "View Offers", to: "/category/offers" },
    secondary: { label: "Shop New Arrivals", to: "/category/new-arrivals" },
  },
];

export const brand = {
  name: "Aaradhya Rose Nursery",
  tagline: "From Our Nursery to Your Garden",
};
