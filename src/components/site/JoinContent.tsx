import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Boxes, CheckCircle2, Code, Lightbulb, Rocket, Users, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ENGINEERING_FIELDS } from "@/lib/site";
import { submitMembershipApplication } from "@/lib/content.functions";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./SiteLayout";
import { JoinUsFlag } from "@/components/site/JoinUsFlag";

// EDIT HERE: the wording of the membership benefits.
const benefits = [
  {
    icon: Wrench,
    title: "Build real projects",
    text: "Work in a team on projects that go from first idea to a working result.",
  },
  {
    icon: Lightbulb,
    title: "Learn by doing",
    text: "Experiment, make mistakes, and pick up practical skills that classes rarely cover.",
  },
  {
    icon: Users,
    title: "Join a community",
    text: "Meet students who share your interest in engineering and collaborate with them.",
  },
  {
    icon: Rocket,
    title: "Show your work",
    text: "Finished projects are featured in our project gallery for others to see.",
  },
  {
    icon: Boxes,
    title: "Explore different fields",
    text: "Try software, robotics, mechanical engineering and more before you choose a direction.",
  },
  {
    icon: Code,
    title: "Grow your skills",
    text: "Build experience you can point to in future studies and applications.",
  },
];

export function WhyJoin() {
  return (
    <section className="container-page py-16 md:py-20">
      <SectionHeading
        label="Why join"
        title="What you get as a member."
        description="You don't need to be an expert. You need curiosity and the will to build."
      />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {benefits.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-lg border bg-card p-6">
            <div className="flex size-10 items-center justify-center rounded-md bg-signal/10 text-signal">
              <Icon className="size-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function EngineeringFields() {
  return (
    <section className="border-t bg-muted/30">
      <div className="container-page py-16 md:py-20">
        <SectionHeading
          label="Engineering fields"
          title="Pick what interests you."
          description="Choose one or more fields on the application. You can explore others once you are in."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ENGINEERING_FIELDS.map((field) => (
            <li key={field} className="rounded-lg border bg-card px-5 py-4 text-base font-semibold tracking-tight">
              {field}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type Field = (typeof ENGINEERING_FIELDS)[number];

export function ApplicationForm() {
  const submit = useServerFn(submitMembershipApplication);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [ageOrYear, setAgeOrYear] = useState("");
  const [interests, setInterests] = useState<Field[]>([]);
  const [skills, setSkills] = useState("");
  const [motivation, setMotivation] = useState("");
  const [previousProjects, setPreviousProjects] = useState("");
  const [website, setWebsite] = useState(""); // spam trap: real visitors never fill this in
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  function toggle(field: Field) {
    setInterests((prev) => (prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    if (interests.length === 0) {
      setError("Choose at least one engineering interest.");
      return;
    }
    setError(null);
    setStatus("sending");
    try {
      await submit({
        data: {
          full_name: fullName.trim(),
          email: email.trim(),
          age_or_year: ageOrYear.trim(),
          interests,
          skills: skills.trim() || undefined,
          motivation: motivation.trim(),
          previous_projects: previousProjects.trim() || undefined,
          website,
        },
      });
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your application could not be sent. Please try again.");
      setStatus("idle");
    }
  }

  function reset() {
    setFullName("");
    setEmail("");
    setAgeOrYear("");
    setInterests([]);
    setSkills("");
    setMotivation("");
    setPreviousProjects("");
    setWebsite("");
    setError(null);
    setStatus("idle");
  }

  return (
    <section id="apply" className="container-page py-16 md:py-20">
      <JoinUsFlag>
      <SectionHeading
        label="Apply"
        title="Apply to join EngineeringX."
        description="Tell us a bit about yourself. We read every application."
      />
      </JoinUsFlag>

      <div className="mt-10 max-w-3xl rounded-lg border bg-card p-6 md:p-8">
        {status === "sent" ? (
          <div className="flex flex-col items-start gap-4 py-6" role="status">
            <CheckCircle2 className="size-10 text-signal" />
            <h3 className="text-2xl font-semibold tracking-tight">Application received.</h3>
            <p className="text-muted-foreground">
              Thank you for applying to EngineeringX. We will review it and get back to you by email.
            </p>
            <Button variant="outline" onClick={reset}>
              Submit another application
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="relative space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="app_full_name">Full name</Label>
                <Input
                  id="app_full_name"
                  required
                  maxLength={120}
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="app_email">Email</Label>
                <Input
                  id="app_email"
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
              <Label htmlFor="app_age">Age or school year</Label>
              <Input
                id="app_age"
                required
                maxLength={60}
                value={ageOrYear}
                onChange={(e) => setAgeOrYear(e.target.value)}
              />
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">Engineering interests (choose one or more)</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {ENGINEERING_FIELDS.map((field) => (
                  <button
                    key={field}
                    type="button"
                    aria-pressed={interests.includes(field)}
                    onClick={() => toggle(field)}
                    className={cn(
                      "rounded-md border px-4 py-3 text-left text-sm transition-colors",
                      interests.includes(field) ? "border-signal bg-signal/10 font-semibold" : "hover:border-signal/50",
                    )}
                  >
                    {field}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="space-y-2">
              <Label htmlFor="app_skills">
                Skills <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="app_skills"
                rows={3}
                maxLength={2000}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="app_motivation">Why do you want to join?</Label>
              <Textarea
                id="app_motivation"
                required
                rows={5}
                minLength={10}
                maxLength={4000}
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="app_projects">
                Previous projects <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="app_projects"
                rows={4}
                maxLength={4000}
                value={previousProjects}
                onChange={(e) => setPreviousProjects(e.target.value)}
              />
            </div>

            {/* Spam trap: hidden from people, bots tend to fill it in */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="app_website">Website</label>
              <input
                id="app_website"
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
              {status === "sending" ? "Sending..." : "Submit application"}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}