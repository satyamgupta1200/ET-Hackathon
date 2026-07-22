import { useState, useEffect } from "react";

export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl";

export function useBreakpoint(): Breakpoint {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("xs");

  useEffect(() => {
    const queries = {
      xl: window.matchMedia("(min-width: 1280px)"),
      lg: window.matchMedia("(min-width: 1024px)"),
      md: window.matchMedia("(min-width: 768px)"),
      sm: window.matchMedia("(min-width: 640px)"),
    };

    const handler = () => {
      if (queries.xl.matches) {
        setBreakpoint("xl");
      } else if (queries.lg.matches) {
        setBreakpoint("lg");
      } else if (queries.md.matches) {
        setBreakpoint("md");
      } else if (queries.sm.matches) {
        setBreakpoint("sm");
      } else {
        setBreakpoint("xs");
      }
    };

    // Initialize
    handler();

    // Attach listeners
    Object.values(queries).forEach((q) => q.addEventListener("change", handler));
    return () => {
      Object.values(queries).forEach((q) => q.removeEventListener("change", handler));
    };
  }, []);

  return breakpoint;
}
export default useBreakpoint;
