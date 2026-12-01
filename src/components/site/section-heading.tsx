import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { LineReveal, Reveal } from "./motion";

export function SectionHeading({
  index,
  eyebrow,
  title,
  link,
  className,
  children,
  align = "start",
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  link?: { href: string; label: string };
  className?: string;
  children?: React.ReactNode;
  align?: "start" | "center";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <div className={cn("max-w-3xl", align === "center" && "mx-auto")}>
        {eyebrow || index ? (
          <Reveal y={10}>
            <p className="eyebrow flex items-center gap-3 text-stone">
              {index ? <span className="text-ink">{index}</span> : null}
              {index && eyebrow ? <span className="h-px w-8 bg-stone/50" aria-hidden /> : null}
              {eyebrow}
            </p>
          </Reveal>
        ) : null}
        <LineReveal text={title} className="display-lg mt-5 text-balance" />
      </div>
      {children}
      {link ? (
        <Reveal y={10} className="shrink-0">
          <Link
            href={link.href}
            className="group inline-flex items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.18em]"
          >
            <span className="link-underline">{link.label}</span>
            <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
      ) : null}
    </div>
  );
}
