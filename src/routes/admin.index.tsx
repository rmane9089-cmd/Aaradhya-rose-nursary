import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Bell,
  Boxes,
  Download,
  FileSpreadsheet,
  FileText,
  Archive,
  ExternalLink,
  LogOut,
  Search,
  Settings,
  Tags,
  BadgePercent,
  Trash2,
  Users,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import Papa from "papaparse";
import {
  downloadCustomerDocument,
  downloadQuotationPdf,
  archiveQuotation,
  getAdminData,
  getB2bSession,
  logoutB2b,
  markNotificationRead,
  saveProduct,
  deleteProduct,
  deleteProductImage,
  reorderProductImages,
  saveCategory,
  deleteCategory,
  saveOffer,
  deleteOffer,
  updateCustomerStatus,
  updateQuotationStatus,
  updateSystemSettings,
  updateRetailOrderStatus,
} from "@/server/b2b-actions";

type Row = {
  [key: string]: unknown;
  id?: number;
  status?: string;
  read_at?: string | null;
  full_name?: string;
  business_name?: string;
  email?: string;
  mobile?: string;
  gst_number?: string | null;
  business_address?: string;
  city?: string;
  state?: string;
  pin_code?: string;
  customer_id?: number;
  kind?: string;
  rejection_remarks?: string | null;
  quotation_number?: string;
  product_count?: number;
  subtotal?: number;
  gst_amount?: number;
  grand_total?: number;
  download_count?: number;
  downloaded_at?: string | null;
  whatsapp_count?: number;
  name?: string;
  sku?: string;
  category?: string;
  description?: string;
  active?: number;
  featured?: number;
  retail_price?: number;
  wholesale_price?: number;
  minimum_quantity?: number;
  stock?: number;
  message?: string;
  created_at?: string;
  last_login_at?: string | null;
  quotation_id?: number;
  product_name?: string;
  quantity?: number;
  unit_price?: number;
  line_total?: number;
  note?: string;
  admin_name?: string;
  archived?: number;
  entity_type?: string;
  entity_id?: number;
  key?: string;
  value?: string;
};
type AdminData = {
  customers: Row[];
  retailCustomers: Row[];
  retailOrders: Row[];
  retailOrderItems: Row[];
  quotations: Row[];
  notifications: Row[];
  products: Row[];
  documents: Row[];
  settings: Row[];
  quotationItems: Row[];
  notes: Row[];
  categories: Row[];
  offers: Row[];
  productImages: Row[];
};

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [{ title: "Administration" }, { name: "robots", content: "noindex,nofollow" }],
  }),
  loader: async () => {
    const session = await getB2bSession();
    if (!session || session.actorType !== "admin") throw redirect({ to: "/admin/login" });
    return getAdminData() as Promise<AdminData>;
  },
  component: AdminDashboard,
});

const tabs = [
  ["Retail Customers", Users],
  ["Retail Orders", ShoppingBag],
  ["Customers", Users],
  ["Quotations", FileText],
  ["Products", Boxes],
  ["Categories", Tags],
  ["Offers", BadgePercent],
  ["Notifications", Bell],
  ["Settings", Settings],
] as const;
const money = (value: unknown) =>
  `Rs. ${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const parseList = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
};
const statusClass = (status: unknown) =>
  status === "approved" || status === "converted to order"
    ? "bg-secondary text-leaf-deep"
    : status === "rejected" || status === "cancelled"
      ? "bg-red-100 text-red-700"
      : status === "suspended"
        ? "bg-amber-100 text-amber-800"
        : "bg-muted text-foreground";

async function productImagePayload(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Images must be JPG, PNG or WebP.");
  if (file.size > 5 * 1024 * 1024) throw new Error(`${file.name} exceeds 5 MB.`);
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  return {
    name: file.name,
    type: file.type as "image/jpeg" | "image/png" | "image/webp",
    size: file.size,
    data,
  };
}

function AdminDashboard() {
  const initial = Route.useLoaderData() as AdminData;
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("Retail Customers");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();
  const refresh = async () => setData((await getAdminData()) as AdminData);
  const signOut = async () => {
    await logoutB2b();
    await navigate({ to: "/admin/login" });
  };
  const unread = data.notifications.filter((item: Row) => !item.read_at).length;
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <p className="font-display text-xl text-leaf-deep">Aaradhya Rose Nursery Admin</p>
            <p className="text-xs text-muted-foreground">B2B operations</p>
          </div>
          <button
            onClick={signOut}
            aria-label="Log out"
            title="Log out"
            className="grid h-10 w-10 place-items-center rounded-md hover:bg-secondary"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col">
          {tabs.map(([label, Icon]) => (
            <button
              key={label}
              onClick={() => setTab(label)}
              className={`relative flex shrink-0 items-center gap-2 rounded-md px-3 py-2.5 text-sm ${tab === label ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"}`}
            >
              <Icon size={17} />
              {label}
              {label === "Notifications" && unread ? (
                <span className="ml-auto rounded-full bg-accent px-2 text-xs text-accent-foreground">
                  {unread}
                </span>
              ) : null}
            </button>
          ))}
        </aside>
        <main className="min-w-0 rounded-md border border-border bg-card p-4 sm:p-6">
          {tab === "Retail Customers" ? <RetailCustomers rows={data.retailCustomers} /> : null}
          {tab === "Retail Orders" ? (
            <RetailOrders rows={data.retailOrders} refresh={refresh} />
          ) : null}
          {tab === "Customers" ? (
            <Customers
              data={data}
              query={query}
              setQuery={setQuery}
              filter={filter}
              setFilter={setFilter}
              refresh={refresh}
            />
          ) : null}
          {tab === "Quotations" ? <Quotations data={data} refresh={refresh} /> : null}
          {tab === "Products" ? (
            <Products rows={data.products} images={data.productImages} refresh={refresh} />
          ) : null}
          {tab === "Categories" ? <Categories rows={data.categories} refresh={refresh} /> : null}
          {tab === "Offers" ? (
            <Offers
              rows={data.offers}
              products={data.products}
              categories={data.categories}
              refresh={refresh}
            />
          ) : null}
          {tab === "Notifications" ? (
            <Notifications
              rows={data.notifications}
              refresh={refresh}
              open={(row) =>
                setTab(
                  row.entity_type === "quotation"
                    ? "Quotations"
                    : row.entity_type === "retail_order"
                      ? "Retail Orders"
                      : row.entity_type === "retail_customer"
                        ? "Retail Customers"
                        : "Customers",
                )
              }
            />
          ) : null}
          {tab === "Settings" ? <SettingsPanel settings={data.settings} /> : null}
        </main>
      </div>
    </div>
  );
}

function RetailCustomers({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const shown = rows.filter((row) =>
    `${row.full_name} ${row.email} ${row.mobile}`.toLowerCase().includes(query.toLowerCase()),
  );
  const paged = paginate(shown, page);
  return (
    <section>
      <Title title="Retail Customers" count={shown.length} />
      <Toolbar query={query} setQuery={setQuery}>
        <button
          onClick={() => exportCsv("retail-customers.csv", shown)}
          className="inline-flex items-center gap-2 rounded-md border px-3 text-sm"
        >
          <FileSpreadsheet size={16} /> Export CSV
        </button>
      </Toolbar>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-secondary">
            <tr>
              {["Customer", "Mobile", "Email", "Status", "Registered", "Last login"].map(
                (label) => (
                  <th key={label} className="p-3">
                    {label}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {paged.rows.map((row) => (
              <tr key={String(row.id)} className="border-b">
                <td className="p-3 font-medium">{String(row.full_name)}</td>
                <td className="p-3">{String(row.mobile)}</td>
                <td className="p-3">{String(row.email)}</td>
                <td className="p-3 capitalize">{String(row.status)}</td>
                <td className="p-3">{new Date(String(row.created_at)).toLocaleString("en-IN")}</td>
                <td className="p-3">
                  {row.last_login_at
                    ? new Date(String(row.last_login_at)).toLocaleString("en-IN")
                    : "Not yet"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No retail customers found.
          </p>
        ) : null}
      </div>
      <Pager total={shown.length} page={paged.page} setPage={setPage} />
    </section>
  );
}

const retailOrderStatuses = [
  "payment_pending",
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const;
const retailPaymentStatuses = ["pending", "paid", "cod", "failed", "refunded"] as const;

function RetailOrders({ rows, refresh }: { rows: Row[]; refresh: () => Promise<void> }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const shown = rows.filter((row) =>
    `${row["order_number"]} ${row["customer_name"]} ${row.email} ${row.mobile}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const paged = paginate(shown, page);
  const save = async (row: Row, status: string, paymentStatus: string) => {
    try {
      await updateRetailOrderStatus({
        data: {
          orderId: Number(row.id),
          status: status as (typeof retailOrderStatuses)[number],
          paymentStatus: paymentStatus as (typeof retailPaymentStatuses)[number],
        },
      });
      toast.success("Order updated.");
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the order.");
    }
  };
  return (
    <section>
      <Title title="Retail Orders" count={shown.length} />
      <Toolbar query={query} setQuery={setQuery}>
        <button
          onClick={() => exportCsv("retail-orders.csv", shown)}
          className="inline-flex items-center gap-2 rounded-md border px-3 text-sm"
        >
          <FileSpreadsheet size={16} /> Export CSV
        </button>
      </Toolbar>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-secondary">
            <tr>
              {[
                "Order",
                "Customer",
                "Items",
                "Payment",
                "Total",
                "Order status",
                "Payment status",
                "Created",
              ].map((label) => (
                <th key={label} className="p-3">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.rows.map((row) => (
              <tr key={String(row.id)} className="border-b align-top">
                <td className="p-3 font-medium">{String(row["order_number"])}</td>
                <td className="p-3">
                  <span className="block font-medium">{String(row["customer_name"])}</span>
                  <span className="text-xs text-muted-foreground">
                    {String(row.mobile)} · {String(row.email)}
                  </span>
                </td>
                <td className="p-3">{String(row["item_count"])}</td>
                <td className="p-3 uppercase">{String(row["payment_method"])}</td>
                <td className="p-3 font-medium">{money(row["grand_total"])}</td>
                <td className="p-3">
                  <select
                    value={String(row.status)}
                    onChange={(event) =>
                      void save(row, event.target.value, String(row["payment_status"]))
                    }
                    className="h-9 rounded-md border border-border bg-background px-2 capitalize"
                  >
                    {retailOrderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <select
                    value={String(row["payment_status"])}
                    onChange={(event) => void save(row, String(row.status), event.target.value)}
                    className="h-9 rounded-md border border-border bg-background px-2 capitalize"
                  >
                    {retailPaymentStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3">{new Date(String(row.created_at)).toLocaleString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No retail orders found.</p>
        ) : null}
      </div>
      <Pager total={shown.length} page={paged.page} setPage={setPage} />
    </section>
  );
}

function Toolbar({
  query,
  setQuery,
  children,
}: {
  query: string;
  setQuery: (value: string) => void;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap gap-3">
      <label className="relative min-w-[220px] flex-1">
        <Search className="absolute left-3 top-3 text-muted-foreground" size={16} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="h-10 w-full rounded-md border border-border pl-9 pr-3 text-sm"
        />
      </label>
      {children}
    </div>
  );
}

const ADMIN_PAGE_SIZE = 25;

function paginate<T>(rows: T[], requestedPage: number) {
  const pageCount = Math.max(1, Math.ceil(rows.length / ADMIN_PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * ADMIN_PAGE_SIZE;
  return { page, rows: rows.slice(start, start + ADMIN_PAGE_SIZE) };
}

function Pager({
  total,
  page,
  setPage,
}: {
  total: number;
  page: number;
  setPage: (page: number) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  if (pageCount === 1) return null;
  return (
    <nav className="mt-4 flex items-center justify-between gap-3 text-sm" aria-label="Pagination">
      <p className="text-muted-foreground">
        Page {page} of {pageCount} · {total} records
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1}
          className="rounded-md border px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => setPage(Math.min(pageCount, page + 1))}
          disabled={page === pageCount}
          className="rounded-md border px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </nav>
  );
}

function exportCsv(file: string, rows: Row[]) {
  if (!rows.length) {
    toast.error("There is no data to export.");
    return;
  }
  const keys = Object.keys(rows[0] ?? {});
  const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const csv = [
    keys.join(","),
    ...rows.map((row) => keys.map((key) => escape(row[key])).join(",")),
  ].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file;
  anchor.click();
  URL.revokeObjectURL(url);
}

function Customers({
  data,
  query,
  setQuery,
  filter,
  setFilter,
  refresh,
}: {
  data: AdminData;
  query: string;
  setQuery: (value: string) => void;
  filter: string;
  setFilter: (value: string) => void;
  refresh: () => Promise<void>;
}) {
  const [page, setPage] = useState(1);
  const rows = useMemo(
    () =>
      data.customers.filter(
        (row) =>
          (filter === "all" || row.status === filter) &&
          `${row.full_name} ${row.business_name} ${row.email} ${row.mobile}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [data.customers, filter, query],
  );
  const paged = paginate(rows, page);
  const change = async (id: number, status: "pending" | "approved" | "rejected" | "suspended") => {
    const remarks = status === "rejected" ? (window.prompt("Rejection remarks") ?? "") : "";
    await updateCustomerStatus({ data: { customerId: id, status, remarks } });
    toast.success(`Customer ${status}.`);
    await refresh();
  };
  const documentDownload = async (id: number) => {
    const file = await downloadCustomerDocument({ data: { documentId: id } });
    const binary = atob(file.base64);
    const url = URL.createObjectURL(
      new Blob([Uint8Array.from(binary, (char) => char.charCodeAt(0))], { type: file.mimeType }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section>
      <Title title="B2B Customers" count={rows.length} />
      <Toolbar query={query} setQuery={setQuery}>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-10 rounded-md border border-border px-3 text-sm"
        >
          <option value="all">All statuses</option>
          {["pending", "approved", "rejected", "suspended"].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <button
          onClick={() => exportCsv("b2b-customers.csv", rows)}
          className="inline-flex items-center gap-2 rounded-md border px-3 text-sm"
        >
          <FileSpreadsheet size={16} />
          Export CSV
        </button>
      </Toolbar>
      <div className="space-y-3">
        {paged.rows.map((row) => (
          <details key={String(row.id)} className="border border-border p-4">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3">
              <span className="font-medium">{String(row.business_name)}</span>
              <span className="text-sm text-muted-foreground">
                {String(row.full_name)} · {String(row.mobile)}
              </span>
              <span
                className={`ml-auto rounded-full px-2.5 py-1 text-xs capitalize ${statusClass(row.status)}`}
              >
                {String(row.status)}
              </span>
            </summary>
            <div className="mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2">
              <p>
                <span className="text-muted-foreground">Email:</span> {String(row.email)}
              </p>
              <p>
                <span className="text-muted-foreground">GST:</span> {String(row.gst_number || "-")}
              </p>
              <p className="sm:col-span-2">
                <span className="text-muted-foreground">Address:</span>{" "}
                {String(row.business_address)}, {String(row.city)}, {String(row.state)}{" "}
                {String(row.pin_code)}
              </p>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                {data.documents
                  .filter((document) => document.customer_id === row.id)
                  .map((document) => (
                    <button
                      key={String(document.id)}
                      onClick={() => documentDownload(Number(document.id))}
                      className="rounded-md border px-3 py-2 text-xs"
                    >
                      <Download size={13} className="mr-1 inline" />
                      {String(document.kind).replaceAll("_", " ")}
                    </button>
                  ))}
              </div>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <button
                  onClick={() => change(Number(row.id), "approved")}
                  className="rounded-md bg-primary px-3 py-2 text-xs text-primary-foreground"
                >
                  Approve / Reactivate
                </button>
                <button
                  onClick={() => change(Number(row.id), "rejected")}
                  className="rounded-md border border-red-300 px-3 py-2 text-xs text-red-700"
                >
                  Reject
                </button>
                <button
                  onClick={() => change(Number(row.id), "suspended")}
                  className="rounded-md border px-3 py-2 text-xs"
                >
                  Suspend
                </button>
              </div>
              {row.rejection_remarks ? (
                <p className="sm:col-span-2">
                  <span className="text-muted-foreground">Remarks:</span>{" "}
                  {String(row.rejection_remarks)}
                </p>
              ) : null}
            </div>
          </details>
        ))}
      </div>
      <Pager total={rows.length} page={paged.page} setPage={setPage} />
    </section>
  );
}

const quoteStatuses = [
  "draft",
  "generated",
  "downloaded",
  "new enquiry",
  "contacted",
  "follow-up",
  "negotiation",
  "confirmed",
  "converted to order",
  "cancelled",
];
function Quotations({ data, refresh }: { data: AdminData; refresh: () => Promise<void> }) {
  const rows = data.quotations;
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Row | null>(null);
  const [page, setPage] = useState(1);
  const shown = rows.filter((row) =>
    `${row.quotation_number} ${row.full_name} ${row.business_name}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const paged = paginate(shown, page);
  const download = async (id: number) => {
    const file = await downloadQuotationPdf({
      data: { quotationId: id, trackDownload: false },
    });
    const binary = atob(file.base64);
    const url = URL.createObjectURL(
      new Blob([Uint8Array.from(binary, (char) => char.charCodeAt(0))], {
        type: "application/pdf",
      }),
    );
    window.open(url, "_blank", "noopener,noreferrer");
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  const change = async (id: number, status: string) => {
    const note = window.prompt("Optional internal note") ?? "";
    await updateQuotationStatus({ data: { quotationId: id, status, note } });
    toast.success("Quotation updated.");
    await refresh();
  };
  const archive = async (id: number, archived: boolean) => {
    await archiveQuotation({ data: { quotationId: id, archived } });
    toast.success(archived ? "Quotation archived." : "Quotation restored.");
    setSelected(null);
    await refresh();
  };
  return (
    <section>
      <Title title="Quotation Management" count={shown.length} />
      <Toolbar query={query} setQuery={setQuery}>
        <button
          onClick={() => exportCsv("b2b-quotations.csv", shown)}
          className="inline-flex items-center gap-2 rounded-md border px-3 text-sm"
        >
          <FileSpreadsheet size={16} />
          Export CSV
        </button>
      </Toolbar>
      {selected ? (
        <div className="mb-5 border border-border bg-muted/30 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium">{String(selected.quotation_number)}</p>
              <p className="text-sm text-muted-foreground">
                {String(selected.business_name)} · {String(selected.full_name)}
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={`tel:${String(selected.mobile)}`}
                className="inline-flex items-center gap-1 rounded-md border bg-card px-3 py-2 text-xs"
              >
                Contact <ExternalLink size={13} />
              </a>
              <button
                onClick={() => archive(Number(selected.id), !selected.archived)}
                className="inline-flex items-center gap-1 rounded-md border bg-card px-3 py-2 text-xs"
              >
                <Archive size={13} /> {selected.archived ? "Restore" : "Archive"}
              </button>
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead>
                <tr className="border-b">
                  <th className="py-2">Product</th>
                  <th>SKU</th>
                  <th className="text-right">Rate</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.quotationItems
                  .filter((item) => item.quotation_id === selected.id)
                  .map((item) => (
                    <tr key={String(item.id)} className="border-b">
                      <td className="py-2">{String(item.product_name)}</td>
                      <td>{String(item.sku)}</td>
                      <td className="text-right">{money(item.unit_price)}</td>
                      <td className="text-right">{String(item.quantity)}</td>
                      <td className="text-right">{money(item.line_total)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Internal notes</p>
            {data.notes
              .filter((note) => note.quotation_id === selected.id)
              .map((note) => (
                <p key={String(note.id)} className="mt-2 border-l-2 border-primary pl-3 text-sm">
                  {String(note.note)}{" "}
                  <span className="text-xs text-muted-foreground">
                    · {String(note.admin_name || "Admin")}
                  </span>
                </p>
              ))}
            {!data.notes.some((note) => note.quotation_id === selected.id) ? (
              <p className="mt-2 text-sm text-muted-foreground">No internal notes.</p>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-left text-sm">
          <thead className="bg-secondary">
            <tr>
              {[
                "Quotation",
                "Customer",
                "Products",
                "Subtotal",
                "GST",
                "Grand total",
                "Downloads",
                "WhatsApp",
                "Status",
                "Actions",
              ].map((item) => (
                <th key={item} className="p-3">
                  {item}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.rows.map((row) => (
              <tr key={String(row.id)} className="border-b">
                <td className="p-3 font-medium">{String(row.quotation_number)}</td>
                <td className="p-3">
                  {String(row.business_name)}
                  <br />
                  <span className="text-xs text-muted-foreground">{String(row.full_name)}</span>
                </td>
                <td className="p-3">{String(row.product_count)}</td>
                <td className="p-3">{money(row.subtotal)}</td>
                <td className="p-3">{money(row.gst_amount)}</td>
                <td className="p-3 font-medium">{money(row.grand_total)}</td>
                <td className="p-3">
                  {String(row.download_count)}
                  <br />
                  <span className="text-xs text-muted-foreground">
                    {row.downloaded_at
                      ? new Date(String(row.downloaded_at)).toLocaleString("en-IN")
                      : "Never"}
                  </span>
                </td>
                <td className="p-3">{Number(row.whatsapp_count) ? "Clicked" : "No"}</td>
                <td className="p-3">
                  <select
                    value={String(row.status)}
                    onChange={(e) => change(Number(row.id), e.target.value)}
                    className="rounded-md border px-2 py-1.5 text-xs"
                  >
                    {quoteStatuses.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <div className="flex gap-3">
                    <button
                      onClick={() => setSelected(row)}
                      title="View details"
                      className="text-primary"
                    >
                      <FileText size={17} />
                    </button>
                    <button
                      onClick={() => download(Number(row.id))}
                      title="View PDF"
                      className="text-primary"
                    >
                      <Download size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager total={shown.length} page={paged.page} setPage={setPage} />
    </section>
  );
}

function Products({
  rows,
  images,
  refresh,
}: {
  rows: Row[];
  images: Row[];
  refresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Row | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [saving, setSaving] = useState(false);
  const fieldValues: Row = editing
    ? {
        ...editing,
        retailPrice: editing.retail_price,
        mrp: editing["mrp"] ?? editing.retail_price,
        wholesalePrice: editing.wholesale_price,
        gstRate: editing["gst_rate"] ?? 18,
        minimumQuantity: editing.minimum_quantity,
        sizeLabel: editing["size_label"] ?? "Medium",
        potSize: editing["pot_size"] ?? "6 inch",
        potType: editing["pot_type"] ?? "Nursery Pot",
        water: editing["water_requirement"] ?? "Medium",
        reviewCount: editing["review_count"] ?? 0,
      }
    : {};
  const shown = rows.filter((row) =>
    `${row.name} ${row.sku} ${row.category}`.toLowerCase().includes(query.toLowerCase()),
  );
  const paged = paginate(shown, page);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    const form = new FormData(event.currentTarget);
    const files = form
      .getAll("images")
      .filter((value): value is File => value instanceof File && value.size > 0);
    if (files.length > 8) {
      toast.error("Upload a maximum of 8 images.");
      setSaving(false);
      return;
    }
    try {
      const images = await Promise.all(files.map(productImagePayload));
      await saveProduct({
        data: {
          id: editing?.id ? Number(editing.id) : undefined,
          sku: String(form.get("sku")),
          slug: String(form.get("slug")),
          name: String(form.get("name")),
          category: String(form.get("category")),
          description: String(form.get("description")),
          image: String(form.get("image")),
          retailPrice: Number(form.get("retailPrice")),
          mrp: Number(form.get("mrp")),
          wholesalePrice: Number(form.get("wholesalePrice")),
          gstRate: Number(form.get("gstRate")),
          minimumQuantity: Number(form.get("minimumQuantity")),
          stock: Number(form.get("stock")),
          active: form.get("active") === "on",
          featured: form.get("featured") === "on",
          isNew: form.get("isNew") === "on",
          wholesaleEnabled: form.get("wholesaleEnabled") === "on",
          botanical: String(form.get("botanical")),
          sunlight: String(form.get("sunlight")) as
            "Bright Indirect" | "Full Sun" | "Partial Shade" | "Low Light",
          water: String(form.get("water")) as "Low" | "Medium" | "High",
          sizeLabel: String(form.get("sizeLabel")) as "Small" | "Medium" | "Large",
          potSize: String(form.get("potSize")),
          potType: String(form.get("potType")),
          placement: String(form.get("placement")) as "Indoor" | "Outdoor",
          petSafe: form.get("petSafe") === "on",
          difficulty: String(form.get("difficulty")) as "Easy" | "Moderate",
          rating: Number(form.get("rating")),
          reviewCount: Number(form.get("reviewCount")),
          care: String(form.get("care"))
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean),
          groups: String(form.get("groups"))
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          images,
        },
      });
      toast.success("Product saved.");
      setEditing(null);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };
  const importCsv = (file: File) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async ({ data: imported, errors }) => {
        if (errors.length) {
          toast.error(`CSV error on row ${errors[0]?.row ?? 1}.`);
          return;
        }
        try {
          for (const item of imported) {
            await saveProduct({
              data: {
                sku: item["sku"] ?? "",
                slug: item["slug"] ?? "",
                name: item["name"] ?? "",
                category: item["category"] ?? "",
                description: item["description"] ?? "",
                image: item["image"] ?? "",
                retailPrice: Number(item["retail_price"] ?? 0),
                mrp: Number(item["mrp"] ?? item["retail_price"] ?? 0),
                wholesalePrice: Number(item["wholesale_price"] ?? 0),
                gstRate: Number(item["gst_rate"] ?? 18),
                minimumQuantity: Number(item["minimum_quantity"] ?? 1),
                stock: Number(item["stock"] ?? 0),
                active: item["active"] !== "false" && item["active"] !== "0",
                featured: item["featured"] === "true" || item["featured"] === "1",
                isNew: item["is_new"] === "true" || item["is_new"] === "1",
                wholesaleEnabled:
                  item["wholesale_enabled"] !== "false" && item["wholesale_enabled"] !== "0",
                botanical: item["botanical"] ?? "",
                sunlight: (item["sunlight"] || "Bright Indirect") as "Bright Indirect",
                water: (item["water"] || "Medium") as "Medium",
                sizeLabel: (item["size"] || "Medium") as "Medium",
                potSize: item["pot_size"] || "6 inch",
                potType: item["pot_type"] || "Nursery Pot",
                placement: (item["placement"] || "Indoor") as "Indoor",
                petSafe: item["pet_safe"] !== "false" && item["pet_safe"] !== "0",
                difficulty: (item["difficulty"] || "Easy") as "Easy",
                rating: Number(item["rating"] || 4.5),
                reviewCount: Number(item["review_count"] || 0),
                care: (item["care"] || "")
                  .split("|")
                  .map((value) => value.trim())
                  .filter(Boolean),
                groups: (item["groups"] || "")
                  .split(",")
                  .map((value) => value.trim())
                  .filter(Boolean),
              },
            });
          }
          toast.success(`${imported.length} products imported.`);
          await refresh();
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "CSV import failed.");
        }
      },
    });
  };
  const deactivate = async (row: Row) => {
    if (!window.confirm(`Deactivate ${String(row.name)}?`)) return;
    await saveProduct({
      data: {
        id: Number(row.id),
        sku: String(row.sku),
        slug: String(row["slug"]),
        name: String(row.name),
        category: String(row.category),
        description: String(row.description ?? ""),
        image: String(row["image"] ?? ""),
        retailPrice: Number(row.retail_price),
        mrp: Number(row["mrp"] ?? row.retail_price),
        wholesalePrice: Number(row.wholesale_price),
        gstRate: Number(row["gst_rate"] ?? 18),
        minimumQuantity: Number(row.minimum_quantity),
        stock: Number(row.stock),
        active: false,
        featured: Boolean(row.featured),
        isNew: Boolean(row["is_new"]),
        wholesaleEnabled: Boolean(row["wholesale_enabled"]),
        botanical: String(row["botanical"] ?? ""),
        sunlight: String(row["sunlight"] ?? "Bright Indirect") as "Bright Indirect",
        water: String(row["water_requirement"] ?? "Medium") as "Medium",
        sizeLabel: String(row["size_label"] ?? "Medium") as "Medium",
        potSize: String(row["pot_size"] ?? "6 inch"),
        potType: String(row["pot_type"] ?? "Nursery Pot"),
        placement: String(row["placement"] ?? "Indoor") as "Indoor",
        petSafe: Boolean(row["pet_safe"]),
        difficulty: String(row["difficulty"] ?? "Easy") as "Easy",
        rating: Number(row["rating"] ?? 4.5),
        reviewCount: Number(row["review_count"] ?? 0),
        care: parseList(row["care_instructions"]),
        groups: parseList(row["product_groups"]),
        images: [],
      },
    });
    toast.success("Product deactivated.");
    await refresh();
  };
  const remove = async (row: Row) => {
    if (!window.confirm(`Delete ${String(row.name)}? Referenced products will be safely archived.`))
      return;
    const result = await deleteProduct({ data: { productId: Number(row.id) } });
    toast.success(
      result.archived ? "Product archived because it has quotation history." : "Product deleted.",
    );
    await refresh();
  };
  const moveImage = async (productId: number, imageId: number, direction: -1 | 1) => {
    const ordered = images
      .filter((image) => Number(image["product_id"]) === productId)
      .sort((a, b) => Number(a["sort_order"]) - Number(b["sort_order"]));
    const index = ordered.findIndex((image) => Number(image.id) === imageId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ordered.length) return;
    [ordered[index], ordered[target]] = [ordered[target]!, ordered[index]!];
    await reorderProductImages({
      data: { productId, imageIds: ordered.map((image) => Number(image.id)) },
    });
    await refresh();
  };
  return (
    <section>
      <Title title="Product Management" count={shown.length} />
      <Toolbar query={query} setQuery={setQuery}>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 text-sm">
          <FileSpreadsheet size={16} /> Import CSV
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) importCsv(file);
              event.target.value = "";
            }}
          />
        </label>
        <button
          onClick={() => setEditing({})}
          className="rounded-md bg-primary px-4 text-sm text-primary-foreground"
        >
          Add product
        </button>
      </Toolbar>
      {editing ? (
        <form
          onSubmit={submit}
          className="mb-6 grid gap-3 border-y py-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {(
            [
              ["name", "Product name", "text"],
              ["sku", "SKU", "text"],
              ["slug", "Slug", "text"],
              ["category", "Category", "text"],
              ["retailPrice", "Retail price", "number"],
              ["mrp", "MRP / compare price", "number"],
              ["wholesalePrice", "Wholesale price", "number"],
              ["gstRate", "GST rate", "number"],
              ["minimumQuantity", "Minimum quantity", "number"],
              ["stock", "Stock", "number"],
              ["image", "Image path", "text"],
              ["botanical", "Botanical name", "text"],
              ["potSize", "Pot size", "text"],
              ["potType", "Pot type", "text"],
              ["rating", "Rating (0-5)", "number"],
              ["reviewCount", "Review count", "number"],
            ] as [string, string, string][]
          ).map(([name, label, type]) => (
            <label key={name} className="text-xs">
              {label}
              <input
                name={name}
                type={type}
                defaultValue={String(
                  fieldValues[name] ?? (name === "gstRate" ? 18 : name === "rating" ? 4.5 : ""),
                )}
                className="mt-1 h-10 w-full rounded-md border px-3 text-sm"
                required={name !== "image" && name !== "botanical"}
                step={type === "number" ? "any" : undefined}
              />
            </label>
          ))}
          {[
            ["sunlight", "Sunlight", ["Bright Indirect", "Full Sun", "Partial Shade", "Low Light"]],
            ["water", "Water requirement", ["Low", "Medium", "High"]],
            ["sizeLabel", "Plant size", ["Small", "Medium", "Large"]],
            ["placement", "Placement", ["Indoor", "Outdoor"]],
            ["difficulty", "Difficulty", ["Easy", "Moderate"]],
          ].map(([name, label, options]) => (
            <label key={String(name)} className="text-xs">
              {String(label)}
              <select
                name={String(name)}
                defaultValue={String(fieldValues[String(name)] ?? options?.[0])}
                className="mt-1 h-10 w-full rounded-md border px-3 text-sm"
              >
                {(options as string[]).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          ))}
          <label className="text-xs sm:col-span-2 lg:col-span-3">
            Description
            <textarea
              name="description"
              defaultValue={String(editing.description ?? "")}
              className="mt-1 w-full rounded-md border p-3 text-sm"
              rows={2}
            />
          </label>
          <label className="text-xs sm:col-span-2 lg:col-span-3">
            Care instructions (one per line)
            <textarea
              name="care"
              defaultValue={parseList(editing["care_instructions"]).join("\n")}
              className="mt-1 w-full rounded-md border p-3 text-sm"
              rows={3}
            />
          </label>
          <label className="text-xs sm:col-span-2 lg:col-span-3">
            Groups (comma separated: new, bestsellers, essentials...)
            <input
              name="groups"
              defaultValue={parseList(editing["product_groups"]).join(", ")}
              className="mt-1 h-10 w-full rounded-md border px-3 text-sm"
            />
          </label>
          <label className="text-xs sm:col-span-2 lg:col-span-3">
            Product images (up to 8)
            <input
              name="images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="mt-1 block w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="active"
              type="checkbox"
              defaultChecked={editing.active === undefined || Boolean(editing.active)}
            />
            Active
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input name="featured" type="checkbox" defaultChecked={Boolean(editing.featured)} />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input name="isNew" type="checkbox" defaultChecked={Boolean(editing["is_new"])} /> New
            arrival
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="wholesaleEnabled"
              type="checkbox"
              defaultChecked={
                editing["wholesale_enabled"] === undefined || Boolean(editing["wholesale_enabled"])
              }
            />{" "}
            Wholesale enabled
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="petSafe"
              type="checkbox"
              defaultChecked={editing["pet_safe"] === undefined || Boolean(editing["pet_safe"])}
            />{" "}
            Pet safe
          </label>
          {editing.id ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="mb-2 text-xs font-medium">Existing images</p>
              <div className="flex flex-wrap gap-3">
                {images
                  .filter((image) => Number(image["product_id"]) === Number(editing.id))
                  .map((image) => (
                    <div key={String(image.id)} className="relative">
                      <img
                        src={String(image["path"])}
                        alt=""
                        className="h-20 w-20 rounded-md border object-cover"
                      />
                      <button
                        type="button"
                        aria-label="Delete image"
                        onClick={async () => {
                          if (!window.confirm("Delete this image?")) return;
                          await deleteProductImage({ data: { imageId: Number(image.id) } });
                          await refresh();
                        }}
                        className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-white"
                      >
                        <Trash2 size={12} />
                      </button>
                      <div className="mt-1 flex justify-center gap-1">
                        <button
                          type="button"
                          aria-label="Move image left"
                          onClick={() => moveImage(Number(editing.id), Number(image.id), -1)}
                          className="rounded border px-2 text-xs"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          aria-label="Move image right"
                          onClick={() => moveImage(Number(editing.id), Number(image.id), 1)}
                          className="rounded border px-2 text-xs"
                        >
                          →
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ) : null}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-md border px-4 py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-secondary">
            <tr>
              {[
                "SKU",
                "Product",
                "Category",
                "Retail",
                "Wholesale",
                "MOQ",
                "Stock",
                "State",
                "",
              ].map((item) => (
                <th key={item} className="p-3">
                  {item}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.rows.map((row) => (
              <tr key={String(row.id)} className="border-b">
                <td className="p-3">{String(row.sku)}</td>
                <td className="p-3 font-medium">
                  <div className="flex min-w-[220px] items-center gap-3">
                    <img
                      src={String(row["display_image"] || row["image"] || "")}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-md border bg-secondary/40 object-contain"
                    />
                    <div>
                      <p>{String(row.name)}</p>
                      <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                        {Number(row["image_count"] || 0)}{" "}
                        {Number(row["image_count"] || 0) === 1 ? "image" : "images"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-3">{String(row.category)}</td>
                <td className="p-3">{money(row.retail_price)}</td>
                <td className="p-3">{money(row.wholesale_price)}</td>
                <td className="p-3">{String(row.minimum_quantity)}</td>
                <td className="p-3">{String(row.stock)}</td>
                <td className="p-3">{row.active ? "Active" : "Inactive"}</td>
                <td className="p-3">
                  <div className="flex gap-3">
                    <button onClick={() => setEditing(row)} className="text-primary">
                      Edit
                    </button>
                    {row.active ? (
                      <button onClick={() => deactivate(row)} className="text-destructive">
                        Deactivate
                      </button>
                    ) : null}
                    <button onClick={() => remove(row)} className="text-destructive">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager total={shown.length} page={paged.page} setPage={setPage} />
    </section>
  );
}
function Categories({ rows, refresh }: { rows: Row[]; refresh: () => Promise<void> }) {
  const [editing, setEditing] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      const selectedImage = form.get("categoryImage");
      let image = String(form.get("image") ?? "").trim();
      if (!image) image = String(form.get("existingImage") ?? "");
      if (selectedImage instanceof File && selectedImage.size > 0)
        image = (await productImagePayload(selectedImage)).data;
      await saveCategory({
        data: {
          id: editing?.id ? Number(editing.id) : undefined,
          name: String(form.get("name")),
          slug: String(form.get("slug")),
          description: String(form.get("description")),
          image,
          sortOrder: Number(form.get("sortOrder")),
          active: form.get("active") === "on",
        },
      });
      toast.success("Category saved.");
      setEditing(null);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <section>
      <Title title="Category Management" count={rows.length} />
      <div className="mb-5 flex justify-end">
        <button
          onClick={() => setEditing({})}
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          Add category
        </button>
      </div>
      {editing ? (
        <form onSubmit={submit} className="mb-6 grid gap-3 border-y py-5 sm:grid-cols-2">
          <label className="text-xs">
            Name
            <input
              name="name"
              required
              defaultValue={String(editing.name ?? "")}
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
          </label>
          <label className="text-xs">
            Slug
            <input
              name="slug"
              required
              pattern="[-a-z0-9]+"
              defaultValue={String(editing["slug"] ?? "")}
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
          </label>
          <label className="text-xs">
            Image URL (optional)
            <input
              name="image"
              type="url"
              defaultValue={
                String(editing["image"] ?? "").startsWith("data:")
                  ? ""
                  : String(editing["image"] ?? "")
              }
              placeholder="https://example.com/category-image.webp"
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
            <input name="existingImage" type="hidden" value={String(editing["image"] ?? "")} />
          </label>
          <label className="text-xs">
            Sort order
            <input
              name="sortOrder"
              type="number"
              min="0"
              required
              defaultValue={String(editing["sort_order"] ?? 0)}
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
          </label>
          <label className="text-xs sm:col-span-2">
            Choose category image from phone or computer
            <input
              name="categoryImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="mt-1 block w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2"
            />
            <span className="mt-1 block text-muted-foreground">
              JPG, PNG or WebP. Maximum 5 MB. A new image replaces the current image.
            </span>
            {editing["image"] ? (
              <img
                src={String(editing["image"])}
                alt="Current category"
                className="mt-3 h-24 w-24 rounded-md border bg-secondary/40 object-cover"
              />
            ) : null}
          </label>
          <label className="text-xs sm:col-span-2">
            Description
            <textarea
              name="description"
              rows={3}
              defaultValue={String(editing.description ?? "")}
              className="mt-1 w-full rounded-md border p-3"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="active"
              type="checkbox"
              defaultChecked={editing.active === undefined || Boolean(editing.active)}
            />{" "}
            Active
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-md border px-4 py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary">
            <tr>
              {["Name", "Slug", "Products", "Order", "State", ""].map((h) => (
                <th key={h} className="p-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)} className="border-b">
                <td className="p-3 font-medium">{String(row.name)}</td>
                <td className="p-3">{String(row["slug"])}</td>
                <td className="p-3">{String(row.product_count ?? 0)}</td>
                <td className="p-3">{String(row["sort_order"] ?? 0)}</td>
                <td className="p-3">{row.active ? "Active" : "Inactive"}</td>
                <td className="p-3">
                  <div className="flex gap-3">
                    <button onClick={() => setEditing(row)} className="text-primary">
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        if (
                          !window.confirm(
                            `Delete ${String(row.name)}? Categories containing products will be deactivated.`,
                          )
                        )
                          return;
                        const result = await deleteCategory({
                          data: { categoryId: Number(row.id) },
                        });
                        toast.success(
                          result.archived
                            ? "Category deactivated because it contains products."
                            : "Category deleted.",
                        );
                        await refresh();
                      }}
                      className="text-destructive"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Offers({
  rows,
  products,
  categories,
  refresh,
}: {
  rows: Row[];
  products: Row[];
  categories: Row[];
  refresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      await saveOffer({
        data: {
          id: editing?.id ? Number(editing.id) : undefined,
          name: String(form.get("name")),
          description: String(form.get("description")),
          offerType: String(form.get("offerType")) as
            "percentage" | "fixed" | "buy_x_get_percentage",
          discountValue: Number(form.get("discountValue")),
          buyQuantity: Number(form.get("buyQuantity")),
          rewardQuantity: Number(form.get("rewardQuantity")),
          categoryId: form.get("categoryId") ? Number(form.get("categoryId")) : null,
          productIds: form.getAll("productIds").map(Number),
          startsAt: form.get("startsAt")
            ? String(form.get("startsAt")).replace("T", " ") + ":00"
            : null,
          endsAt: form.get("endsAt") ? String(form.get("endsAt")).replace("T", " ") + ":00" : null,
          active: form.get("active") === "on",
        },
      });
      toast.success("Offer saved.");
      setEditing(null);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save offer.");
    } finally {
      setSaving(false);
    }
  };
  const selected = editing
    ? String(editing["product_ids"] ?? "")
        .split(",")
        .filter(Boolean)
        .map(Number)
    : [];
  const dateValue = (value: unknown) => (value ? String(value).replace(" ", "T").slice(0, 16) : "");
  return (
    <section>
      <Title title="Offer Management" count={rows.length} />
      <div className="mb-5 flex justify-end">
        <button
          onClick={() => setEditing({})}
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          Add offer
        </button>
      </div>
      {editing ? (
        <form
          onSubmit={submit}
          className="mb-6 grid gap-3 border-y py-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <label className="text-xs">
            Offer name
            <input
              name="name"
              required
              defaultValue={String(editing.name ?? "")}
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
          </label>
          <label className="text-xs">
            Type
            <select
              name="offerType"
              defaultValue={String(editing["offer_type"] ?? "percentage")}
              className="mt-1 h-10 w-full rounded-md border px-3"
            >
              <option value="percentage">Percentage discount</option>
              <option value="fixed">Fixed amount discount</option>
              <option value="buy_x_get_percentage">Buy X, discount next items</option>
            </select>
          </label>
          <label className="text-xs">
            Discount value (% or Rs.)
            <input
              name="discountValue"
              type="number"
              min="0"
              step="any"
              required
              defaultValue={String(editing["discount_value"] ?? 0)}
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
          </label>
          <label className="text-xs">
            Buy quantity
            <input
              name="buyQuantity"
              type="number"
              min="1"
              required
              defaultValue={String(editing["buy_quantity"] ?? 2)}
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
          </label>
          <label className="text-xs">
            Discounted quantity
            <input
              name="rewardQuantity"
              type="number"
              min="1"
              required
              defaultValue={String(editing["reward_quantity"] ?? 1)}
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
          </label>
          <label className="text-xs">
            Category (optional)
            <select
              name="categoryId"
              defaultValue={String(editing["category_id"] ?? "")}
              className="mt-1 h-10 w-full rounded-md border px-3"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={String(category.id)} value={String(category.id)}>
                  {String(category.name)}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs">
            Starts at
            <input
              name="startsAt"
              type="datetime-local"
              defaultValue={dateValue(editing["starts_at"])}
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
          </label>
          <label className="text-xs">
            Ends at
            <input
              name="endsAt"
              type="datetime-local"
              defaultValue={dateValue(editing["ends_at"])}
              className="mt-1 h-10 w-full rounded-md border px-3"
            />
          </label>
          <label className="text-xs sm:col-span-2 lg:col-span-3">
            Specific products (optional; overrides category)
            <select
              name="productIds"
              multiple
              defaultValue={selected.map(String)}
              className="mt-1 h-40 w-full rounded-md border p-2"
            >
              {products
                .filter((p) => !p["deleted_at"])
                .map((product) => (
                  <option key={String(product.id)} value={String(product.id)}>
                    {String(product.sku)} — {String(product.name)}
                  </option>
                ))}
            </select>
            <span className="text-muted-foreground">Use Ctrl/Cmd to select multiple products.</span>
          </label>
          <label className="text-xs sm:col-span-2 lg:col-span-3">
            Description
            <textarea
              name="description"
              rows={2}
              defaultValue={String(editing.description ?? "")}
              className="mt-1 w-full rounded-md border p-3"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="active"
              type="checkbox"
              defaultChecked={editing.active === undefined || Boolean(editing.active)}
            />{" "}
            Active
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-md border px-4 py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-secondary">
            <tr>
              {["Offer", "Type", "Value", "Scope", "Schedule", "State", ""].map((h) => (
                <th key={h} className="p-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)} className="border-b">
                <td className="p-3 font-medium">{String(row.name)}</td>
                <td className="p-3">{String(row["offer_type"])}</td>
                <td className="p-3">{String(row["discount_value"])}</td>
                <td className="p-3">
                  {row["product_ids"]
                    ? `${String(row["product_ids"]).split(",").length} products`
                    : String(row.category ?? "All products")}
                </td>
                <td className="p-3 text-xs">
                  {String(row["starts_at"] ?? "Now")} — {String(row["ends_at"] ?? "No end")}
                </td>
                <td className="p-3">{row.active ? "Active" : "Inactive"}</td>
                <td className="p-3">
                  <div className="flex gap-3">
                    <button onClick={() => setEditing(row)} className="text-primary">
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        if (!window.confirm(`Delete ${String(row.name)}?`)) return;
                        await deleteOffer({ data: { offerId: Number(row.id) } });
                        toast.success("Offer deleted.");
                        await refresh();
                      }}
                      className="text-destructive"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function Notifications({
  rows,
  refresh,
  open,
}: {
  rows: Row[];
  refresh: () => Promise<void>;
  open: (row: Row) => void;
}) {
  return (
    <section>
      <Title title="Admin Notifications" count={rows.filter((row) => !row.read_at).length} />
      <div className="divide-y">
        {rows.map((row) => (
          <button
            key={String(row.id)}
            onClick={async () => {
              await markNotificationRead({ data: { notificationId: Number(row.id) } });
              await refresh();
              open(row);
            }}
            className={`w-full p-4 text-left ${row.read_at ? "opacity-60" : "bg-secondary/40"}`}
          >
            <p className="text-sm font-medium">{String(row.message)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(String(row.created_at)).toLocaleString("en-IN")} ·{" "}
              {row.read_at ? "Read" : "Mark as read"}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
function SettingsPanel({ settings }: { settings: Row[] }) {
  const lookup = Object.fromEntries(settings.map((row) => [row.key, row.value]));
  const [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      await updateSystemSettings({
        data: { gstRate: Number(form.get("gst")), deliveryCharges: Number(form.get("delivery")) },
      });
      toast.success("Settings updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update settings.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <section>
      <Title title="Quotation Settings" />
      <form onSubmit={submit} className="max-w-lg space-y-4">
        <label className="block text-sm">
          GST percentage
          <input
            name="gst"
            type="number"
            min="0"
            max="100"
            step="0.01"
            defaultValue={String(lookup.gst_rate ?? 18)}
            className="mt-1 h-11 w-full rounded-md border px-3"
          />
        </label>
        <label className="block text-sm">
          Default delivery charges
          <input
            name="delivery"
            type="number"
            min="0"
            step="0.01"
            defaultValue={String(lookup.delivery_charges ?? 0)}
            className="mt-1 h-11 w-full rounded-md border px-3"
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-primary px-5 py-2.5 text-sm text-primary-foreground disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
      </form>
    </section>
  );
}
function Title({ title, count }: { title: string; count?: number }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <h1 className="font-display text-2xl text-leaf-deep">{title}</h1>
      {count !== undefined ? (
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs">{count}</span>
      ) : null}
    </div>
  );
}
