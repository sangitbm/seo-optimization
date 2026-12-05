import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AnnouncementBar } from "@/components/announcement-bar";
import { PublicExtras } from "@/components/public-extras";

/**
 * Chrome (announcement, header, footer) and public scripts for every regular
 * page of the site. Standalone pages such as /bio and the /admin dashboard
 * live outside this route group, while still sharing the root <html>/<body>.
 */
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <PublicExtras />
    </>
  );
}
