"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

// Keep Next's viewport prefetch, then fetch the full route on interaction.
// This also warms dynamic pages that otherwise prefetch only their loading shell.
export function NavigationLink({
  onPointerEnter,
  onFocus,
  onTouchStart,
  prefetch,
  ...props
}: ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);

  return (
    <Link
      {...props}
      prefetch={prefetch === false ? false : intent ? true : prefetch}
      onPointerEnter={(event) => {
        setIntent(true);
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        setIntent(true);
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        setIntent(true);
        onTouchStart?.(event);
      }}
    />
  );
}
