import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, Boxes, Code, Rocket, Warehouse, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, SectionHeading } from "@/components/site/SiteLayout";
import { siteSettingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support Us — EngineeringX" },
      {
        name: "description",
        content:
          "Why support matters for a student-led engineering club, and how funding is used for equipment, robotics, prototyping, workspace, software, and projects.",
      },
      { property: "og:title", content: "Support EngineeringX" },
      {
        property: "og:description",
        content: "Help student engineers build real projects. See where support goes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteSettingsQuery()),
  component: SupportPage,
});

const fundingAreas = [
  {
    icon: Wrench,
    title: "Equipment",
    text: "Hand tools, test gear, and the everyday equipment members need to build and repair real hardware.",
  },
  {
    icon: Bot,
    title: "Robotics",
    text: "Motors, sensors, controllers, and kits so teams can design, build, and test robots.",
  },
  {
    icon: Boxes,
    title: "Prototyping",
    text: "Materials and tools for turning an idea into a working prototype, and improving it over several iterations.",
  },
  {
    icon: Warehouse,
    title: "Workspace",
    text: "A place to meet, build, and store projects, with the furniture and safety basics it needs.",
  },
  {
    icon: Code,
    title: "Software",
    text: "Development tools, licenses, and hosting that keep our software projects and this website running.",
  },
  {
    icon: Rocket,
    title: "Project development",
    text: "Supporting ambitious member projects from first sketch to a finished demo that others can see.",
  },
];

const ways = [
  {
    title: "Sponsor a project or the club",
    text: "Companies and individuals can contact us about sponsorship and how it could be recognized.",
    to: "/contact" as const,
    cta: "Talk to us about sponsorship",
  },
  {
    title: "Partner with us",
    text: "Schools, makerspaces, and organizations can collaborate with us on projects and events.",
    to: "/contact" as const,
    cta: "Propose a partnership",
  },
  {
    title: "Become a member",
    text: "The most direct way to help is to join and build with us.",
    to: "/join" as const,
    cta: "Join EngineeringX",
  },
];

function SupportPage() {
  return (
    <SiteLayout>
      <section className="bg-navy text-navy-foreground">
        <div className="container-page py-16 md:py-20">
          <p className="eyebrow text-signal-soft">Support Us</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">
            Help student engineers build real things.
          </h1>
        </div>
      </section>

      <section className="container-page py-16 md:py-20">
        <SectionHeading
          label="Why it matters"
          title="Building takes more than ideas."
          description="EngineeringX is an independent, student-led organization. Our members have the curiosity and the drive. What limits us is access to tools, materials, space, and software. Support removes that barrier, so more students can learn by building and more projects reach the finish line."
        />
      </section>

      <section className="border-t bg-muted/30">
        <div className="container-page py-16 md:py-20">
          <SectionHeading
            label="Where support goes"
            title="Six areas funding is directed to."
            description="We want supporters to know what their contribution makes possible."
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {fundingAreas.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-lg border bg-card p-6">
                <div className="flex size-10 items-center justify-center rounded-md bg-signal/10 text-signal">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-20">
        <SectionHeading
          label="How to help"
          title="There is more than one way to support us."
          description="We don't take payments on this website. Reach out and we'll tell you how to support the club."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {ways.map((w) => (
            <div key={w.title} className="flex flex-col rounded-lg border bg-card p-6">
              <h3 className="text-lg font-semibold tracking-tight">{w.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{w.text}</p>
              <Button asChild className="mt-6 w-fit">
                <Link to={w.to}>{w.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}