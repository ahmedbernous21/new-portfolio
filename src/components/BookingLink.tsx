"use client";

import type { ReactNode } from "react";
import { bookingUrl, config } from "@/lib/config";
import { openBooking } from "@/lib/booking";

/**
 * "Book a call" link. Renders nothing until NEXT_PUBLIC_CAL_LINK is set, so the site never
 * shows a dead booking button. Without JavaScript it is a normal link to the cal.com page.
 */
export function BookingLink({
  location,
  className = "btn btn-accent",
  children = "Book a free 20-minute call",
  fallback = null,
}: {
  location: string;
  className?: string;
  children?: ReactNode;
  fallback?: ReactNode;
}) {
  if (!config.calLink) return <>{fallback}</>;
  return (
    <a
      href={bookingUrl()}
      target="_blank"
      rel="noopener"
      className={className}
      onClick={(e) => openBooking(e, location)}
    >
      {children}
    </a>
  );
}

export const bookingEnabled = () => Boolean(config.calLink);
