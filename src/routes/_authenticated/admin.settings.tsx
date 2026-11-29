import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateSiteSettings } from "@/lib/projects.functions";
import { siteSettingsSchema } from "@/lib/project-schema";
import { siteSettingsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { useAdminTheme } from "@/lib/admin-theme";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsPage,
});

type Theme = "white" | "grey" | "black";

const THEMES: { value: Theme; label: string; swatch: string }[] = [
  { value: "white", label: "White", swatch: "bg-white" },
  { value: "grey", label: "Grey", swatch: "bg-neutral-300" },
  { value: "black", label: "Black", swatch: "bg-neutral-950" },
];

function toTheme(value: string | undefined): Theme {
  return value === "grey" || value === "black" ? value : "white";
}

function SettingsPage() {
  const { data, isLoading } = useQuery(siteSettingsQuery());
  const save = useServerFn(updateSiteSettings);
  const queryClient = useQueryClient();
  const [discordUrl, setDiscordUrl] = useState("");
  const [theme, setTheme] = useState<Theme>("white");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [adminTheme, setAdminTheme] = useAdminTheme();

  useEffect(() => {
    if (data) {
      setDiscordUrl(data.discord_url);
      setTheme(toTheme(data.background_theme));
    }
  }, [data]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = siteSettingsSchema.safeParse({
      discord_url: discordUrl,
      active_members: data?.active_members ?? null,
      contact_email: data?.contact_email ?? null,
      background_theme: theme,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid link");
      return;
    }
    setSaving(true);
    try {
      await save({ data: parsed.data });
      await queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      toast.success("Settings saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <p className="eyebrow text-signal">Settings</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Website settings</h1>
      </div>
      <form onSubmit={onSubmit} noValidate className="space-y-6 rounded-md border bg-card p-6">
        <div className="space-y-2">
          <Label htmlFor="discord">Discord invitation URL</Label>
          <Input
            id="discord"
            type="url"
            placeholder="https://discord.gg/your-invite"
            value={discordUrl}
            disabled={isLoading}
            onChange={(e) => setDiscordUrl(e.target.value)}
          />
          {error ? (
            <p className="text-xs text-destructive">{error}</p>
          ) : (
            <p className="text-xs text-muted-foreground">Used by every “Join Our Discord” button on the website.</p>
          )}
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Public website background (for everyone)</legend>
          <div className="flex flex-wrap gap-3">
            {THEMES.map((t) => (
              <button
                key={t.value}
                type="button"
                aria-pressed={theme === t.value}
                disabled={isLoading}
                onClick={() => setTheme(t.value)}
                className={cn(
                  "flex items-center gap-3 rounded-md border px-4 py-2 text-sm transition-colors",
                  theme === t.value ? "border-signal bg-signal/10 font-semibold" : "hover:border-signal/50",
                )}
              >
                <span className={cn("size-5 rounded-full border", t.swatch)} />
                {t.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
  Applies to the public pages for all visitors. Click “Save settings” to apply it.
</p>
</fieldset>

        <Button type="submit" disabled={saving || isLoading}>
          {saving && <Loader2 className="animate-spin" />}
          Save settings
        </Button>
      </form>
            <section className="space-y-3 rounded-md border bg-card p-6">
        <h2 className="text-sm font-medium">Your admin theme</h2>
        <div className="flex flex-wrap gap-3">
          {THEMES.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={adminTheme === t.value}
              onClick={() => setAdminTheme(t.value)}
              className={cn(
                "flex items-center gap-3 rounded-md border px-4 py-2 text-sm transition-colors",
                adminTheme === t.value ? "border-signal bg-signal/10 font-semibold" : "hover:border-signal/50",
              )}
            >
              <span className={cn("size-5 rounded-full border", t.swatch)} />
              {t.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Only for you, in this browser. It changes this admin area only and is never saved to the database, so
          other admins and visitors are not affected.
        </p>
      </section>
    </div>
  );
}