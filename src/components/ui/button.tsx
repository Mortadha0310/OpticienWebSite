import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-sans text-[0.9375rem] font-semibold tracking-[-0.01em] transition-[color,background-color,border-color,box-shadow,transform] duration-300 ease-[var(--ease-out-expo)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[1.05em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-ink text-white hover:bg-[#262c34]",
        brass: "bg-accent text-white shadow-[0_8px_18px_-10px_rgb(43_68_232/0.9)] hover:bg-accent-ink",
        accent: "bg-accent text-white shadow-[0_8px_18px_-10px_rgb(43_68_232/0.9)] hover:bg-accent-ink",
        outline: "border border-ink/20 bg-white text-ink hover:border-ink/40",
        light: "bg-white text-ink hover:bg-paper",
        "outline-light": "border border-on-tain/30 text-on-tain hover:border-on-tain hover:bg-on-tain/10",
        ghost: "text-ink hover:bg-sand",
        link: "h-auto rounded-none px-0 py-0 text-ink underline decoration-1 underline-offset-[0.25em] hover:decoration-2",
        destructive: "bg-danger text-white hover:bg-danger/85",
        subtle: "bg-sand text-ink hover:bg-line",
      },
      size: {
        sm: "h-9 px-4 text-[0.875rem]",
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
