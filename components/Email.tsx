"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

// The address is assembled in the browser so it never appears in the page source.
export default function Email({ className, label }: { className?: string; label?: string }) {
  const [addr, setAddr] = useState<string | null>(null);
  useEffect(() => {
    const { user, domain, tld } = site.email;
    setAddr(`${user}@${domain}.${tld}`);
  }, []);
  if (!addr) return <span className={className}>{label ?? "Email"}</span>;
  return (
    <a className={className} href={`mailto:${addr}`}>
      {label ?? addr}
    </a>
  );
}
