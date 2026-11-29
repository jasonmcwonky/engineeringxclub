import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { deleteSubmission, listInquiries, setSubmissionHandled } from "@/lib/content.functions";
import { formatDate } from "@/lib/queries";
import { contactCategoryLabel } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/inbox")({
  component: InboxPage,
});

type Table = "contact_inquiries" | "membership_applications";
type Tab = "contacts" | "applications";

function InboxPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("contacts");
  const [showHandled, setShowHandled] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-inbox"],
    queryFn: () => listInquiries(),
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-inbox"] });

  const setHandled = useMutation({
    mutationFn: (v: { table: Table; id: string; handled: boolean }) => setSubmissionHandled({ data: v }),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (v: { table: Table; id: string }) => deleteSubmission({ data: v }),
    onSuccess: refresh,
  });

  const contacts = data?.contacts ?? [];
  const applications = data?.applications ?? [];
  const openContacts = contacts.filter((c) => !c.handled).length;
  const openApplications = applications.filter((a) => !a.handled).length;

  function confirmDelete(table: Table, id: string) {
    if (window.confirm("Delete this entry permanently?")) remove.mutate({ table, id });
  }

  const tabButton = (value: Tab, label: string, open: number) => (
    <button
      type="button"
      onClick={() => setTab(value)}
      className={cn(
        "rounded-md border px-4 py-2 text-sm transition-colors",
        tab === value ? "border-signal bg-signal/10 font-semibold" : "hover:border-signal/50",
      )}
    >
      {label} {open > 0 && <span className="ml-1 text-signal">({open} new)</span>}
    </button>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Inbox</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Messages from the contact form and membership applications.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {tabButton("contacts", "Contact messages", openContacts)}
        {tabButton("applications", "Applications", openApplications)}
        <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={showHandled} onChange={(e) => setShowHandled(e.target.checked)} />
          Show handled
        </label>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Could not load the inbox."}
        </p>
      )}

      {tab === "contacts" && (
        <ul className="space-y-4">
          {contacts
            .filter((c) => showHandled || !c.handled)
            .map((c) => (
              <li key={c.id} className="rounded-lg border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{c.full_name}</p>
                    <a href={`mailto:${c.email}`} className="text-sm text-signal hover:underline">
                      {c.email}
                    </a>
                    {c.organization && <p className="text-sm text-muted-foreground">{c.organization}</p>}
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <p>{formatDate(c.created_at)}</p>
                    <p className="mt-1 rounded-full border px-2 py-0.5">{contactCategoryLabel(c.category)}</p>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">{c.message}</p>
                <div className="mt-4 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={setHandled.isPending}
                    onClick={() => setHandled.mutate({ table: "contact_inquiries", id: c.id, handled: !c.handled })}
                  >
                    {c.handled ? "Mark as new" : "Mark as handled"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={remove.isPending}
                    onClick={() => confirmDelete("contact_inquiries", c.id)}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          {!isLoading && contacts.filter((c) => showHandled || !c.handled).length === 0 && (
            <li className="text-sm text-muted-foreground">No messages to show.</li>
          )}
        </ul>
      )}

      {tab === "applications" && (
        <ul className="space-y-4">
          {applications
            .filter((a) => showHandled || !a.handled)
            .map((a) => (
              <li key={a.id} className="rounded-lg border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{a.full_name}</p>
                    <a href={`mailto:${a.email}`} className="text-sm text-signal hover:underline">
                      {a.email}
                    </a>
                    <p className="text-sm text-muted-foreground">Age or year: {a.age_or_year}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{formatDate(a.created_at)}</p>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {a.interests.map((i) => (
                    <span key={i} className="rounded-full border px-2.5 py-0.5 text-xs">
                      {i}
                    </span>
                  ))}
                </div>

                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="font-semibold">Why they want to join</dt>
                    <dd className="mt-1 whitespace-pre-wrap leading-relaxed">{a.motivation}</dd>
                  </div>
                  {a.skills && (
                    <div>
                      <dt className="font-semibold">Skills</dt>
                      <dd className="mt-1 whitespace-pre-wrap leading-relaxed">{a.skills}</dd>
                    </div>
                  )}
                  {a.previous_projects && (
                    <div>
                      <dt className="font-semibold">Previous projects</dt>
                      <dd className="mt-1 whitespace-pre-wrap leading-relaxed">{a.previous_projects}</dd>
                    </div>
                  )}
                </dl>

                <div className="mt-4 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={setHandled.isPending}
                    onClick={() =>
                      setHandled.mutate({ table: "membership_applications", id: a.id, handled: !a.handled })
                    }
                  >
                    {a.handled ? "Mark as new" : "Mark as handled"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={remove.isPending}
                    onClick={() => confirmDelete("membership_applications", a.id)}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          {!isLoading && applications.filter((a) => showHandled || !a.handled).length === 0 && (
            <li className="text-sm text-muted-foreground">No applications to show.</li>
          )}
        </ul>
      )}
    </div>
  );
}
