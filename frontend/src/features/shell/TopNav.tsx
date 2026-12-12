import { ArrowUpRight, Moon, RefreshCw, Sun } from "lucide-react";
import rugixLogo from "../../assets/rugix-logo.svg";
import type { jobs } from "../../generated";
import { buttonClasses, IconButton } from "../../shared/components/Button";
import { classes } from "../../shared/lib/classes";
import { TabLink } from "./TabLink";
import { tabHref } from "./tabRouter";
import type { Tab, Theme } from "./types";

export function TopNav({
  tab,
  theme,
  pendingJobs,
  onThemeChange,
  onRefresh,
  refreshing,
}: {
  tab: Tab;
  theme: Theme;
  pendingJobs: jobs.Job[];
  onThemeChange: (theme: Theme) => void;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const nextTheme = theme === "dark" ? "light" : "dark";
  return (
    <header className="sticky top-0 z-20 border-b border-divider bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 px-4 sm:h-12 sm:flex-nowrap sm:px-6">
        <a
          href={tabHref("system")}
          className="flex h-12 min-w-0 items-center gap-2.5 rounded-md"
        >
          <img src={rugixLogo} alt="" className="size-5 shrink-0" />
          <span className="truncate text-sm font-semibold tracking-[-0.01em]">
            Rugix Admin
          </span>
        </a>

        <nav
          aria-label="Admin sections"
          className="order-last -mx-1 flex w-full items-center gap-0.5 overflow-x-auto pb-2 sm:order-none sm:mx-0 sm:w-auto sm:pb-0"
        >
          <TabLink tab="system" active={tab === "system"} label="System" />
          <TabLink tab="apps" active={tab === "apps"} label="Apps" />
          <TabLink
            tab="components"
            active={tab === "components"}
            label="Components"
          />
          <TabLink
            tab="jobs"
            active={tab === "jobs"}
            label="Jobs"
            count={pendingJobs.length}
          />
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <a
            className={classes(
              buttonClasses({ variant: "ghost", size: "sm" }),
              "hidden gap-1 sm:inline-flex",
            )}
            href="https://rugix.org/docs/admin/"
            target="_blank"
            rel="noreferrer"
          >
            Docs
            <ArrowUpRight aria-hidden="true" size={14} />
          </a>
          <IconButton
            size="sm"
            label={theme === "dark" ? "Use light mode" : "Use dark mode"}
            onClick={() => onThemeChange(nextTheme)}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </IconButton>
          <IconButton
            size="sm"
            label="Refresh device information"
            onClick={onRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : undefined}
            />
          </IconButton>
        </div>
      </div>
    </header>
  );
}
