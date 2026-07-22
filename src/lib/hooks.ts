"use client";

import { useEffect, useState } from "react";

/**
 * True only after the first client-side commit. The localStorage-backed
 * store (see store.ts) can only be read in the browser, so any render that
 * branches on its contents must wait for this before doing so — otherwise
 * the server-rendered HTML (always "empty") mismatches the client's first
 * paint and React throws a hydration error.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
