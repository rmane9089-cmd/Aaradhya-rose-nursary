import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/site/PageHeader";
import { publicAuthenticationError } from "@/lib/public-auth-error";
import { requestRetailPasswordReset, resetRetailPassword } from "@/server/retail-actions";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Customer Password | Aaradhya Rose Nursery" },
      {
        name: "description",
        content: "Request or complete a secure customer account password reset.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search["token"] === "string" ? search["token"] : "",
  }),
  component: RetailResetPasswordPage,
});

const inputClass = "mt-1 h-11 w-full rounded-xl border border-border bg-background px-3";

function RetailResetPasswordPage() {
  const { token } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const request = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      setBusy(true);
      await requestRetailPasswordReset({
        data: { identifier: String(form.get("identifier")) },
      });
      toast.success(
        "If the account exists, password reset instructions will be sent to its registered email.",
      );
    } catch (error) {
      toast.error(
        publicAuthenticationError(
          error,
          "Password reset is temporarily unavailable. Please contact support.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  const reset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      setBusy(true);
      await resetRetailPassword({
        data: {
          token,
          password: String(form.get("password")),
          confirmPassword: String(form.get("confirmPassword")),
        },
      });
      toast.success("Password changed. Please sign in.");
      await navigate({ to: "/login", search: { redirect: "/account" } });
    } catch (error) {
      toast.error(
        publicAuthenticationError(
          error,
          "Password reset could not be completed. Please request a new link.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Reset Customer Password"
        subtitle="Secure links expire after 30 minutes and work once."
        trail={[{ label: "Login", to: "/login" }, { label: "Reset password" }]}
      />
      <div className="mx-auto max-w-md px-4 py-10">
        {token ? (
          <form
            method="post"
            onSubmit={reset}
            className="rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            <label className="block text-sm">
              New password
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                className={inputClass}
                required
              />
            </label>
            <label className="mt-4 block text-sm">
              Confirm new password
              <input
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                className={inputClass}
                required
              />
            </label>
            <button
              disabled={busy}
              className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              {busy ? "Updating..." : "Update password"}
            </button>
          </form>
        ) : (
          <form
            method="post"
            onSubmit={request}
            className="rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            <label className="block text-sm">
              Registered email or mobile number
              <input name="identifier" autoComplete="username" className={inputClass} required />
            </label>
            <button
              disabled={busy}
              className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              {busy ? "Requesting..." : "Request secure link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
