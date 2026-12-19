import { Hero } from "@/components/site/Sections";

export function HeroWithArt() {
  return (
    <div className="bg-navy">
      <div className="relative">
        <Hero />

        {/* Left side: Owlette thinking (windows 1440px and wider) */}
        <img
          src="/characters/hero-thinking.svg"
          alt="Owlette thinking about equations"
          width={300}
          height={640}
          className="pointer-events-none absolute left-3 top-6 z-10 hidden h-[calc(100%-40px)] object-contain min-[1440px]:block"
          style={{ width: "min(300px, calc(50% - 560px))" }}
        />

        {/* Right side: rocket scene (large screens) */}
        <img
          src="/characters/hero-rocket.svg"
          alt="Bolt riding a rocket while Gia and Owlette watch"
          width={640}
          height={700}
          className="pointer-events-none absolute top-2 z-10 hidden h-[calc(100%-16px)] object-contain xl:block"
          style={{ left: "calc(50% + 140px)", width: "min(680px, calc(50% - 148px))" }}
        />
      </div>

      {/* Smaller screens: rocket scene goes under the text */}
      <img
        src="/characters/hero-rocket.svg"
        alt="Bolt riding a rocket while Gia and Owlette watch"
        width={640}
        height={700}
        className="mx-auto block h-auto w-full max-w-xl px-4 pb-8 object-contain xl:hidden"
      />
    </div>
  );
}