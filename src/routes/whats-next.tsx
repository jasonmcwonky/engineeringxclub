import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, SectionHeading } from "@/components/site/SiteLayout";
import { siteSettingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/whats-next")({
  head: () => ({
    meta: [
      { title: "What's Next — EngineeringX" },
      {
        name: "description",
        content: "The future goals and ambitions of EngineeringX, laid out as a roadmap.",
      },
      { property: "og:title", content: "What's Next for EngineeringX" },
      {
        property: "og:description",
        content: "Where EngineeringX is heading: a roadmap of our goals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteSettingsQuery()),
  component: WhatsNextPage,
});

// EDIT HERE: change the text, add or remove phases and goals.
const phases = [
  {
    label: "Phase 1",
    title: "Build the foundation",
    text: "Create the base that every project depends on.",
    goals: [
      "A dedicated workspace for the club",
      "Core tools and equipment for members",
      "A growing, active membership",
    ],
  },
  {
    label: "Phase 2",
    title: "Prototype and iterate",
    text: "Turn more ideas into working prototypes.",
    goals: [
      "Robotics and prototyping kits for project teams",
      "More hands-on projects across software, robotics, and mechanical engineering",
      "Regular build sessions and workshops",
    ],
  },
  {
    label: "Phase 3",
    title: "Collaborate and compete",
    text: "Take our work beyond the club.",
    goals: [
      "Partnerships with schools, makerspaces, and companies",
      "Taking part in engineering competitions",
      "Public demos of finished projects",
    ],
  },
  {
    label: "Phase 4",
    title: "Scale our impact",
    text: "Make EngineeringX something that lasts.",
    goals: [
      "Larger, sponsor-backed flagship projects",
      "Mentoring programs for new members",
      "Documented projects others can learn from",
    ],
  },
];

function WhatsNextPage() {
  return (
    <SiteLayout>
      <section className="bg-navy text-navy-foreground">
        <div className="container-page py-16 md:py-20">
          <p className="eyebrow text-signal-soft">What's Next</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">
            Where EngineeringX is heading.
          </h1>
        </div>
      </section>

      <section className="container-page py-16 md:py-20">
        <SectionHeading
          label="Roadmap"
          title="Our goals, one phase at a time."
          description="These are goals we are working toward. Plans may change as the club grows."
        />

        <ol className="relative mt-12 max-w-3xl space-y-10 border-l-2 border-signal/30 pl-8 md:pl-10">
          {phases.map((phase, i) => (
            <li key={phase.label} className="relative">
              <span className="absolute -left-[49px] top-1 flex size-8 items-center justify-center rounded-full bg-signal text-sm font-semibold text-white ring-4 ring-background md:-left-[57px]">
                {i + 1}
              </span>
              <div className="rounded-lg border bg-card p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="eyebrow text-signal">{phase.label}</p>
                  <span className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                    Planned
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">{phase.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{phase.text}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {phase.goals.map((goal) => (
                    <li key={goal} className="flex gap-2">
                      <ArrowRight className="mt-0.5 size-4 shrink-0 text-signal" />
                      <span>{goal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t bg-muted/30">
        <div className="container-page flex flex-col items-start gap-6 py-14 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight">Help us get there.</h2>
            <p className="mt-2 text-muted-foreground">
              Join the club or support what we are building.
            </p>
          </div>
          <div className="flex gap-3">
            <Button asChild>
              <Link to="/join">Join us</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/support">Support us</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}