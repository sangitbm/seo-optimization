import { listMessages } from "@/lib/admin/inbox";
import { load } from "@/lib/admin/load";
import { LoadError, PageHeader } from "@/components/admin/page-header";
import { MessageList } from "@/components/admin/message-list";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  const { data, error } = await load(listMessages);
  const unread = data?.filter((m) => !m.read).length ?? 0;

  return (
    <>
      <PageHeader
        title="Messages"
        description={
          data ? `Sent through the contact form. ${unread} unread of ${data.length}.` : "Sent through the contact form."
        }
      />
      {error ? <LoadError message={error} /> : <MessageList messages={data!} />}
    </>
  );
}
