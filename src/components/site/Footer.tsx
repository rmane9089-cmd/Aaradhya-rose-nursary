import { Facebook, Instagram, Mail, MapPin, Phone, Clock } from "lucide-react";
import { AppLink } from "./AppLink";
import { brand, contact } from "@/data/catalog";
import logoHorizontal from "@/assets/aaradhya-logo-horizontal.webp";

const shop = [
  ["Plants", "/category/plants"],
  ["Seeds", "/category/seeds"],
  ["Pots", "/category/pots-planters"],
  ["Gardening Tools", "/category/gardening-tools"],
  ["Manures", "/category/organic-manures"],
  ["Offers", "/category/offers"],
];

const wholesale = [
  ["Wholesale Enquiry", "/wholesale"],
  ["Wholesale Products", "/category/wholesale-products"],
  ["Wholesale FAQs", "/faqs"],
];

const service = [
  ["Contact Us", "/contact"],
  ["Track Order", "/track-order"],
  ["Shipping Policy", "/shipping-policy"],
  ["Return & Refund Policy", "/return-policy"],
  ["Cancellation Policy", "/cancellation-policy"],
  ["FAQs", "/faqs"],
  ["Sitemap", "/sitemap"],
];

export function Footer() {
  return (
    <footer className="mt-16 bg-leaf-deep text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-1">
          <div className="w-fit rounded-xl bg-card px-3 py-2">
            <img
              src={logoHorizontal}
              alt={`${brand.name} — ${brand.tagline}`}
              className="h-14 w-auto max-w-[230px] object-contain"
            />
          </div>
          <p className="mt-4 text-sm text-primary-foreground/75">
            A Pune-based nursery growing healthy plants for Indian homes, gardens and businesses
            since 2009.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { Icon: Instagram, href: contact.instagramHref, label: "Instagram" },
              { Icon: Facebook, href: contact.facebookHref, label: "Facebook" },
            ].map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Follow us on ${label}`}
                className="grid h-11 w-11 place-items-center rounded-full bg-primary-foreground/10 transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        {[
          { title: "Shop", links: shop },
          { title: "Wholesale", links: wholesale },
          { title: "Customer Service", links: service },
        ].map((col) => (
          <div key={col.title}>
            <h2 className="font-display text-base font-semibold text-primary-foreground">
              {col.title}
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/75">
              {col.links.map(([label, to]) => (
                <li key={to}>
                  <AppLink
                    to={to as string}
                    className="inline-flex min-h-10 items-center transition-colors hover:text-accent"
                  >
                    {label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="font-display text-base font-semibold text-primary-foreground">Reach Us</h2>
          <ul className="mt-4 space-y-3 text-sm text-primary-foreground/75">
            <li className="flex gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0" /> {contact.address}
            </li>
            <li className="flex gap-2">
              <Phone size={16} className="shrink-0" />
              <a href={contact.phoneHref} className="hover:text-accent">
                {contact.phone}
              </a>
            </li>
            <li className="flex gap-2">
              <Mail size={16} className="shrink-0" />
              <a href={`mailto:${contact.email}`} className="hover:text-accent">
                {contact.email}
              </a>
            </li>
            <li className="flex gap-2">
              <Clock size={16} className="mt-0.5 shrink-0" />
              <span>
                Mon–Sat: <span className="whitespace-nowrap">9:00 AM–5:30 PM</span>
                <br />
                Sun: <span className="whitespace-nowrap">9:00 AM–1:00 PM</span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-foreground/15">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs text-primary-foreground/70 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            {["UPI", "Cash on Delivery"].map((m) => (
              <span key={m} className="rounded-md bg-primary-foreground/10 px-2.5 py-1">
                {m}
              </span>
            ))}
            <span>100% secure payments</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>
              © {new Date().getFullYear()} {brand.name}. All rights reserved.
            </span>
            <a
              href="https://webakoof.com/"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-accent"
            >
              Designed by Webakoof
            </a>
            <AppLink to="/privacy-policy" className="hover:text-accent">
              Privacy Policy
            </AppLink>
            <AppLink to="/terms" className="hover:text-accent">
              Terms and Conditions
            </AppLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
