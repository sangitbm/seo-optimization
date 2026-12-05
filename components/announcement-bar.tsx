import Link from "next/link";
import { siteSettings } from "@/lib/site-settings";

/** Optional site-wide notice above the header, set in /admin/settings. */
export function AnnouncementBar() {
  const { enabled, text, linkText, linkUrl } = siteSettings.announcement;
  if (!enabled || !text.trim()) return null;

  const safeUrl = /^(https?:\/\/|\/)/.test(linkUrl) ? linkUrl : "";
  const isExternal = safeUrl.startsWith("http");

  return (
    <div className="bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-center text-sm text-white">
      <span>{text}</span>
      {safeUrl && linkText && (
        <>
          {" "}
          <Link
            href={safeUrl}
            className="font-semibold underline underline-offset-2 hover:opacity-90"
            {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
          >
            {linkText}
          </Link>
        </>
      )}
    </div>
  );
}
