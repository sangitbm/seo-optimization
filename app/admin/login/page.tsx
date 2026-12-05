import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin/auth";
import { getAdminPassword } from "@/lib/admin/config";
import { siteSettings } from "@/lib/site-settings";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  const { next } = await searchParams;
  const configured = getAdminPassword().length > 0;

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm rounded-2xl border bg-background p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <img src="/icon.svg" alt="" width={48} height={48} className="rounded-xl" />
          <div>
            <h1 className="text-xl font-bold">{siteSettings.siteName} admin</h1>
            <p className="text-sm text-muted-foreground">Enter your admin password to continue.</p>
          </div>
        </div>
        {configured ? (
          <LoginForm next={next ?? ""} />
        ) : (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
            <p className="font-semibold">Login isn&apos;t set up yet</p>
            <p className="mt-1 text-muted-foreground">
              Add an <code>ADMIN_PASSWORD</code> environment variable in Vercel (Project → Settings →
              Environment Variables), then redeploy.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
