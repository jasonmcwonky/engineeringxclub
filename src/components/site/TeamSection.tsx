const TEAM = [
  {
    name: "Owlette",
    image: "owlette",
    role: "The strategist",
    text: "The smart owl behind the plan. She loves knowledge, creativity and scientific discovery.",
  },
  {
    name: "Gia",
    image: "gia",
    role: "The engineer",
    text: "Our cheerful Gear Girl. She turns creative ideas into inventions and solves problems.",
  },
  {
    name: "Bolt",
    image: "bolt",
    role: "The robot buddy",
    text: "A friendly little robot with a glowing energy core, always ready to help the team.",
  },
];

export function TeamSection() {
  return (
    <section className="border-b">
      <div className="container-page py-20 md:py-28">
        <div className="space-y-3">
          <p className="eyebrow text-signal">Meet the team</p>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            The EngineeringX characters.
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TEAM.map((member) => (
            <article
              key={member.name}
              className="mx-auto flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0a1628] transition duration-300 hover:-translate-y-2 hover:border-emerald-400/60 hover:shadow-xl"
            >
              <div className="bg-[radial-gradient(circle_at_50%_55%,rgba(52,211,153,0.3),transparent_68%)] px-4 pt-6">
                <img
                  src={`/characters/${member.image}.svg`}
                  alt={`${member.name}, EngineeringX mascot`}
                  width={400}
                  height={480}
                  className="mx-auto h-auto w-full max-w-[280px]"
                />
              </div>
              <div className="flex-1 border-t border-white/10 p-6">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400">
                  {member.role}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-white">{member.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{member.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}