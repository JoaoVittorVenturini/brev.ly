import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { tv, type VariantProps } from "tailwind-variants";

const buttonVariants = tv({
  base: "inline-flex items-center justify-center gap-2 rounded-lg text-md transition-colors disabled:opacity-50 disabled:pointer-events-none aria-disabled:opacity-50 aria-disabled:pointer-events-none",

  variants: {
    variant: {
      primary: "bg-blue-base text-gray-100 hover:bg-blue-dark",
      secondary:
        "bg-gray-100 text-gray-500 border border-gray-100 hover:border-blue-base hover:text-blue-base",
    },
    size: {
      default: "px-3 py-2",
      sm: "px-2 py-1.5 text-sm",
      icon: "p-2",
      "icon-sm": "p-1",
    },
  },

  defaultVariants: {
    variant: "primary",
    size: "default",
  },
});

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export function Button({
  variant,
  size,
  className,
  asChild,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : "button";

  return (
    <Component
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
