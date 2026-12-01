import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./motion";

/** Section title with an optional one-line intro and a "see all" link. No kicker. */
export function SectionHeading({
  title,
  intro,
  link,
  className,
  tone = "paper",
  as: Tag = "h2",
}: {
  title: string;
  intro?: string | null;
  link?: { href: string; label: string };
  className?: string;
  tone?: "paper" | "bench";
  as?: "h1" | "h2";
}) {
  return (
    <Reveal y={14} className={cn("flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10", className)}>
      <div className="max-w-3xl">
        <Tag className="display-lg">{title.replace(/\n/g, " ")}</Tag>
        {intro ? (
          <p className={cn("mt-4 max-w-[52ch] text-[1.0625rem] leading-relaxed", tone === "bench" ? "text-on-bench-muted" : "text-stone")}>{intro}</p>
        ) : null}
      </div>
      {link ? (
        <Link
          href={link.href}
          className={cn(
            "group inline-flex shrink-0 items-center gap-1.5 text-[0.9375rem] font-semibold underline decoration-accent decoration-2 underline-offset-[0.35em] transition-colors",
            tone === "bench" ? "hover:decoration-on-bench" : "hover:decoration-ink",
          )}
        >
          {link.label}
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
        </Link>
      ) : null}
    </Reveal>
  );
}
