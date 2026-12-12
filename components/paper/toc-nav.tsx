"use client";

import { useEffect, useState } from "react";

import type { TocItem } from "@/lib/paper";
import { cn } from "@/lib/utils";

/** Section list that highlights the heading currently in view. */
export function TocNav({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // The topmost heading that has crossed into the upper part of the viewport.
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="Contents">
      <ul className="space-y-0.5 text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              className={cn(
                "block rounded-md border-l-2 py-1 pr-2 leading-snug transition-colors hover:text-foreground",
                item.level === 2 ? "pl-3 font-medium" : "pl-6 text-[13px]",
                active === item.id
                  ? "border-l-theology bg-accent text-foreground"
                  : "border-l-transparent text-muted-foreground",
              )}
            >
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
