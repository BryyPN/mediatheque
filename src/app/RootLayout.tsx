import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { UserMenu, useAuthStore } from "@/features/auth";
import { LoanCount } from "@/features/loans";
import { ThemeToggle } from "@/features/theme";
import { cn } from "@/shared/lib/utils";
import { Spinner } from "@/shared/ui/Spinner";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn("underline-offset-4 hover:underline", isActive && "font-bold text-primary");

export function RootLayout() {
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {navigation.state === "loading" && <div className="h-0.5 bg-primary" />}
      <header className="flex flex-wrap items-center gap-6 border-b px-6 py-3">
        <Link to="/" className="text-lg font-bold">
          Médiathèque
        </Link>
        <nav className="flex items-center gap-4">
          <NavLink to="/catalogue" className={linkClass}>
            Catalogue
          </NavLink>
          {user && (
            <span className="flex items-center">
              <NavLink to="/emprunts" className={linkClass}>
                Mes emprunts
              </NavLink>
              <LoanCount userId={user.id} />
            </span>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" className={linkClass}>
              Administration
            </NavLink>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-6">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
