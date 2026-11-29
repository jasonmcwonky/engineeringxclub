import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { siteSettingsQuery } from "@/lib/queries";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { data } = useQuery(siteSettingsQuery());
  const theme = data?.background_theme ?? "white";

  return (
    <div className={`theme-${theme} flex min-h-screen flex-col bg-background text-foreground`}>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function SectionHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl space-y-3">
      <p className="eyebrow text-signal">{label}</p>
      <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>
      {description && <p className="text-base leading-relaxed text-muted-foreground md:text-lg">{description}</p>}
    </div>
  );
}