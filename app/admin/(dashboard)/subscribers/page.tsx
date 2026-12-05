import { listSubscribers } from "@/lib/admin/inbox";
import { load } from "@/lib/admin/load";
import { LoadError, PageHeader } from "@/components/admin/page-header";
import { SubscriberList } from "@/components/admin/subscriber-list";

export const metadata = { title: "Subscribers" };

export default async function SubscribersPage() {
  const { data, error } = await load(listSubscribers);

  return (
    <>
      <PageHeader
        title="Subscribers"
        description="People who signed up for the newsletter. Export the list to import it into your email tool."
      />
      {error ? <LoadError message={error} /> : <SubscriberList subscribers={data!} />}
    </>
  );
}
