import { useLocation, Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

export function Breadcrumbs() {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter((x) => x);

  return (
    <nav className="flex items-center space-x-1.5 text-xs text-slate-400 font-medium">
      <Link to="/app/dashboard" className="hover:text-white flex items-center">
        <Home className="h-3.5 w-3.5" />
      </Link>
      
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join("/")}`;
        const isLast = index === pathnames.length - 1;
        const displayName = name.charAt(0).toUpperCase() + name.slice(1).replace("-", " ");

        if (name === "app") return null; // skip structural nesting link

        return (
          <div key={name} className="flex items-center space-x-1.5">
            <ChevronRight className="h-3 w-3 text-slate-600" />
            {isLast ? (
              <span className="text-white font-semibold">{displayName}</span>
            ) : (
              <Link to={routeTo} className="hover:text-white">
                {displayName}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
