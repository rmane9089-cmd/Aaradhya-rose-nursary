import { useEffect, useState } from "react";
import { ArrowUp, Phone } from "lucide-react";
import { contact } from "@/data/catalog";

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="fixed bottom-40 right-4 z-40 hidden flex-col items-end gap-3 md:flex">
        <a
          href={contact.phoneHref}
          className="group flex items-center gap-2"
          aria-label="Call the nursery"
        >
          <span className="pointer-events-none rounded-full bg-card px-3 py-1.5 text-xs font-medium opacity-0 shadow-soft transition-opacity group-hover:opacity-100">
            Call {contact.phone}
          </span>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-accent-foreground shadow-lift transition-transform hover:scale-105">
            <Phone size={19} />
          </span>
        </a>
      </div>

      {showTop ? (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll back to top"
          className="fixed bottom-20 right-4 z-40 hidden h-11 w-11 place-items-center rounded-full border border-border bg-card shadow-lift hover:bg-secondary md:grid"
        >
          <ArrowUp size={18} />
        </button>
      ) : null}
    </>
  );
}
