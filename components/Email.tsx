"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";

const subscribe = () => () => {};
const address = () => `${site.email.user}@${site.email.domain}.${site.email.tld}`;

// The address is assembled in the browser so it never appears in the page source.
export default function Email({ className, label }: { className?: string; label?: string }) {
  const addr = useSyncExternalStore(subscribe, address, () => null);
  if (!addr) return <span className={className}>{label ?? "Email"}</span>;
  return (
    <a className={className} href={`mailto:${addr}`}>
      {label ?? addr}
    </a>
  );
}
