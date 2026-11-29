import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { partnersQuery } from "@/lib/queries";
import type { Partner } from "@/lib/content.functions";
import { SectionHeading } from "./SiteLayout";

function PartnerCard({ partner }: { partner: Partner }) {
  const card = (
    <>
      <div className="flex h-28 items-center justify-center rounded-lg border bg-white p-5 transition-colors group-hover:border-signal/50">
        {partner.logo_src ? (
          <img
            src={partner.logo_src}
            alt={partner.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <span className="text-center text-base font-semibold tracking-tight">{partner.name}</span>
        )}
      </div>
      {partner.logo_src && (
        <p className="mt-2 text-center text-xs text-muted-foreground">{partner.name}</p>
      )}
    </>
  );

  if (partner.website_url) {
    return (
      <a
        href={partner.website_url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${partner.name} (opens in a new tab)`}
        className="group block"
      >
        {card}
      </a>
    );
  }
  return <div className="group block">{card}</div>;
}

function Group({ title, items }: { title: string; items: Partner[] }) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-4">
      <h3 className="eyebrow text-muted-foreground">{title}</h3>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <PartnerCard key={p.id} partner={p} />
        ))}
      </div>
    </div>
  );
}

export function PartnersSection() {
  const { data: partners } = useSuspenseQuery(partnersQuery());
  if (partners.length === 0) return null;

  const sponsors = partners.filter((p) => p.kind === "sponsor");
  const others = partners.filter((p) => p.kind !== "sponsor");

  return (
    <section className="border-b">
      <div className="container-page py-16 md:py-20">
        <SectionHeading
          label="Partners & Sponsors"
          title="The organizations behind our work."
          description="We are grateful to everyone who supports EngineeringX and works with us."
        />
        <div className="mt-10 space-y-10">
          <Group title="Sponsors" items={sponsors} />
          <Group title="Partners" items={others} />
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link to="/contact">Become a partner or sponsor</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/support">How support is used</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}