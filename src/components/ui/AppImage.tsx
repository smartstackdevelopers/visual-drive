import { ImgHTMLAttributes, useEffect, useState } from "react";

interface AppImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  /** Primary image source (e.g. a remote stock photo URL). */
  src: string;
  /** Local bundled fallback used if the primary source fails to load. */
  fallback?: string;
}

/**
 * Image with a graceful fallback. If the primary `src` (typically a remote
 * Unsplash URL) fails to load, it swaps to the bundled `fallback` asset so the
 * UI never shows a broken image.
 */
export default function AppImage({ src, fallback, alt = "", ...rest }: AppImageProps) {
  const [current, setCurrent] = useState(src);

  useEffect(() => {
    setCurrent(src);
  }, [src]);

  return (
    <img
      {...rest}
      src={current}
      alt={alt}
      loading={rest.loading ?? "lazy"}
      onError={() => {
        if (fallback && current !== fallback) setCurrent(fallback);
      }}
    />
  );
}
