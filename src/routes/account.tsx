import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/site/PageHeader";
import { AppLink } from "@/components/site/AppLink";
import { getProduct } from "@/data/catalog";
import { inr, useStore } from "@/lib/store";
import {
  changeRetailPassword,
  getRetailAccount,
  logoutRetailCustomer,
  updateRetailProfile,
} from "@/server/retail-actions";

export const Route = createFileRoute("/account")({
  loader: async () => {
    try {
      return await getRetailAccount();
    } catch {
      throw redirect({ to: "/login", search: { redirect: "/account" } });
    }
  },
  head: () => ({
    meta: [
      { title: "My Account — Aaradhya rose nursary" },
      {
        name: "description",
        content: "Manage your profile, addresses, orders, wishlist and reviews.",
      },
      { property: "og:title", content: "My Account — Aaradhya rose nursary" },
      { property: "og:description", content: "Your nursery account dashboard." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

const tabs = [
  "Dashboard",
  "Profile",
  "Addresses",
  "My Orders",
  "Track Order",
  "Wishlist",
  "Recently Viewed",
  "Reviews",
  "Change Password",
];

function AccountPage() {
  const [tab, setTab] = useState("Dashboard");
  const { wishlist, recent } = useStore();
  const account = Route.useLoaderData();
  const orders = account.orders as Array<Record<string, unknown>>;
  const latestAddress = orders[0];
  const navigate = useNavigate();
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const signOut = async () => {
    await logoutRetailCustomer();
    await navigate({ to: "/login", search: { redirect: "/account" } });
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      setSaving(true);
      await updateRetailProfile({
        data: {
          fullName: String(form.get("fullName") || ""),
          mobile: String(form.get("mobile") || ""),
          email: String(form.get("email") || ""),
        },
      });
      toast.success("Profile updated.");
      await router.invalidate();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      setSaving(true);
      await changeRetailPassword({
        data: {
          currentPassword: String(form.get("currentPassword") || ""),
          password: String(form.get("password") || ""),
          confirmPassword: String(form.get("confirmPassword") || ""),
        },
      });
      toast.success("Password changed. Please sign in again.");
      await navigate({ to: "/login", search: { redirect: "/account" } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change your password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="My Account"
        subtitle={`Welcome, ${String(account.user.full_name)}.`}
        trail={[{ label: "Account" }]}
      />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-8">
        <aside className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-left text-sm ${tab === t ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-secondary"}`}
            >
              {t}
            </button>
          ))}
          <button
            type="button"
            onClick={signOut}
            className="shrink-0 rounded-xl px-4 py-2.5 text-left text-sm text-destructive"
          >
            Logout
          </button>
        </aside>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-xl">{tab}</h2>
          {tab === "Dashboard" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                ["Orders", orders.length],
                ["Wishlist", wishlist.length],
                ["Recently viewed", recent.length],
              ].map(([l, v]) => (
                <div key={String(l)} className="rounded-xl bg-secondary p-4">
                  <p className="text-2xl font-semibold text-leaf-deep">{v}</p>
                  <p className="text-xs text-muted-foreground">{l}</p>
                </div>
              ))}
            </div>
          ) : null}
          {tab === "My Orders" || tab === "Track Order" ? (
            <ul className="mt-4 space-y-3">
              {orders.map((o) => (
                <li
                  key={String(o["id"])}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-4 text-sm"
                >
                  <span className="font-medium">{String(o["order_number"])}</span>
                  <span className="text-muted-foreground">
                    {new Date(String(o["created_at"])).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                  <span>{inr(Number(o["grand_total"]))}</span>
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs text-leaf-deep">
                    {String(o["status"]).replaceAll("_", " ")}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {tab === "Profile" ? (
            <form onSubmit={saveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
              <AccountField
                name="fullName"
                label="Full name"
                defaultValue={String(account.user.full_name)}
              />
              <AccountField
                name="mobile"
                label="Mobile number"
                defaultValue={String(account.user.mobile)}
                pattern="[6-9][0-9]{9}"
                inputMode="numeric"
              />
              <AccountField
                name="email"
                label="Email address"
                defaultValue={String(account.user.email)}
                type="email"
              />
              <SaveButton saving={saving} />
            </form>
          ) : null}
          {tab === "Addresses" ? (
            <div className="mt-4 rounded-xl border border-border p-5 text-sm">
              {latestAddress ? (
                <>
                  <p className="font-medium">Most recent delivery address</p>
                  <p className="mt-2 leading-6 text-muted-foreground">
                    {String(latestAddress["billing_address"])}
                    <br />
                    {String(latestAddress["city"])}, {String(latestAddress["state"])}{" "}
                    {String(latestAddress["pin_code"])}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    You can confirm or change this address during checkout.
                  </p>
                </>
              ) : (
                <p className="text-muted-foreground">
                  No delivery address yet. Your address will appear here after your first order.
                </p>
              )}
            </div>
          ) : null}
          {tab === "Change Password" ? (
            <form onSubmit={savePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
              <AccountField name="currentPassword" label="Current password" type="password" />
              <AccountField name="password" label="New password" type="password" minLength={8} />
              <AccountField
                name="confirmPassword"
                label="Confirm new password"
                type="password"
                minLength={8}
              />
              <SaveButton saving={saving} />
            </form>
          ) : null}
          {tab === "Wishlist" || tab === "Recently Viewed" ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {(tab === "Wishlist" ? wishlist : recent).map((s) => {
                const p = getProduct(s);
                return p ? (
                  <li
                    key={s}
                    className="flex items-center gap-3 rounded-xl border border-border p-3 text-sm"
                  >
                    <img src={p.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    {p.name}
                  </li>
                ) : null;
              })}
              {(tab === "Wishlist" ? wishlist : recent).length === 0 ? (
                <li className="text-sm text-muted-foreground">Nothing here yet.</li>
              ) : null}
            </ul>
          ) : null}
          {tab === "Reviews" ? (
            <p className="mt-4 text-sm text-muted-foreground">
              You have written 2 reviews. Thank you for helping other gardeners!
            </p>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function AccountField({
  name,
  label,
  defaultValue,
  type = "text",
  pattern,
  inputMode,
  minLength,
  className = "",
}: {
  name: string;
  label: string;
  defaultValue?: string;
  type?: string;
  pattern?: string;
  inputMode?: "numeric";
  minLength?: number;
  className?: string;
}) {
  return (
    <label className={`text-sm ${className}`}>
      {label}
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        pattern={pattern}
        inputMode={inputMode}
        minLength={minLength}
        required
        className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
      />
    </label>
  );
}

function SaveButton({ saving }: { saving: boolean }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className="w-fit self-end rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground disabled:opacity-60"
    >
      {saving ? "Saving..." : "Save changes"}
    </button>
  );
}
