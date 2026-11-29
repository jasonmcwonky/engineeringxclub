import type { ReactNode } from "react";

export function JoinUsFlag({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      {children}

      {/* Large screens: sits beside the heading. Smaller screens: sits under it. */}
      <img
        src="/characters/join-us.svg"
        alt="Owlette, Gia and Bolt holding a flag that says Join Us"
        width={484}
        height={350}
        className="mx-auto mt-6 block h-auto w-full max-w-md lg:pointer-events-none lg:absolute lg:left-[420px] lg:top-[-204px] lg:z-10 lg:mt-0 lg:w-[484px] lg:max-w-none"
      />
    </div>
  );
}