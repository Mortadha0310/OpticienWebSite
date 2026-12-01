import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn relative inline-flex shrink-0 items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap font-sans text-[0.75rem] font-semibold uppercase tracking-[0.16em] transition-[color,background-color,border-color,opacity] duration-500 ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-ink text-paper hover:bg-ink/85",
        accent: "bg-accent text-white hover:bg-ink",
        outline: "border border-ink/80 text-ink hover:bg-ink hover:text-paper",
        light: "bg-white text-ink hover:bg-paper",
        "outline-light": "border border-white/70 text-white hover:bg-white hover:text-ink",
        ghost: "text-ink hover:bg-sand",
        link: "h-auto px-0 py-0 text-ink link-underline tracking-[0.18em]",
        destructive: "bg-danger text-white hover:bg-danger/85",
        subtle: "bg-sand text-ink hover:bg-line",
      },
      size: {
        sm: "h-9 px-4",
        md: "h-11 px-6",
        lg: "h-14 px-9",
        icon: "size-10 p-0",
        "icon-sm": "size-8 p-0",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
