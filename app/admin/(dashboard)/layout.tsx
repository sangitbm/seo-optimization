import { requireAdmin } from "@/lib/admin/auth";
import { getSetupStatus } from "@/lib/admin/config";
import { siteSettings } from "@/lib/site-settings";
import { AdminNav } from "@/components/admin/admin-nav";
import { SkipOwnVisits } from "@/components/traffic-beacon";
import { logout } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { ExternalLink, LogOut } from "lucide-react";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const status = getSetupStatus();

  const storeLabel =
    status.contentStore === "github"
      ? `Saving to GitHub · ${status.siteRepo}`
      : status.contentStore === "local"
        ? "Saving to local files (development)"
        : "Saving not set up";

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <SkipOwnVisits />
      <aside className="border-b bg-background lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col gap-4 p-4">
          <div className="flex items-center gap-2 px-2">
            <img src="/icon.svg" alt="" width={28} height={28} className="rounded-lg" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{siteSettings.siteName}</p>
              <p className="text-xs text-muted-foreground">Admin</p>
            </div>
          </div>
          <AdminNav />
          <div className="mt-auto hidden space-y-2 lg:block">
            <p
              className={`rounded-md px-2 py-1.5 text-xs ${ status.contentStore === "unconfigured" ? "bg-amber-500/10 text-amber-700 dark:text-amber-400" : "text-muted-foreground" }`}
            >
              {storeLabel}
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-end gap-2 border-b bg-background px-4 py-2 sm:px-6">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5"
            render={<a href="/" target="_blank" rel="noopener noreferrer" />}
          >
            <ExternalLink className="h-4 w-4" />
            View site
          </Button>
          <form action={logout}>
            <Button type="submit" variant="outline" size="sm" className="gap-1.5">
              <LogOut className="h-4 w-4" />
              Log out
            </Button>
          </form>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
