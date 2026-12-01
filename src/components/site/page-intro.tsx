import Link from "next/link";
import { LineReveal, Reveal } from "./motion";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Fil d’Ariane" className={cn("text-[0.75rem] text-stone", className)}>
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, i) => (
          <li key={item.label + i} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden>/</span> : null}
            {item.href ? (
              <Link href={item.href} className="transition-colors hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageIntro({
  eyebrow,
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
    <section className={cn("container-x pb-10 pt-10 md:pb-16 md:pt-16", className)}>
      {crumbs ? <Breadcrumbs items={crumbs} /> : null}
      <div className="mt-10 grid gap-8 md:mt-16 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          {eyebrow ? (
            <Reveal y={8}>
              <p className="eyebrow text-stone">{eyebrow}</p>
            </Reveal>
          ) : null}
          <LineReveal as="h1" text={title} animateOnMount className="display-xl mt-5 text-balance" />
        </div>
        {description || aside ? (
          <Reveal delay={0.25} className="md:col-span-4">
            {description ? <p className="max-w-md leading-relaxed text-stone">{description}</p> : null}
            {aside}
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
