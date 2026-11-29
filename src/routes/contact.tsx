import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SiteLayout, SectionHeading } from "@/components/site/SiteLayout";
import { siteSettingsQuery } from "@/lib/queries";
import { submitContactInquiry } from "@/lib/content.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — EngineeringX" },
      {
        name: "description",
        content:
          "Get in touch with EngineeringX about general questions, partnerships, sponsorships, or collaborations.",
      },
      { property: "og:title", content: "Contact EngineeringX" },
      {
        property: "og:description",
        content: "Questions, partnerships, sponsorships, and collaborations: send us a message.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteSettingsQuery()),
  component: ContactPage,
});

const categories = [
  { value: "general", label: "General question", hint: "Anything about the club." },
  { value: "partnership", label: "Partnership", hint: "Schools, makerspaces, organizations." },
  { value: "sponsorship", label: "Sponsorship", hint: "Support the club or a project." },
  { value: "collaboration", label: "Collaboration", hint: "Build or run something together." },
] as const;

type Category = (typeof categories)[number]["value"];

function ContactPage() {
  const submit = useServerFn(submitContactInquiry);
  const [category, setCategory] = useState<Category>("general");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // spam trap: real visitors never fill this in
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setError(null);
    setStatus("sending");
    try {
      await submit({
        data: {
          full_name: fullName.trim(),
          email: email.trim(),
          organization: organization.trim() || undefined,
          category,
          message: message.trim(),
          website,
        },
      });
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your message could not be sent. Please try again.");
      setStatus("idle");
    }
  }

  function reset() {
    setCategory("general");
    setFullName("");
    setEmail("");
    setOrganization("");
    setMessage("");
    setWebsite("");
    setError(null);
    setStatus("idle");
  }

  return (
    <SiteLayout>
      <section className="bg-navy text-navy-foreground">
        <div className="container-page py-16 md:py-20">
          <p className="eyebrow text-signal-soft">Contact</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">
            Let's talk.
          </h1>
        </div>
      </section>

      <section className="container-page grid gap-12 py-16 md:py-20 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-8">
          <SectionHeading
            label="Get in touch"
            title="Tell us what you have in mind."
            description="Choose the type of message that fits best. Your message goes to the EngineeringX team, and we will reply by email."
          />
          <ul className="space-y-4">
            {categories.map((c) => (
              <li key={c.value} className="text-sm">
                <span className="font-semibold">{c.label}</span>
                <span className="text-muted-foreground"> — {c.hint}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border bg-card p-6 md:p-8">
          {status === "sent" ? (
            <div className="flex flex-col items-start gap-4 py-6" role="status">
              <CheckCircle2 className="size-10 text-signal" />
              <h2 className="text-2xl font-semibold tracking-tight">Message sent.</h2>
              <p className="text-muted-foreground">
                Thank you for reaching out. We will get back to you by email.
              </p>
              <Button variant="outline" onClick={reset}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="relative space-y-6">
              <fieldset className="space-y-3">
                <legend className="text-sm font-medium">What is this about?</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {categories.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      aria-pressed={category === c.value}
                      onClick={() => setCategory(c.value)}
                      className={cn(
                        "rounded-md border px-4 py-3 text-left text-sm transition-colors",
                        category === c.value
                          ? "border-signal bg-signal/10 font-semibold"
                          : "hover:border-signal/50",
                      )}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full name</Label>
                  <Input
                    id="full_name"
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    maxLength={255}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="organization">
                  Organization <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="organization"
                  maxLength={160}
                  autoComplete="organization"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  required
                  rows={6}
                  minLength={10}
                  maxLength={5000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              {/* Spam trap: hidden from people, bots tend to fill it in */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending..." : "Send message"}
              </Button>
            </form>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}