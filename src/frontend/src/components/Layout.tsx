import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Link, useLocation } from "@tanstack/react-router";
import {
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Home,
  Moon,
  Sun,
  Trophy,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useMonth } from "../contexts/month-context";
import { monthLabel } from "../utils/dates";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { theme, setTheme } = useTheme();
  const { selectedYear, selectedMonth, goToPrevMonth, goToNextMonth } =
    useMonth();
  const location = useLocation();
  const isHome = location.pathname === "/";
  const today = new Date();
  const isCurrentMonth =
    selectedYear === today.getFullYear() &&
    selectedMonth === today.getMonth() + 1;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 md:px-6 h-14 bg-card border-b border-border shadow-subtle">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0"
          data-ocid="header.logo_link"
        >
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shadow-xs">
            <span className="text-primary-foreground font-display font-bold text-xs">
              H
            </span>
          </div>
          <span className="font-display font-semibold text-base text-foreground hidden sm:block">
            HabitFlow
          </span>
        </Link>

        {/* Month switcher — center */}
        <div
          className="flex items-center gap-1 flex-1 justify-center"
          data-ocid="header.month_switcher"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous month"
            data-ocid="header.prev_month_button"
            onClick={goToPrevMonth}
            className="h-8 w-8 rounded-full"
          >
            <ChevronLeft size={16} />
          </Button>
          <span className="font-display font-semibold text-sm md:text-base text-foreground min-w-[120px] text-center tabular-nums">
            {monthLabel(selectedYear, selectedMonth)}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next month"
            data-ocid="header.next_month_button"
            onClick={goToNextMonth}
            disabled={isCurrentMonth}
            className="h-8 w-8 rounded-full"
          >
            <ChevronRight size={16} />
          </Button>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Desktop nav links */}
          <nav
            className="hidden md:flex items-center gap-0.5 mr-2"
            aria-label="Main navigation"
          >
            <Link
              to="/"
              data-ocid="header.home_link"
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors hover:bg-muted"
            >
              {({ isActive }) => (
                <span
                  className={
                    isActive ? "text-primary" : "text-muted-foreground"
                  }
                >
                  <Home size={14} className="inline mr-1" />
                  Dashboard
                </span>
              )}
            </Link>
            <Link
              to="/analytics"
              data-ocid="header.analytics_link"
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors hover:bg-muted"
            >
              {({ isActive }) => (
                <span
                  className={
                    isActive ? "text-primary" : "text-muted-foreground"
                  }
                >
                  <BarChart2 size={14} className="inline mr-1" />
                  Analytics
                </span>
              )}
            </Link>
            <Link
              to="/rewards"
              data-ocid="header.rewards_link"
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors hover:bg-muted"
            >
              {({ isActive }) => (
                <span
                  className={
                    isActive ? "text-primary" : "text-muted-foreground"
                  }
                >
                  <Trophy size={14} className="inline mr-1" />
                  Rewards
                </span>
              )}
            </Link>
          </nav>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            data-ocid="header.theme_toggle"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-8 w-8 rounded-full"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </Button>
        </div>
      </header>

      {/* Main content — full width for spreadsheet, no max-width constraint */}
      <main
        className="flex-1 pb-16 md:pb-0 bg-background overflow-hidden"
        data-ocid={`${isHome ? "dashboard" : "page"}.main`}
      >
        {children}
      </main>

      {/* Footer */}
      <footer className="hidden md:block bg-muted/40 border-t border-border py-3 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
            typeof window !== "undefined" ? window.location.hostname : "",
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline font-medium"
        >
          caffeine.ai
        </a>
      </footer>

      {/* Mobile bottom nav */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center bg-card border-t border-border"
        aria-label="Mobile navigation"
        data-ocid="mobile_nav"
      >
        {[
          {
            to: "/",
            icon: Home,
            label: "Dashboard",
            ocid: "mobile_nav.dashboard_tab",
          },
          {
            to: "/analytics",
            icon: BarChart2,
            label: "Analytics",
            ocid: "mobile_nav.analytics_tab",
          },
          {
            to: "/rewards",
            icon: Trophy,
            label: "Rewards",
            ocid: "mobile_nav.rewards_tab",
          },
        ].map(({ to, icon: Icon, label, ocid }) => (
          <Link
            key={to}
            to={to}
            className="flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium"
            data-ocid={ocid}
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={18}
                  className={
                    isActive ? "text-primary" : "text-muted-foreground"
                  }
                />
                <span
                  className={
                    isActive ? "text-primary" : "text-muted-foreground"
                  }
                >
                  {label}
                </span>
              </>
            )}
          </Link>
        ))}
      </nav>

      <Toaster richColors position="top-center" />
    </div>
  );
}
