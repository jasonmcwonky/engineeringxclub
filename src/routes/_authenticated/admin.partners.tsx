import { useRef, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Pencil, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import {
  createPartner,
  deletePartner,
  reorderPartners,
  updatePartner,
  type Partner,
} from "@/lib/content.functions";
import { partnersQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/partners")({
  component: PartnersAdmin,
});

const BUCKET = "project-images";
const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const LOGO_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

type Kind = "partner" | "sponsor";
type FormState = {
  id: string | null;
  name: string;
  kind: Kind;
  description: string;
  website_url: string;
  logo_path: string | null;
  logo_src: string;
};

const emptyForm: FormState = {
  id: null,
  name: "",
  kind: "partner",
  description: "",
  website_url: "",
  logo_path: null,
  logo_src: "",
};

function PartnersAdmin() {
  const qc = useQueryClient();
  const { data: partners = [], isLoading, error } = useQuery(partnersQuery());
  const [form, setForm] = useState<FormState>(emptyForm);
  const [uploading, setUploading] = useState(false);
  const uploadedRef = useRef<string | null>(null); // a logo uploaded but not saved yet
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: ["partners"] });

  async function discardUpload() {
    const path = uploadedRef.current;
    uploadedRef.current = null;
    if (path) await supabase.storage.from(BUCKET).remove([path]);
  }

  function clearFileInput() {
    if (fileRef.current) fileRef.current.value = "";
  }

  const save = useMutation({
    mutationFn: async (f: FormState) => {
      const payload = {
        name: f.name.trim(),
        kind: f.kind,
        description: f.description.trim(),
        website_url: f.website_url.trim(),
        logo_path: f.logo_path,
      };
      if (f.id) await updatePartner({ data: { id: f.id, ...payload } });
      else await createPartner({ data: payload });
    },
    onSuccess: async () => {
      uploadedRef.current = null;
      setForm(emptyForm);
      clearFileInput();
      await refresh();
      toast.success("Saved");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save."),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deletePartner({ data: { id } }),
    onSuccess: async () => {
      await refresh();
      toast.success("Removed");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not remove."),
  });

  const reorder = useMutation({
    mutationFn: (ids: string[]) => reorderPartners({ data: { ids } }),
    onSuccess: refresh,
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not reorder."),
  });

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= partners.length) return;
    const ids = partners.map((p) => p.id);
    [ids[index], ids[target]] = [ids[target]!, ids[index]!];
    reorder.mutate(ids);
  }

  async function onPickLogo(file: File | undefined) {
    if (!file) return;
    const ext = LOGO_TYPES[file.type];
    if (!ext) {
      toast.error("Use a PNG, JPG, WebP, or SVG image.");
      clearFileInput();
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      toast.error("The logo must be smaller than 2 MB.");
      clearFileInput();
      return;
    }
    setUploading(true);
    try {
      const path = `partners/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
      await discardUpload(); // drop an earlier unsaved upload
      uploadedRef.current = path;
      setForm((f) => ({ ...f, logo_path: path, logo_src: URL.createObjectURL(file) }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function removeLogo() {
    await discardUpload();
    setForm((f) => ({ ...f, logo_path: null, logo_src: "" }));
    clearFileInput();
  }

  async function startEdit(p: Partner) {
    await discardUpload();
    clearFileInput();
    setForm({
      id: p.id,
      name: p.name,
      kind: p.kind === "sponsor" ? "sponsor" : "partner",
      description: p.description ?? "",
      website_url: p.website_url ?? "",
      logo_path: p.logo_path,
      logo_src: p.logo_src,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function cancelEdit() {
    await discardUpload();
    clearFileInput();
    setForm(emptyForm);
  }

  function confirmDelete(p: Partner) {
    if (window.confirm(`Remove ${p.name}? This also deletes its logo.`)) remove.mutate(p.id);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (uploading || save.isPending) return;
    save.mutate(form);
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-signal">Partners & Sponsors</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Manage partners and sponsors</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          These appear in the Partners & Sponsors section on the home page, in the order shown below.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 rounded-md border bg-card p-6">
        <h2 className="text-lg font-semibold tracking-tight">
          {form.id ? "Edit organization" : "Add an organization"}
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="p_name">Name</Label>
            <Input
              id="p_name"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p_url">
              Website <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="p_url"
              type="url"
              placeholder="https://example.com"
              maxLength={500}
              value={form.website_url}
              onChange={(e) => setForm((f) => ({ ...f, website_url: e.target.value }))}
            />
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Type</legend>
          <div className="flex gap-3">
            {(["partner", "sponsor"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={form.kind === k}
                onClick={() => setForm((f) => ({ ...f, kind: k }))}
                className={cn(
                  "rounded-md border px-4 py-2 text-sm capitalize transition-colors",
                  form.kind === k ? "border-signal bg-signal/10 font-semibold" : "hover:border-signal/50",
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="p_desc">
            Short description <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="p_desc"
            rows={3}
            maxLength={400}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="p_logo">
            Logo <span className="font-normal text-muted-foreground">(PNG, JPG, WebP or SVG, up to 2 MB)</span>
          </Label>
          <div className="flex flex-wrap items-center gap-4">
            {form.logo_src && (
              <div className="flex h-20 w-32 items-center justify-center rounded-md border bg-white p-2">
                <img src={form.logo_src} alt="Logo preview" className="max-h-full max-w-full object-contain" />
              </div>
            )}
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" disabled={uploading} asChild>
                <label htmlFor="p_logo" className="cursor-pointer">
                  {uploading ? <Loader2 className="animate-spin" /> : <Upload />}
                  {form.logo_src ? "Replace logo" : "Upload logo"}
                </label>
              </Button>
              {form.logo_path && (
                <Button type="button" variant="ghost" size="sm" onClick={removeLogo}>
                  Remove logo
                </Button>
              )}
            </div>
            <input
              ref={fileRef}
              id="p_logo"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="sr-only"
              onChange={(e) => onPickLogo(e.target.files?.[0])}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={uploading || save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />}
            {form.id ? "Save changes" : "Add organization"}
          </Button>
          {form.id && (
            <Button type="button" variant="outline" onClick={cancelEdit}>
              Cancel
            </Button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Current list</h2>
        {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error instanceof Error ? error.message : "Could not load partners."}
          </p>
        )}
        {!isLoading && partners.length === 0 && (
          <p className="text-sm text-muted-foreground">No partners or sponsors yet.</p>
        )}
        <ul className="space-y-3">
          {partners.map((p, i) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 rounded-md border bg-card p-4">
              <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded border bg-white p-1">
                {p.logo_src ? (
                  <img src={p.logo_src} alt="" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-xs text-muted-foreground">No logo</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{p.name}</p>
                <p className="text-xs capitalize text-muted-foreground">{p.kind}</p>
                {p.website_url && (
                  <a
                    href={p.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-signal hover:underline"
                  >
                    {p.website_url}
                    <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Move ${p.name} up`}
                  disabled={i === 0 || reorder.isPending}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Move ${p.name} down`}
                  disabled={i === partners.length - 1 || reorder.isPending}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown />
                </Button>
                <Button size="icon" variant="ghost" aria-label={`Edit ${p.name}`} onClick={() => startEdit(p)}>
                  <Pencil />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Remove ${p.name}`}
                  disabled={remove.isPending}
                  onClick={() => confirmDelete(p)}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}