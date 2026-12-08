import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Maximize2, Minus, RotateCcw, Send, X } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { AppLink } from "./AppLink";
import { contact } from "@/data/catalog";
import { cn } from "@/lib/utils";

type ChatAction = {
  label: string;
  href: string;
  external?: boolean;
};

type Msg = {
  from: "bot" | "user";
  text: string;
  actions?: ChatAction[];
};

type QuickReply = {
  label: string;
  text: string;
  actions?: ChatAction[];
};

const initialMessages = (): Msg[] => [
  {
    from: "bot",
    text: "Hello! I’m the automated Aaradhya Plant Care Assistant. Choose a topic below or type a question, and I’ll guide you to the right information.",
  },
];

const quick: QuickReply[] = [
  {
    label: "Find the Right Plant",
    text: "For lower-light rooms, try a ZZ Plant. For bright indirect light, consider Philodendron Birkin or a Variegated Rubber Plant. For sunny balconies, Hibiscus and Bougainvillea are good options.",
    actions: [{ label: "Browse plants", href: "/category/plants" }],
  },
  {
    label: "Plant Care Help",
    text: "Plant care varies by variety. Check the soil before watering, use the sunlight guidance on the product page, and review the plant-specific care instructions included with your order.",
    actions: [{ label: "Read care guides", href: "/blogs" }],
  },
  {
    label: "Track My Order",
    text: "Track your order using the order ID and registered mobile number. Retail orders usually arrive in 3 to 7 days.",
    actions: [{ label: "Track your order", href: "/track-order" }],
  },
  {
    label: "Wholesale Enquiry",
    text: "Share your plant list and required quantities through our wholesale enquiry form. Our team will confirm availability, pricing and delivery details.",
    actions: [{ label: "Start wholesale enquiry", href: "/wholesale" }],
  },
  {
    label: "Delivery Information",
    text: "Delivery availability and timing depend on the product and destination postcode. Enter your delivery details while ordering or contact the nursery for help.",
    actions: [{ label: "View shipping policy", href: "/shipping-policy" }],
  },
  {
    label: "Talk to an Expert",
    text: "Choose an option below to contact our nursery team during business hours.",
    actions: [
      { label: `Call ${contact.phone}`, href: contact.phoneHref },
      { label: "Open WhatsApp", href: contact.whatsappHref, external: true },
    ],
  },
];

function responseForText(message: string): Pick<Msg, "text" | "actions"> {
  const text = message.toLowerCase();

  if (/track|where.*order|order status/.test(text)) return quick[2]!;
  if (/wholesale|bulk|dealer|landscap/.test(text)) return quick[3]!;
  if (/deliver|shipping|ship|pin.?code/.test(text)) return quick[4]!;
  if (/expert|human|representative|call|contact/.test(text)) return quick[5]!;
  if (/yellow|brown|droop|water|sun|leaf|leaves|care|fertili|pest/.test(text)) {
    return {
      text: "Yellowing, browning or drooping can have several causes. Check whether the soil is staying wet, confirm the plant’s light requirement, and inspect both sides of the leaves for pests. Use the product-specific care guide, or contact our nursery team if the problem continues.",
      actions: [
        { label: "Read care guides", href: "/blogs" },
        { label: `Call ${contact.phone}`, href: contact.phoneHref },
      ],
    };
  }
  if (/plant|indoor|outdoor|balcony|low light|full sun|gift/.test(text)) return quick[0]!;

  return {
    text: "I’m an automated assistant for plant selection, care, delivery, order tracking and wholesale enquiries. Choose a quick option below, or contact our nursery team for a question that needs personal advice.",
    actions: [{ label: `Call ${contact.phone}`, href: contact.phoneHref }],
  };
}

export function Chatbot() {
  const onProductPage = useRouterState({
    select: (state: { location: { pathname: string } }) =>
      state.location.pathname.startsWith("/product/"),
  });
  const [open, setOpen] = useState(false);
  const [minimised, setMinimised] = useState(false);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const replyTimerRef = useRef<number | null>(null);
  const busyRef = useRef(false);

  const closeChat = useCallback(() => {
    setOpen(false);
    setMinimised(false);
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  }, []);

  const clearPendingReply = useCallback(() => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    busyRef.current = false;
    setTyping(false);
  }, []);

  const clearConversation = () => {
    clearPendingReply();
    setMessages(initialMessages());
    setInput("");
  };

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeChat();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeChat, open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, typing, open, minimised]);

  const respond = (userText: string, reply?: Pick<Msg, "text" | "actions">) => {
    if (busyRef.current) return;
    busyRef.current = true;
    const response = reply ?? responseForText(userText);
    setMessages((current) => [...current, { from: "user", text: userText }]);
    setTyping(true);
    replyTimerRef.current = window.setTimeout(() => {
      setMessages((current) => [...current, { from: "bot", ...response }]);
      setTyping(false);
      busyRef.current = false;
      replyTimerRef.current = null;
    }, 650);
  };

  return (
    <>
      {!open ? (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => {
            setOpen(true);
            setMinimised(false);
          }}
          aria-label="Open Plant Care Assistant chat"
          className={cn(
            "fixed right-4 z-40 flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-lift transition-transform hover:scale-105",
            onProductPage ? "bottom-24" : "bottom-4 md:bottom-6",
          )}
        >
          <Bot size={18} /> <span className="hidden sm:inline">Plant Care Assistant</span>
        </button>
      ) : null}

      {open ? (
        <div className="fixed inset-x-0 bottom-0 z-[70] flex justify-start p-0 sm:inset-auto sm:bottom-6 sm:left-6">
          <div
            role="dialog"
            aria-label="Plant Care Assistant"
            className={cn(
              "flex w-full flex-col overflow-hidden border border-border bg-card shadow-lift transition-[height] sm:w-[370px]",
              minimised
                ? "h-auto rounded-t-3xl sm:rounded-3xl"
                : "h-[70vh] rounded-t-3xl sm:h-[520px] sm:rounded-3xl",
            )}
          >
            <div className="flex items-center gap-2 bg-leaf-deep px-4 py-3 text-primary-foreground">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-foreground/15">
                <Bot size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">Plant Care Assistant</span>
                <span className="flex items-center gap-1.5 text-[11px] text-primary-foreground/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Automated assistant
                </span>
              </span>
              <button
                type="button"
                aria-label="Clear conversation"
                title="Clear conversation"
                onClick={clearConversation}
                className="grid h-11 w-11 place-items-center rounded-full hover:bg-primary-foreground/15"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                aria-label={minimised ? "Restore chat" : "Minimise chat"}
                onClick={() => setMinimised((value) => !value)}
                className="grid h-11 w-11 place-items-center rounded-full hover:bg-primary-foreground/15"
              >
                {minimised ? <Maximize2 size={15} /> : <Minus size={16} />}
              </button>
              <button
                type="button"
                aria-label="Close chat"
                onClick={closeChat}
                className="grid h-11 w-11 place-items-center rounded-full hover:bg-primary-foreground/15"
              >
                <X size={16} />
              </button>
            </div>

            {!minimised ? (
              <>
                <div className="flex-1 overflow-y-auto bg-background px-4 py-4">
                  <div
                    role="log"
                    aria-label="Chat messages"
                    aria-live="polite"
                    aria-busy={typing}
                    className="space-y-3"
                  >
                    {messages.map((message, index) => (
                      <div
                        key={index}
                        className={cn(
                          "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm",
                          message.from === "bot"
                            ? "rounded-tl-sm bg-secondary text-foreground"
                            : "ml-auto rounded-tr-sm bg-primary text-primary-foreground",
                        )}
                      >
                        <p>{message.text}</p>
                        {message.actions?.length ? (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {message.actions.map((action) =>
                              action.href.startsWith("/") ? (
                                <AppLink
                                  key={action.label}
                                  to={action.href}
                                  onClick={closeChat}
                                  className="inline-flex min-h-11 items-center rounded-full bg-card px-3 py-2 text-xs font-medium text-primary shadow-soft hover:bg-background"
                                >
                                  {action.label}
                                </AppLink>
                              ) : (
                                <a
                                  key={action.label}
                                  href={action.href}
                                  target={action.external ? "_blank" : undefined}
                                  rel={action.external ? "noreferrer" : undefined}
                                  className="inline-flex min-h-11 items-center rounded-full bg-card px-3 py-2 text-xs font-medium text-primary shadow-soft hover:bg-background"
                                >
                                  {action.label}
                                </a>
                              ),
                            )}
                          </div>
                        ) : null}
                      </div>
                    ))}
                    {typing ? (
                      <div
                        className="w-16 rounded-2xl bg-secondary px-3 py-2.5 text-sm"
                        aria-label="Assistant is typing"
                      >
                        <span className="inline-flex gap-1" aria-hidden="true">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:120ms]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:240ms]" />
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 pt-1" aria-label="Quick questions">
                    {quick.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        disabled={typing}
                        onClick={() => respond(item.label, item)}
                        className="min-h-11 rounded-full border border-primary/30 bg-card px-3 py-2 text-xs text-primary hover:bg-secondary disabled:cursor-wait disabled:opacity-50"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    const message = input.trim();
                    if (!message || typing) return;
                    respond(message);
                    setInput("");
                  }}
                  className="flex items-center gap-2 border-t border-border bg-card px-3 py-3"
                >
                  <label htmlFor="chat-input" className="sr-only">
                    Type your message
                  </label>
                  <input
                    ref={inputRef}
                    id="chat-input"
                    value={input}
                    disabled={typing}
                    maxLength={500}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="Type your message…"
                    className="h-11 flex-1 rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-primary disabled:cursor-wait disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={typing || !input.trim()}
                    aria-label="Send message"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
