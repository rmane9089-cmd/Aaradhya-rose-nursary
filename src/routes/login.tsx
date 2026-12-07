import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/site/PageHeader";
import { publicAuthenticationError } from "@/lib/public-auth-error";
import { loginRetailCustomer } from "@/server/retail-actions";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Customer Login | Aaradhya Rose Nursery" },
      {
        name: "description",
        content: "Sign in securely to manage your Aaradhya Rose Nursery account and orders.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: search["redirect"] === "/account" ? "/account" : "/checkout",
  }),
  component: RetailLoginPage,
});

function RetailLoginPage() {
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const search = Route.useSearch();
  const destination = search.redirect === "/account" ? "/account" : "/checkout";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      setBusy(true);
      await loginRetailCustomer({
        data: {
          identifier: String(form.get("identifier")),
          password: String(form.get("password")),
          remember: form.get("remember") === "on",
        },
      });
      toast.success("Welcome back.");
      await navigate({ to: destination });
    } catch (error) {
      toast.error(
        publicAuthenticationError(
          error,
          "Sign-in is temporarily unavailable. Please try again later.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Customer Login"
        subtitle="Sign in securely to manage your account and orders."
        trail={[{ label: "Login" }]}
      />
      <div className="mx-auto max-w-md px-4 py-12">
        <form
          method="post"
          onSubmit={submit}
          className="rounded-2xl border border-border bg-card p-6 shadow-soft"
        >
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-secondary text-primary">
            <LockKeyhole size={20} />
          </span>
          <label className="mt-6 block text-sm">
            Email or mobile number
            <input
              name="identifier"
              autoComplete="username"
              className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3"
              required
            />
          </label>
          <label className="mt-4 block text-sm">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3"
              required
            />
          </label>
          <label className="mt-3 flex min-h-11 items-center gap-2 rounded-xl px-1 text-sm">
            <input name="remember" type="checkbox" /> Remember me
          </label>
          <button
            disabled={busy}
            className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {busy ? "Signing in..." : "Sign in and continue"}
          </button>
          <p className="mt-4 text-center text-sm">
            <a href="/reset-password" className="font-medium text-primary hover:underline">
              Forgot password?
            </a>
          </p>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            New customer?{" "}
            <a
              href={`/register?redirect=${encodeURIComponent(destination)}`}
              className="font-medium text-primary hover:underline"
            >
              Create an account
            </a>
          </p>
          {destination === "/checkout" ? (
            <p className="mt-3 text-center text-sm text-muted-foreground">
              Prefer not to create an account?{" "}
              <a href="/checkout" className="font-medium text-primary hover:underline">
                Continue as guest
              </a>
            </p>
          ) : null}
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Wholesale buyer? Use the separate{" "}
            <a href="/wholesale" className="text-primary underline underline-offset-2">
              B2B enquiry
            </a>{" "}
            flow.
          </p>
        </form>
      </div>
    </div>
  );
}
