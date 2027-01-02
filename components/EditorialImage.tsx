"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Image as ImageIcon } from "lucide-react";

interface EditorialImageProps {
  src: string | null;
  alt: string;
  label?: string;
  sizes?: string;
  priority?: boolean;
  eager?: boolean;
  className?: string;
}

// Renders a Next.js Image with object-cover and a quick fade, falling back to a cream-and-maroon placeholder when null or missing.
export default function EditorialImage({
  src,
  alt,
  label,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
  priority = false,
  eager = false,
  className = "",
}: EditorialImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "missing">(
    src ? "loading" : "missing"
  );

  useEffect(() => {
    setStatus(src ? "loading" : "missing");
  }, [src]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-cream">
      {status !== "loaded" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-cream px-4 text-center text-maroon">
          <ImageIcon className="h-6 w-6" strokeWidth={1.25} aria-hidden="true" />
          {label && (
            <span className="text-[11px] uppercase tracking-[0.18em]">
              {label}
            </span>
          )}
        </div>
      )}

      {src && status !== "missing" && (
        <Image
          key={src}
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : eager ? "eager" : "lazy"}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("missing")}
          className={`object-cover transition-opacity duration-200 ${
            status === "loaded" ? "opacity-100" : "opacity-0"
          } ${className}`}
        />
      )}
    </div>
  );
}
