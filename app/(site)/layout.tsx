import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

/**
 * Chrome (header + footer) for every regular page of the site.
 * Standalone pages such as /bio live outside this route group so they
 * render without it, while still sharing the single root <html>/<body>.
 */
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
