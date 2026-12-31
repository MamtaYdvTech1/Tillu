import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#351064] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 min-h-[42px] px-5 py-2.5 cursor-pointer",
  {
    variants: {
      variant: {
        primary: "bg-[#351064] text-white hover:bg-[#20043E] shadow-sm",
        accent: "bg-[#FFC400] text-[#20043E] hover:bg-[#eab308] shadow-sm font-bold",
        outline:
          "border border-[#351064]/25 bg-white text-[#351064] hover:bg-[#F5ECFF]",
        ghost: "text-[#351064] hover:bg-[#F5ECFF]",
        destructive: "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        sm: "min-h-[36px] px-4 py-1.5 text-xs",
        md: "min-h-[42px] px-5 py-2.5 text-sm",
        lg: "min-h-[48px] px-7 py-3 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
