import { Link } from "@tanstack/react-router";
import { Bell, Search, Sparkles } from "lucide-react";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-surface/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-brand text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-semibold">SahaayAI</div>
            <div className="hidden text-[10px] uppercase tracking-wider text-muted-foreground sm:block">
              Caseworker Console
            </div>
          </div>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-sm text-muted-foreground md:flex md:w-72">
            <Search className="h-4 w-4" />
            <span>Search cases, schemes…</span>
          </div>
          <button className="relative grid h-9 w-9 place-items-center rounded-full border bg-background hover:bg-muted">
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-critical" />
          </button>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-accent font-display text-sm font-semibold text-accent-foreground">
            AR
          </div>
        </div>
      </div>
    </header>
  );
}
