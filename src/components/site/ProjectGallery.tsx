import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProjectGallery({ images, title }: { images: { src: string }[]; title: string }) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const slides = images.filter((i) => i.src);
  const count = slides.length;
  if (count === 0) return null;

  const current = Math.min(index, count - 1);
  const go = (delta: number) => setIndex((current + delta + count) % count);
  const many = count > 1;

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!many) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
  }

  function onTouchStart(e: TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: TouchEvent<HTMLDivElement>) {
    const start = touchStartX.current;
    touchStartX.current = null;
    const end = e.changedTouches[0]?.clientX;
    if (!many || start === null || end === undefined) return;
    const dx = end - start;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  }

  const arrowClass =
    "absolute top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} images`}
      tabIndex={many ? 0 : -1}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative aspect-[16/9] max-h-[560px] w-full overflow-hidden rounded-md border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
    >
      <div
        className="flex size-full transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((img, i) => (
          <img
            key={`${img.src}-${i}`}
            src={img.src}
            alt={many ? `${title}, image ${i + 1} of ${count}` : title}
            loading={i === 0 ? "eager" : "lazy"}
            draggable={false}
            className="size-full shrink-0 object-cover"
          />
        ))}
      </div>

      {many && (
        <>
          <button type="button" aria-label="Previous image" onClick={() => go(-1)} className={cn(arrowClass, "left-3")}>
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" aria-label="Next image" onClick={() => go(1)} className={cn(arrowClass, "right-3")}>
            <ChevronRight className="size-5" />
          </button>

          <div className="absolute bottom-3 left-1/2 flex max-w-[60%] -translate-x-1/2 flex-wrap justify-center rounded-full bg-black/40 px-2 py-1">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to image ${i + 1}`}
                aria-current={i === current}
                onClick={() => setIndex(i)}
                className="p-1 focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "block size-2.5 rounded-full transition-colors",
                    i === current ? "bg-white" : "bg-white/50 hover:bg-white/80",
                  )}
                />
              </button>
            ))}
          </div>

          <p
            aria-live="polite"
            className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white"
          >
            {current + 1} / {count}
          </p>
        </>
      )}
    </div>
  );
}