"use client";

import { useEffect } from "react";

/**
 * Starts the film and the section animations once React has hydrated the page.
 * The markup is server-rendered and never re-renders, so these scripts own it.
 */
export function Motion() {
  useEffect(() => {
    import("@/lib/home/sections").then(() => import("@/lib/home/film"));
  }, []);
  return null;
}
