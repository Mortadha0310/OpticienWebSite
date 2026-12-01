import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-sans text-[0.9375rem] font-semibold tracking-[-0.005em] transition-[color,background-color,border-color,box-shadow,transform] duration-300 ease-[var(--ease-out-expo)] active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[1.05em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-ink text-paper hover:bg-bench",
        brass: "bg-accent text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] hover:bg-[#c99a4c]",
        accent: "bg-accent text-ink hover:bg-[#c99a4c]",
        outline: "border border-ink/70 text-ink hover:border-ink hover:bg-ink hover:text-paper",
        light: "bg-on-bench text-bench hover:bg-white",
        "outline-light": "border border-on-bench/40 text-on-bench hover:border-on-bench hover:bg-on-bench hover:text-bench",
        ghost: "text-ink hover:bg-sand",
        link: "h-auto px-0 py-0 text-ink underline decoration-1 underline-offset-[0.25em] hover:decoration-2",
        destructive: "bg-danger text-white hover:bg-danger/85",
        subtle: "bg-sand text-ink hover:bg-line",
      },
      size: {
        sm: "h-9 px-3.5 text-[0.875rem]",
        md: "h-11 px-5",
        lg: "h-[3.25rem] px-7 text-base",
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
