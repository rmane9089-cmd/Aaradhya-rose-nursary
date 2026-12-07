import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/site/PageHeader";
import { getProduct } from "@/data/catalog";
import { inr, useStore } from "@/lib/store";
import {
  changeRetailPassword,
  deleteRetailAddress,
  getRetailAccount,
  logoutRetailCustomer,
  saveRetailAddress,
  updateRetailProfile,
} from "@/server/retail-actions";

type AddressRow = Record<string, unknown> & { id: number };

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
        content: "Manage your profile, recent delivery address, orders and saved products.",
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
  "Delivery Address",
  "My Orders",
  "Wishlist",
  "Recently Viewed",
  "Change Password",
];

function AccountPage() {
  const [tab, setTab] = useState("Dashboard");
  const { wishlist, recent } = useStore();
  const account = Route.useLoaderData();
  const orders = account.orders as Array<Record<string, unknown>>;
  const addresses = account.addresses as AddressRow[];
  const navigate = useNavigate();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressRow | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);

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

  const saveAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      setSaving(true);
      await saveRetailAddress({
        data: {
          id: editingAddress ? Number(editingAddress.id) : undefined,
          label: String(form.get("label") || "Home"),
          recipientName: String(form.get("recipientName") || ""),
          mobile: String(form.get("mobile") || ""),
          addressLine: String(form.get("addressLine") || ""),
          city: String(form.get("city") || ""),
          state: String(form.get("state") || ""),
          pinCode: String(form.get("pinCode") || ""),
          isDefault: form.get("isDefault") === "on",
        },
      });
      toast.success(editingAddress ? "Address updated." : "Address added.");
      setEditingAddress(null);
      setShowAddressForm(false);
      await router.invalidate();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the address.");
    } finally {
      setSaving(false);
    }
  };

  const removeAddress = async (address: AddressRow) => {
    if (!window.confirm(`Delete the ${String(address["label"])} address?`)) return;
    try {
      await deleteRetailAddress({ data: { id: Number(address.id) } });
      toast.success("Address deleted.");
      await router.invalidate();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the address.");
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
          {tab === "My Orders" ? (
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
          {tab === "Delivery Address" ? (
            <div className="mt-4 space-y-4 text-sm">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddress(null);
                    setShowAddressForm(true);
                  }}
                  className="rounded-lg bg-primary px-4 py-2 text-primary-foreground"
                >
                  Add address
                </button>
              </div>
              {showAddressForm ? (
                <AddressForm
                  address={editingAddress}
                  saving={saving}
                  onSubmit={saveAddress}
                  onCancel={() => {
                    setEditingAddress(null);
                    setShowAddressForm(false);
                  }}
                />
              ) : null}
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((address) => (
                  <article key={address.id} className="rounded-xl border border-border p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium">{String(address["label"])}</p>
                      {address["is_default"] ? (
                        <span className="rounded-full bg-secondary px-2 py-1 text-xs text-primary">
                          Default
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 font-medium">{String(address["recipient_name"])}</p>
                    <p className="mt-1 leading-6 text-muted-foreground">
                      {String(address["address_line"])}
                      <br />
                      {String(address["city"])}, {String(address["state"])}{" "}
                      {String(address["pin_code"])}
                      <br />
                      {String(address["mobile"])}
                    </p>
                    <div className="mt-4 flex gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddress(address);
                          setShowAddressForm(true);
                        }}
                        className="text-primary"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void removeAddress(address)}
                        className="text-destructive"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              {!addresses.length && !showAddressForm ? (
                <p className="rounded-xl border border-dashed p-5 text-muted-foreground">
                  No saved delivery addresses yet.
                </p>
              ) : null}
            </div>
          ) : null}
          {tab === "Change Password" ? (
            <form method="post" onSubmit={savePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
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
        </section>
      </div>
    </div>
  );
}

function AddressForm({
  address,
  saving,
  onSubmit,
  onCancel,
}: {
  address: AddressRow | null;
  saving: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onCancel: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-xl bg-secondary/50 p-5 sm:grid-cols-2">
      <AccountField
        name="label"
        label="Address label"
        defaultValue={String(address?.["label"] || "Home")}
      />
      <AccountField
        name="recipientName"
        label="Recipient name"
        defaultValue={String(address?.["recipient_name"] || "")}
      />
      <AccountField
        name="mobile"
        label="Mobile number"
        defaultValue={String(address?.["mobile"] || "")}
        pattern="[6-9][0-9]{9}"
        inputMode="numeric"
      />
      <AccountField
        name="pinCode"
        label="PIN code"
        defaultValue={String(address?.["pin_code"] || "")}
        pattern="[1-9][0-9]{5}"
        inputMode="numeric"
      />
      <AccountField
        name="addressLine"
        label="Street address"
        defaultValue={String(address?.["address_line"] || "")}
        className="sm:col-span-2"
      />
      <AccountField name="city" label="City" defaultValue={String(address?.["city"] || "")} />
      <AccountField name="state" label="State" defaultValue={String(address?.["state"] || "")} />
      <label className="flex items-center gap-2 sm:col-span-2">
        <input name="isDefault" type="checkbox" defaultChecked={Boolean(address?.["is_default"])} />
        Use as my default delivery address
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <SaveButton saving={saving} />
        <button type="button" onClick={onCancel} className="rounded-lg border px-4 py-2">
          Cancel
        </button>
      </div>
    </form>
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
