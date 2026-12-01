import Link from "next/link";
import { cn } from "@/lib/utils";
import { BenchMat } from "./bench-mat";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className, tone = "paper" }: { items: Crumb[]; className?: string; tone?: "paper" | "bench" }) {
  return (
    <nav aria-label="Fil d’Ariane" className={cn("text-[0.8125rem]", tone === "bench" ? "text-on-bench-muted" : "text-stone", className)}>
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, i) => (
          <li key={item.label + i} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden>/</span> : null}
            {item.href ? (
              <Link href={item.href} className={cn("transition-colors", tone === "bench" ? "hover:text-on-bench" : "hover:text-ink")}>
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className={tone === "bench" ? "text-on-bench" : "text-ink"}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Page header on the bench: breadcrumbs, title, one line of context. */
export function PageIntro({
  title,
  description,
  crumbs,
  className,
  aside,
}: {
  eyebrow?: string;
  title: string;
  description?: string | null;
  crumbs?: Crumb[];
  className?: string;
  aside?: React.ReactNode;
}) {
  return (
    <section className={cn("bench relative isolate overflow-hidden", className)}>
      <BenchMat id="intro-mat" />
      <div className="container-x pb-12 pt-8 md:pb-16 md:pt-10">
        {crumbs ? <Breadcrumbs items={crumbs} tone="bench" /> : null}
        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-12 md:items-end">
          <h1 className="display-xl md:col-span-8">{title.replace(/\n/g, " ")}</h1>
          {description || aside ? (
            <div className="md:col-span-4">
              {description ? <p className="max-w-[44ch] text-[1.0625rem] leading-relaxed text-on-bench-muted">{description}</p> : null}
              {aside}
            </div>
          ) : null}
        </div>
      </div>
      <div aria-hidden className="ruler absolute inset-x-0 bottom-0 text-on-bench-muted" />
    </section>
  );
}
