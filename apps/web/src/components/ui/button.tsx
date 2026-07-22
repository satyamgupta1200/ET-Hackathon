import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    const variantClasses = {
      default: "bg-indigo-650 hover:bg-indigo-755 text-white shadow-md transition-colors",
      destructive: "bg-rose-600 hover:bg-rose-700 text-white transition-colors",
      outline: "border border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-900 hover:text-white transition-colors",
      secondary: "bg-slate-900 text-slate-200 hover:bg-slate-850 transition-colors",
      ghost: "hover:bg-slate-900 text-slate-300 hover:text-white transition-colors",
      link: "text-indigo-400 underline-offset-4 hover:underline",
    }
    const sizeClasses = {
      default: "h-10 px-4 py-2 text-xs rounded-xl font-bold",
      sm: "h-9 rounded-lg px-3 text-[11px] font-bold",
      lg: "h-11 rounded-xl px-8 text-sm font-bold",
      icon: "h-10 w-10 flex items-center justify-center rounded-lg",
    }

    return (
      <Comp
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
