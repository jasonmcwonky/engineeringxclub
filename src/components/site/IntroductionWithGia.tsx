import { Introduction } from "@/components/site/Sections";

export function IntroductionWithGia() {
  return (
    // Removes any bottom line on the About section so it can't cut through the car
    <div className="[&>*]:border-b-0">
      <Introduction />

      <div className="container-page pointer-events-none relative z-10 md:-mb-10 md:-mt-24">
        <img
          src="/characters/gia-racecar.svg"
          alt="Gia fixing a green race car"
          width={1000}
          height={278}
          className="ml-auto block h-auto w-full lg:w-[80%]"
        />
      </div>
    </div>
  );
}