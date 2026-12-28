"use server";

import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { endSession, requireAdmin, startSession } from "@/lib/admin/auth";
import { getAdminPassword, getContentStoreMode } from "@/lib/admin/config";
import { passwordsMatch } from "@/lib/admin/session-token";
import { clientIp, rateLimit } from "@/lib/admin/rate-limit";
import { StoreError } from "@/lib/admin/store";
import {
  type ManagedToolEdit,
  getPost,
  postExists,
  removePost,
  writeHero,
  writeHeroImage,
  writePost,
  writeSettings,
  writeToolOverrides,
} from "@/lib/admin/content";
import {
  deleteMessage as removeMessage,
  deleteSubscriber as removeSubscriber,
  setMessageRead,
} from "@/lib/admin/inbox";
import { EMAIL_PATTERN } from "@/lib/admin/public-endpoint";
import { type BlogPostMeta, SLUG_PATTERN } from "@/lib/blog";
import { HERO_IMAGE_PATTERN, MAX_HERO_SLIDES, type HeroConfig } from "@/lib/hero";
import { SOCIAL_NETWORKS, type SiteSettings, normalizeSettings } from "@/lib/site-settings";
import { TOOLS_TAG } from "@/lib/live-tools";
import { baseTools } from "@/lib/tools-data";
import { isValidAdsenseClientId, isValidGaMeasurementId } from "@/lib/tracking-ids";

/**
 * Every action here is a public POST endpoint, so each one (except login)
 * starts with requireAdmin() and validates its input on the server.
 */

export interface ActionResult {
  ok: boolean;
  error?: string;
  notice?: string;
}

function savedNotice(): string {
  return getContentStoreMode() === "github"
    ? "Saved and committed. The live site updates in about a minute, once Vercel redeploys."
    : "Saved to the local files.";
}

function failure(e: unknown): ActionResult {
  unstable_rethrow(e);
  if (e instanceof StoreError) return { ok: false, error: e.message };
  console.error("[admin action]", e);
  return { ok: false, error: "Something went wrong while saving. Check the server logs and try again." };
}

function refresh() {
  revalidatePath("/admin", "layout");
}

/* ------------------------------------------------------------------- Auth */

export async function login(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const ip = clientIp(await headers());
  if (!rateLimit(`login:${ip}`, 10, 15 * 60_000)) {
    return { ok: false, error: "Too many attempts. Wait 15 minutes and try again." };
  }

  const expected = getAdminPassword();
  if (!expected) {
    return { ok: false, error: "Login is not set up: add ADMIN_PASSWORD in your Vercel environment variables." };
  }

  const password = String(formData.get("password") ?? "");
  if (!passwordsMatch(password, expected)) {
    await new Promise((r) => setTimeout(r, 400));
    return { ok: false, error: "Wrong password." };
  }

  await startSession();
  const next = String(formData.get("next") ?? "");
  // Only redirect back into the dashboard, never to another site
  redirect(/^\/admin(\/[A-Za-z0-9/_-]*)?$/.test(next) ? next : "/admin");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ Posts */

export interface PostInput {
  /** Slug the post had when it was opened; empty for a new post. */
  originalSlug: string;
  version?: string;
  slug: string;
  title: string;
  /** Optional shorter title for search results; empty = use title. */
  seoTitle: string;
  description: string;
  date: string;
  updated: string;
  author: string;
  tags: string[];
  image: string;
  draft: boolean;
  content: string;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function validDate(value: string): boolean {
  return DATE_PATTERN.test(value) && !Number.isNaN(new Date(value).getTime());
}

function validatePost(input: PostInput): string | null {
  if (!SLUG_PATTERN.test(input.slug) || input.slug.length > 80)
    return "URL slug must be lowercase letters, numbers and hyphens (up to 80 characters).";
  if (!input.title.trim() || input.title.length > 150) return "Title is required (up to 150 characters).";
  if (input.seoTitle.length > 70) return "Search title is too long (up to 70 characters; Google shows about 60).";
  if (!input.description.trim() || input.description.length > 300)
    return "Description is required (up to 300 characters).";
  if (!validDate(input.date)) return "Publish date must be a valid date.";
  if (input.updated && !validDate(input.updated)) return "Updated date must be a valid date.";
  if (input.author.length > 80) return "Author is too long (up to 80 characters).";
  if (input.tags.length > 10 || input.tags.some((t) => t.length > 40))
    return "Use up to 10 tags, each up to 40 characters.";
  if (input.image && !/^(\/|https:\/\/)/.test(input.image))
    return "Image must be a path starting with / or an https:// URL.";
  if (!input.content.trim()) return "The post body is empty.";
  if (input.content.length > 200_000) return "The post body is too long.";
  return null;
}

export async function savePost(
  input: PostInput
): Promise<ActionResult & { slug?: string; version?: string }> {
  await requireAdmin();
  const post: PostInput = {
    ...input,
    slug: input.slug.trim(),
    title: input.title.trim(),
    seoTitle: (input.seoTitle ?? "").trim(),
    description: input.description.trim(),
    author: input.author.trim(),
    image: input.image.trim(),
    tags: input.tags.map((t) => t.trim()).filter(Boolean),
  };
  const error = validatePost(post);
  if (error) return { ok: false, error };

  const isNew = !post.originalSlug;
  const renamed = !isNew && post.originalSlug !== post.slug;
  if (!isNew && !SLUG_PATTERN.test(post.originalSlug)) return { ok: false, error: "Invalid post." };

  try {
    if ((isNew || renamed) && (await postExists(post.slug))) {
      return { ok: false, error: `A post with the URL /blog/${post.slug} already exists.` };
    }

    const meta: BlogPostMeta = {
      slug: post.slug,
      title: post.title,
      seoTitle: post.seoTitle || undefined,
      description: post.description,
      date: post.date,
      updated: post.updated || undefined,
      author: post.author,
      tags: post.tags,
      image: post.image || undefined,
      draft: post.draft,
    };

    let version: string;
    if (renamed) {
      version = await writePost(meta, post.content, {
        version: "", // create only
        message: `admin: rename post ${post.originalSlug} → ${post.slug}`,
      });
      await removePost(post.originalSlug, `admin: rename post ${post.originalSlug} → ${post.slug}`);
    } else {
      version = await writePost(meta, post.content, {
        // New posts: create only, so an existing file is never overwritten
        version: isNew ? "" : post.version,
        message: `admin: ${isNew ? "add" : "update"} post ${post.slug}${post.draft ? " (draft)" : ""}`,
      });
    }
    refresh();
    return { ok: true, slug: post.slug, version, notice: savedNotice() };
  } catch (e) {
    return failure(e);
  }
}

export async function deletePost(slug: string): Promise<ActionResult> {
  await requireAdmin();
  if (!SLUG_PATTERN.test(slug)) return { ok: false, error: "Invalid post." };
  try {
    if (!(await getPost(slug))) return { ok: false, error: "That post no longer exists." };
    await removePost(slug, `admin: delete post ${slug}`);
    refresh();
    return { ok: true, notice: savedNotice() };
  } catch (e) {
    return failure(e);
  }
}

/* ------------------------------------------------------------------ Tools */

export async function saveTools(edits: ManagedToolEdit[]): Promise<ActionResult> {
  await requireAdmin();
  const known = new Set(baseTools.map((t) => t.slug));
  const bySlug: Record<string, Required<Omit<ManagedToolEdit, "slug">>> = {};

  for (const e of edits) {
    if (!known.has(e.slug)) return { ok: false, error: `Unknown tool: ${e.slug}` };
    if (!e.name.trim() || e.name.length > 80) return { ok: false, error: `Tool name is required (up to 80 characters).` };
    if (e.shortDescription.length > 160) return { ok: false, error: `Short description for ${e.name} is too long (up to 160 characters).` };
    if (e.description.length > 600) return { ok: false, error: `Description for ${e.name} is too long (up to 600 characters).` };
    if (e.keywords.length > 20 || e.keywords.some((k) => k.length > 60)) return { ok: false, error: `Too many or too long keywords for ${e.name}.` };
    bySlug[e.slug] = {
      hidden: !!e.hidden,
      name: e.name,
      shortDescription: e.shortDescription,
      description: e.description,
      keywords: e.keywords,
      popular: !!e.popular,
    };
  }
  if (Object.values(bySlug).every((t) => t.hidden)) {
    return { ok: false, error: "At least one tool must stay visible." };
  }

  try {
    await writeToolOverrides(bySlug);
    // Menus and the footer list tools too, so refresh every page
    updateTag(TOOLS_TAG);
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
    return { ok: true };
  } catch (e) {
    return failure(e);
  }
}

/* --------------------------------------------------------------- Settings */

function validateSettings(s: SiteSettings): string | null {
  if (!s.siteName.trim() || s.siteName.length > 60) return "Site name is required (up to 60 characters).";
  if (!s.defaultTitle.trim() || s.defaultTitle.length > 120) return "Homepage title is required (up to 120 characters).";
  if (!s.description.trim() || s.description.length > 300) return "Site description is required (up to 300 characters).";
  if (s.contactEmail && !EMAIL_PATTERN.test(s.contactEmail)) return "Contact email is not a valid email address.";
  if (s.owner.name.length > 80) return "Owner name is too long (up to 80 characters).";
  if (s.owner.bio.length > 400) return "Owner bio is too long (up to 400 characters).";
  for (const k of SOCIAL_NETWORKS) {
    const url = s.social[k];
    if (url && !/^https:\/\/[^\s]+$/.test(url)) return `The ${k} profile must be a full https:// URL.`;
  }
  if (s.analytics.gaMeasurementId && !isValidGaMeasurementId(s.analytics.gaMeasurementId))
    return "Google Analytics ID should look like G-XXXXXXXXXX (or leave it empty).";
  if (s.ads.adsenseClientId && !isValidAdsenseClientId(s.ads.adsenseClientId))
    return "AdSense publisher ID should look like ca-pub-1234567890123456.";
  if (s.ads.enabled && !s.ads.adsenseClientId) return "Add your AdSense publisher ID before turning ads on.";
  if (s.announcement.text.length > 200) return "Announcement text is too long (up to 200 characters).";
  if (s.announcement.enabled && !s.announcement.text.trim()) return "Add announcement text, or turn the announcement off.";
  if (s.announcement.linkText.length > 40) return "Announcement link text is too long (up to 40 characters).";
  if (s.announcement.linkUrl && !/^(\/|https:\/\/)/.test(s.announcement.linkUrl))
    return "Announcement link must start with / or https://.";
  const delay = s.newsletter.popupDelaySeconds;
  if (!Number.isInteger(delay) || delay < 0 || delay > 120) return "Popup delay must be between 0 and 120 seconds.";
  return null;
}

export async function saveSettings(
  input: SiteSettings,
  version: string | undefined
): Promise<ActionResult & { version?: string }> {
  await requireAdmin();
  const n = normalizeSettings(input);
  const settings: SiteSettings = {
    siteName: String(n.siteName).trim(),
    defaultTitle: String(n.defaultTitle).trim(),
    description: String(n.description).trim(),
    contactEmail: String(n.contactEmail).trim(),
    owner: { name: String(n.owner.name).trim(), bio: String(n.owner.bio).trim() },
    social: Object.fromEntries(
      SOCIAL_NETWORKS.map((k) => [k, String(n.social[k] ?? "").trim()])
    ) as SiteSettings["social"],
    analytics: { gaMeasurementId: String(n.analytics.gaMeasurementId).trim() },
    ads: { enabled: !!n.ads.enabled, adsenseClientId: String(n.ads.adsenseClientId).trim() },
    announcement: {
      enabled: !!n.announcement.enabled,
      text: String(n.announcement.text).trim(),
      linkText: String(n.announcement.linkText).trim(),
      linkUrl: String(n.announcement.linkUrl).trim(),
    },
    contactForm: { enabled: !!n.contactForm.enabled },
    newsletter: {
      footerSignup: !!n.newsletter.footerSignup,
      popup: !!n.newsletter.popup,
      popupDelaySeconds: Number(n.newsletter.popupDelaySeconds),
    },
  };
  const error = validateSettings(settings);
  if (error) return { ok: false, error };
  try {
    const newVersion = await writeSettings(settings, version);
    refresh();
    return { ok: true, version: newVersion, notice: savedNotice() };
  } catch (e) {
    return failure(e);
  }
}

/* --------------------------------------------------------- Homepage images */

/** Server Actions accept up to 1 MB per request; the form shrinks pictures first. */
const MAX_IMAGE_BYTES = 900_000;

/** Goes by the file's contents, not its name, so nothing else can be saved. */
function imageType(b: Uint8Array): "webp" | "png" | "jpg" | null {
  const text = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "webp";
  if (b[0] === 0x89 && text(1, 4) === "PNG") return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  return null;
}

export async function uploadHeroImage(formData: FormData): Promise<ActionResult & { path?: string }> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose a picture first." };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: "That picture is too large. Try a smaller one." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = imageType(bytes);
  if (!type) return { ok: false, error: "Use a WebP, PNG or JPG picture." };
  try {
    return { ok: true, path: await writeHeroImage(bytes, type) };
  } catch (e) {
    return failure(e);
  }
}

export async function saveHero(
  input: HeroConfig,
  version: string | undefined
): Promise<ActionResult & { version?: string }> {
  await requireAdmin();
  if (!Array.isArray(input?.slides) || input.slides.length > MAX_HERO_SLIDES)
    return { ok: false, error: `Use up to ${MAX_HERO_SLIDES} pictures.` };
  const seconds = Number(input.seconds);
  if (!Number.isInteger(seconds) || seconds < 2 || seconds > 30)
    return { ok: false, error: "Time per picture must be between 2 and 30 seconds." };
  const slides = input.slides.map((s) => ({
    image: String(s.image ?? ""),
    darkImage: String(s.darkImage ?? ""),
    alt: String(s.alt ?? "").trim(),
  }));
  for (const [i, s] of slides.entries()) {
    if (!HERO_IMAGE_PATTERN.test(s.image)) return { ok: false, error: `Picture ${i + 1} has no image yet.` };
    if (s.darkImage && !HERO_IMAGE_PATTERN.test(s.darkImage))
      return { ok: false, error: `The dark version of picture ${i + 1} is not valid.` };
    if (!s.alt || s.alt.length > 200)
      return { ok: false, error: `Describe picture ${i + 1} (up to 200 characters).` };
  }
  try {
    const newVersion = await writeHero({ autoplay: !!input.autoplay, seconds, slides }, version);
    refresh();
    return { ok: true, version: newVersion, notice: savedNotice() };
  } catch (e) {
    return failure(e);
  }
}

/* ------------------------------------------------------ Messages & people */

function validMessageRef(id: string, createdAt: string): boolean {
  return /^[0-9a-f-]{36}$/.test(id) && !Number.isNaN(new Date(createdAt).getTime());
}

export async function markMessage(id: string, createdAt: string, read: boolean): Promise<ActionResult> {
  await requireAdmin();
  if (!validMessageRef(id, createdAt)) return { ok: false, error: "Invalid message." };
  try {
    await setMessageRead(id, createdAt, read);
    refresh();
    return { ok: true };
  } catch (e) {
    return failure(e);
  }
}

export async function deleteMessage(id: string, createdAt: string): Promise<ActionResult> {
  await requireAdmin();
  if (!validMessageRef(id, createdAt)) return { ok: false, error: "Invalid message." };
  try {
    await removeMessage(id, createdAt);
    refresh();
    return { ok: true, notice: "Message deleted." };
  } catch (e) {
    return failure(e);
  }
}

export async function deleteSubscriber(email: string): Promise<ActionResult> {
  await requireAdmin();
  if (!EMAIL_PATTERN.test(email)) return { ok: false, error: "Invalid email." };
  try {
    await removeSubscriber(email);
    refresh();
    return { ok: true, notice: `${email} removed.` };
  } catch (e) {
    return failure(e);
  }
}
