import Image from "next/image";

/**
 * A cropped photo that drifts slightly against the scroll (see data-parallax in MotionProvider).
 * The image is oversized vertically so the drift never reveals an edge.
 */
export function ParallaxImage({
  src,
  alt,
  className = "",
  sizes = "100vw",
  amount = 8,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  amount?: number;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div data-parallax={amount} className="absolute inset-x-0 -inset-y-[12%]">
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    </div>
  );
}
