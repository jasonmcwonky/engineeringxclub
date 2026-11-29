import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProjectDetail } from "@/components/site/ProjectDetail";
import { projectInputSchema, type ProjectInput } from "@/lib/project-schema";
import { cn } from "@/lib/utils";

const BUCKET = "project-images";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGES = 10;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

export type ProjectFormInitial = {
  title: string;
  short_description: string;
  full_description: string;
  images: { path: string; src: string }[];
  image_src: string;
  youtube_url: string | null;
  github_url: string | null;
  category?: string | null;
  status?: string;
  team?: string | null;
  technologies?: string[];
  demo_url?: string | null;
  created_at?: string;
};

type Errors = Partial<Record<keyof ProjectInput | "image_path", string | undefined>>;

/** One image in the gallery: already saved, or chosen but not uploaded yet. */
type GalleryItem =
  | { kind: "existing"; key: string; path: string; src: string }
  | { kind: "new"; key: string; file: File; src: string };

export function ProjectForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: ProjectFormInitial;
  submitLabel: string;
  onSubmit: (values: ProjectInput) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [shortDescription, setShortDescription] = useState(initial?.short_description ?? "");
  const [fullDescription, setFullDescription] = useState(initial?.full_description ?? "");
  const [youtubeUrl, setYoutubeUrl] = useState(initial?.youtube_url ?? "");
  const [githubUrl, setGithubUrl] = useState(initial?.github_url ?? "");
  const [gallery, setGallery] = useState<GalleryItem[]>(() =>
    (initial?.images ?? []).map((i) => ({ kind: "existing" as const, key: i.path, path: i.path, src: i.src })),
  );
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [tab, setTab] = useState("edit");
  const fileInput = useRef<HTMLInputElement>(null);
  const blobUrls = useRef<Set<string>>(new Set());

  // Free the temporary preview links when the form closes.
  useEffect(() => {
    const urls = blobUrls.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const existingPaths = (initial?.images ?? []).map((i) => i.path);
  const coverSrc = gallery[0]?.src ?? "";
  const previewDate = useMemo(() => initial?.created_at ?? new Date().toISOString(), [initial?.created_at]);

  function addFiles(list: FileList | File[] | null) {
    if (!list) return;
    const room = MAX_IMAGES - gallery.length;
    const accepted: GalleryItem[] = [];
    let problem: string | undefined;
    for (const f of Array.from(list)) {
      if (!ACCEPTED_TYPES.includes(f.type)) {
        problem = "Use JPG, PNG, WebP, GIF or AVIF images";
        continue;
      }
      if (f.size > MAX_IMAGE_BYTES) {
        problem = "Each image must be 10 MB or smaller";
        continue;
      }
      if (accepted.length >= room) {
        problem = `You can add up to ${MAX_IMAGES} images`;
        break;
      }
      const src = URL.createObjectURL(f);
      blobUrls.current.add(src);
      accepted.push({ kind: "new", key: crypto.randomUUID(), file: f, src });
    }
    setErrors((e) => ({ ...e, image_path: problem }));
    if (accepted.length > 0) setGallery((g) => [...g, ...accepted]);
  }

  function removeAt(index: number) {
    const item = gallery[index];
    if (item?.kind === "new") {
      URL.revokeObjectURL(item.src);
      blobUrls.current.delete(item.src);
    }
    setGallery((g) => g.filter((_, i) => i !== index));
    setErrors((e) => ({ ...e, image_path: undefined }));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;
    setGallery((g) => {
      const next = [...g];
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }

  function makeCover(index: number) {
    if (index === 0) return;
    setGallery((g) => {
      const next = [...g];
      const [picked] = next.splice(index, 1);
      return picked ? [picked, ...next] : g;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const draft = {
      title,
      short_description: shortDescription,
      full_description: fullDescription,
      category: initial?.category ?? null,
      status: (initial?.status ?? "completed") as ProjectInput["status"],
      team: initial?.team ?? null,
      technologies: initial?.technologies ?? [],
      // New files get a placeholder name here; real paths are filled in after upload.
      images: gallery.map((item, i) => (item.kind === "existing" ? item.path : `pending-upload-${i}`)),
      youtube_url: youtubeUrl,
      demo_url: initial?.demo_url ?? null,
      github_url: githubUrl,
    };
    const parsed = projectInputSchema.safeParse(draft);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const raw = issue.path[0] as keyof ProjectInput;
        const key = raw === "images" ? "image_path" : raw;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setTab("edit");
      return;
    }
    setErrors({});
    setSubmitting(true);

    const uploaded: string[] = [];
    try {
      const finalPaths: string[] = [];
      for (const item of gallery) {
        if (item.kind === "existing") {
          finalPaths.push(item.path);
          continue;
        }
        const ext = (item.file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        const path = `${crypto.randomUUID()}.${ext || "jpg"}`;
        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(path, item.file, { contentType: item.file.type, upsert: false });
        if (uploadError) throw new Error("Image upload failed. Please try another image.");
        uploaded.push(path);
        finalPaths.push(path);
      }

      await onSubmit({ ...parsed.data, images: finalPaths });

      // Saved: delete the images that were removed from the gallery.
      const removed = existingPaths.filter((p) => !finalPaths.includes(p));
      if (removed.length > 0) {
        try {
          await supabase.storage.from(BUCKET).remove(removed);
        } catch {
          /* leftover files are harmless */
        }
      }
    } catch (err) {
      if (uploaded.length > 0) await supabase.storage.from(BUCKET).remove(uploaded);
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Tabs value={tab} onValueChange={setTab}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="edit">Edit</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          <Button type="submit" variant="signal" disabled={submitting}>
            {submitting && <Loader2 className="animate-spin" />}
            {submitLabel}
          </Button>
        </div>

        {formError && (
          <p role="alert" className="mt-4 rounded-sm border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {formError}
          </p>
        )}

        <TabsContent value="edit" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-6 rounded-md border bg-card p-6">
              <Field label="Project title" htmlFor="title" required error={errors.title}>
                <Input id="title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
              </Field>
              <Field
                label="Short description"
                htmlFor="short"
                required
                error={errors.short_description}
                hint={`${shortDescription.length}/240 · shown on project cards`}
              >
                <Textarea
                  id="short"
                  rows={2}
                  maxLength={240}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                />
              </Field>
              <Field
                label="Full project description"
                htmlFor="full"
                required
                error={errors.full_description}
                hint="Separate paragraphs with a blank line."
              >
                <Textarea
                  id="full"
                  rows={12}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                />
              </Field>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field
  label="Video link"
  htmlFor="youtube"
  error={errors.youtube_url}
  hint="Optional · one video: YouTube, TikTok, Instagram, Facebook, Vimeo, or a direct .mp4 link"
>
                  <Input
                    id="youtube"
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=…"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                  />
                </Field>
                <Field label="GitHub repository URL" htmlFor="github" error={errors.github_url} hint="Optional">
                  <Input
                    id="github"
                    type="url"
                    placeholder="https://github.com/…"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                  />
                </Field>
              </div>
            </div>

            <div className="h-fit space-y-3 rounded-md border bg-card p-6">
              <Label>
                Images <span className="text-destructive">*</span>
              </Label>
              <p className="text-xs text-muted-foreground">
                The first image is the cover. Use the star to pick another cover and the arrows to reorder.
              </p>

              {gallery.length > 0 && (
                <ul className="space-y-2">
                  {gallery.map((item, i) => (
                    <li key={item.key} className="flex items-center gap-3 rounded-sm border p-2">
                      <div className="aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-sm bg-muted">
                        <img src={item.src} alt={`Image ${i + 1}`} className="size-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={cn("text-xs font-medium", i === 0 && "text-signal")}>
                          {i === 0 ? "Cover" : `Image ${i + 1}`}
                        </p>
                        {item.kind === "new" && <p className="text-xs text-muted-foreground">Not saved yet</p>}
                      </div>
                      <div className="flex shrink-0">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          aria-label={`Make image ${i + 1} the cover`}
                          disabled={i === 0}
                          onClick={() => makeCover(i)}
                        >
                          <Star />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          aria-label={`Move image ${i + 1} up`}
                          disabled={i === 0}
                          onClick={() => move(i, -1)}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          aria-label={`Move image ${i + 1} down`}
                          disabled={i === gallery.length - 1}
                          onClick={() => move(i, 1)}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          aria-label={`Delete image ${i + 1}`}
                          onClick={() => removeAt(i)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                disabled={gallery.length >= MAX_IMAGES}
                onClick={() => fileInput.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(e.dataTransfer.files);
                }}
                className={cn(
                  "flex w-full flex-col items-center justify-center gap-2 rounded-sm border border-dashed bg-muted px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-foreground/30 disabled:cursor-not-allowed disabled:opacity-50",
                  errors.image_path && "border-destructive",
                )}
              >
                <ImagePlus className="size-6" />
                {gallery.length === 0 ? "Click or drop images" : "Add more images"}
              </button>
              <input
                ref={fileInput}
                type="file"
                multiple
                accept={ACCEPTED_TYPES.join(",")}
                className="sr-only"
                aria-label="Upload project images"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              {errors.image_path ? (
                <p className="text-xs text-destructive">{errors.image_path}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {gallery.length}/{MAX_IMAGES} images · JPG, PNG, WebP, GIF or AVIF · up to 10 MB each
                </p>
              )}
              <p className="eyebrow pt-2 text-muted-foreground">Publication date is set automatically.</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="mt-6">
          <div className="rounded-md border bg-background p-6 md:p-10">
            <ProjectDetail
              project={{
                title: title || "Untitled project",
                short_description: shortDescription || "Short description",
                full_description: fullDescription || "Full project description",
                image_src: coverSrc,
                images: gallery.map((g) => ({ src: g.src })),
                youtube_url: youtubeUrl.trim() || null,
                github_url: githubUrl.trim() || null,
                created_at: previewDate,
              }}
            />
          </div>
        </TabsContent>
      </Tabs>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string | undefined;
  hint?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}