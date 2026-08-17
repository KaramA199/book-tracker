import { Outlet, useLocation } from "react-router-dom";
import { Navbar } from "./Navbar";

export function AppShell() {
  const location = useLocation();

  return (
    <div className="min-h-svh bg-background text-foreground">
      <Navbar />
      <main key={location.pathname} className="mx-auto max-w-6xl px-6 py-10 animate-page-enter">
        <Outlet />
      </main>
    </div>
  );
}
