import { getSettings } from "@/lib/admin/content";
import { load } from "@/lib/admin/load";
import { LoadError, PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  const { data, error } = await load(getSettings);

  return (
    <>
      <PageHeader
        title="Site settings"
        description="Site name and SEO defaults, contact options, newsletter, announcement bar, analytics and ads."
      />
      {error ? <LoadError message={error} /> : <SettingsForm initial={data!.settings} version={data!.version} />}
    </>
  );
}
