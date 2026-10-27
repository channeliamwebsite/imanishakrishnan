"use client";

import { useCallback, useEffect, useState } from "react";
import { collection, deleteDoc, doc, getDocs, limit, orderBy, query, Timestamp, updateDoc } from "firebase/firestore";
import { Mail, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { AdminButton, Notice, Spinner } from "@/components/admin/ui";
import { getClientFirebase } from "@/lib/firebase/client";
import { PRIVATE_COLLECTIONS } from "@/lib/firebase/collections";
import { categoryLabel } from "@/lib/enquiries";

type Row = {
  id: string;
  name: string;
  email: string;
  organisation?: string;
  phone?: string;
  /** Visitor's website or LinkedIn — shown as a link only when it is an http(s) address. */
  profileUrl?: string;
  category: string;
  message: string;
  status: "new" | "handled";
  /** false = the notification email was not sent (follow up from here); undefined = older record. */
  notified?: boolean;
  createdAt?: Date;
};

const safeUrl = (v: unknown) => (typeof v === "string" && /^https?:\/\//i.test(v) ? v : undefined);

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

/** Connect page enquiries (newest first). Admins only (firestore.rules); visitors can only submit. */
export default function EnquiriesAdminPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "new" | "handled">("new");
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const firebase = getClientFirebase();
    if (!firebase) return setError("Firebase is not configured.");
    try {
      const snap = await getDocs(query(collection(firebase.db, PRIVATE_COLLECTIONS.enquiries), orderBy("createdAt", "desc"), limit(300)));
      setRows(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ""),
            email: String(data.email ?? ""),
            organisation: data.organisation,
            phone: data.phone,
            profileUrl: safeUrl(data.profileUrl),
            notified: typeof data.notified === "boolean" ? data.notified : undefined,
            category: String(data.category ?? ""),
            message: String(data.message ?? ""),
            status: data.status === "handled" ? "handled" : "new",
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined,
          };
        }),
      );
      setError(null);
    } catch {
      setError("Could not load enquiries. If this persists, check that the latest firestore.rules are deployed.");
    }
  }, []);

  useEffect(() => {
    // Initial load from Firestore (an external system) — setState happens after the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function setStatus(row: Row, status: Row["status"]) {
    const firebase = getClientFirebase();
    if (!firebase) return;
    setBusy(row.id);
    try {
      await updateDoc(doc(firebase.db, PRIVATE_COLLECTIONS.enquiries, row.id), { status });
      setRows((list) => list?.map((r) => (r.id === row.id ? { ...r, status } : r)) ?? null);
    } catch {
      setError("Could not update the enquiry.");
    } finally {
      setBusy(null);
    }
  }

  async function remove(row: Row) {
    const firebase = getClientFirebase();
    if (!firebase || !window.confirm(`Delete the enquiry from ${row.name}? This cannot be undone.`)) return;
    setBusy(row.id);
    try {
      await deleteDoc(doc(firebase.db, PRIVATE_COLLECTIONS.enquiries, row.id));
      setRows((list) => list?.filter((r) => r.id !== row.id) ?? null);
    } catch {
      setError("Could not delete the enquiry.");
    } finally {
      setBusy(null);
    }
  }

  const shown = (rows ?? []).filter((r) => filter === "all" || r.status === filter);
  const count = (s: Row["status"]) => (rows ?? []).filter((r) => r.status === s).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Enquiries" description="Messages sent from the Connect page (/connect), newest first." />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        {(["new", "handled", "all"] as const).map((f) => (
          <AdminButton key={f} size="sm" variant={filter === f ? "primary" : "secondary"} onClick={() => setFilter(f)}>
            {f === "all" ? `All (${rows?.length ?? 0})` : `${f === "new" ? "New" : "Handled"} (${count(f)})`}
          </AdminButton>
        ))}
      </div>

      {!rows && !error && <Spinner />}
      {rows && shown.length === 0 && <p className="font-sans text-muted">No enquiries here yet.</p>}

      <ul className="space-y-4">
        {shown.map((r) => (
          <li key={r.id} className="rounded-lg border border-border bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-sans text-xs font-semibold uppercase tracking-wide text-burgundy">{categoryLabel(r.category)}</p>
                <p className="mt-1 font-sans text-lg font-semibold text-foreground">
                  {r.name}
                  {r.organisation && <span className="font-normal text-muted"> · {r.organisation}</span>}
                </p>
                <p className="font-sans text-sm text-muted">
                  <a href={`mailto:${r.email}`} className="underline">
                    {r.email}
                  </a>
                  {r.phone && <> · {r.phone}</>}
                  {r.profileUrl && (
                    <>
                      {" · "}
                      <a href={r.profileUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline">
                        Website / LinkedIn
                      </a>
                    </>
                  )}
                  {r.createdAt && <> · {dateFormat.format(r.createdAt)}</>}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {r.notified === false && (
                  <span className="rounded-full bg-red-50 px-2.5 py-0.5 font-sans text-xs font-semibold text-red-800" title="The notification email was not sent — reply from here.">
                    Email not sent
                  </span>
                )}
                <span
                  className={`rounded-full px-2.5 py-0.5 font-sans text-xs font-semibold ${r.status === "new" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"}`}
                >
                  {r.status === "new" ? "New" : "Handled"}
                </span>
              </div>
            </div>
            <p className="mt-4 whitespace-pre-wrap font-sans text-[0.9375rem] text-foreground/85">{r.message}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`mailto:${r.email}?subject=${encodeURIComponent(`Re: your enquiry — ${categoryLabel(r.category)}`)}`}
                className="inline-flex h-8 items-center gap-2 rounded-md border border-border bg-white px-3 font-sans text-sm font-semibold hover:border-foreground/40"
              >
                <Mail className="size-3.5" aria-hidden /> Reply by email
              </a>
              <AdminButton size="sm" loading={busy === r.id} onClick={() => setStatus(r, r.status === "new" ? "handled" : "new")}>
                Mark as {r.status === "new" ? "handled" : "new"}
              </AdminButton>
              <AdminButton size="sm" variant="danger" disabled={busy === r.id} onClick={() => remove(r)}>
                <Trash2 className="size-3.5" aria-hidden /> Delete
              </AdminButton>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
