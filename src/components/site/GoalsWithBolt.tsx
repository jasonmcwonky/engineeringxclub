import { Goals } from "@/components/site/Sections";

export function GoalsWithBolt() {
  return (
    <div className="border-b [&>*]:border-b-0">
      <Goals />

      <div className="container-page pointer-events-none relative z-10 pb-6 md:-mt-24">
        <img
          src="/characters/bolt-walk.svg"
          alt="Bolt walking along a dotted path to a green flag"
          width={1000}
          height={200}
          className="block h-auto w-full"
        />
      </div>
    </div>
  );
}