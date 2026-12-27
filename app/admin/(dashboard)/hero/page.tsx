import { HeroForm } from "@/components/admin/hero-form";
import { LoadError, PageHeader } from "@/components/admin/page-header";
import { getHero } from "@/lib/admin/content";
import { load } from "@/lib/admin/load";

export const metadata = { title: "Homepage images" };

export default async function HeroPage() {
  const { data, error } = await load(getHero);

  return (
    <>
      <PageHeader
        title="Homepage images"
        description="The pictures beside your homepage headline. They show on wide screens and are hidden on phones and tablets."
      />
      {error ? <LoadError message={error} /> : <HeroForm initial={data!.hero} version={data!.version} />}
    </>
  );
}
