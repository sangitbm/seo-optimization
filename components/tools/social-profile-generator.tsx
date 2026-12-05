"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Download, QrCode, Smartphone, ExternalLink, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ToolLayout } from "@/components/tool-layout";
import { getToolBySlug } from "@/lib/tools-data";
import { type BioProfile, encodeProfile } from "@/lib/bio-profile";
import { SITE_URL } from "@/lib/site-url";
import Link from "next/link";

const tool = getToolBySlug("social-profile-generator")!;

type Platform = "tw" | "ig" | "li" | "yt" | "gh" | "fb" | "tk" | "web";

const PLATFORMS: { id: Platform; label: string; prefix: string; placeholder: string }[] = [
  { id: "tw", label: "Twitter / X", prefix: "x.com/", placeholder: "username" },
  { id: "ig", label: "Instagram", prefix: "instagram.com/", placeholder: "username" },
  { id: "tk", label: "TikTok", prefix: "tiktok.com/@", placeholder: "username" },
  { id: "li", label: "LinkedIn", prefix: "linkedin.com/in/", placeholder: "username" },
  { id: "yt", label: "YouTube", prefix: "youtube.com/@", placeholder: "channel" },
  { id: "gh", label: "GitHub", prefix: "github.com/", placeholder: "username" },
  { id: "fb", label: "Facebook", prefix: "facebook.com/", placeholder: "username" },
  { id: "web", label: "Website", prefix: "https://", placeholder: "example.com" },
];

export function SocialProfileGenerator({ content }: { content?: any }) {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [theme, setTheme] = useState<"dark" | "light" | "colorful">("dark");
  const [links, setLinks] = useState<{ id: string; p: Platform; u: string; n?: string }[]>([
    { id: "1", p: "tw", u: "" }
  ]);
  const [qrDataUrl, setQrDataUrl] = useState<string>(""); // crisp SVG for display
  const [qrPngUrl, setQrPngUrl] = useState<string>(""); // high-resolution PNG for download
  const [qrInfo, setQrInfo] = useState<{ version: number; level: string } | null>(null);
  const [bioUrl, setBioUrl] = useState<string>("");

  const addLink = () => {
    if (links.length >= 7) return; // Limit to 7 links to keep QR code scannable
    setLinks([...links, { id: Math.random().toString(36).substring(7), p: "ig", u: "" }]);
  };

  const removeLink = (id: string) => {
    setLinks(links.filter(l => l.id !== id));
  };

  const cleanInput = (platform: Platform, value: string) => {
    let clean = value.trim();
    if (platform !== "web") {
      // Remove URLs, trailing slashes, and leading @
      clean = clean.replace(/^(https?:\/\/)?(www\.)?([a-zA-Z0-9-]+\.[a-zA-Z]{2,}\/)?(@)?/i, "");
      clean = clean.replace(/\/$/, "");
      clean = clean.replace(/^@/, "");
    }
    return clean;
  };

  const updateLink = (id: string, field: "p" | "u" | "n", value: string) => {
    setLinks(links.map(l => {
      if (l.id !== id) return l;
      
      const newValue = field === "u" ? cleanInput(l.p, value) : value;
      return { ...l, [field]: newValue };
    }));
  };

  useEffect(() => {
    // Each edit regenerates the QR code. Generation is async, so ignore any
    // result that finishes after a newer edit (otherwise a stale QR code
    // could replace the current one while typing).
    let cancelled = false;
    generateBioLink(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [name, bio, theme, links]);

  const generateBioLink = async (isCancelled: () => boolean) => {
    const validLinks = links.filter(l => l.u.trim() !== "");

    const profile: BioProfile = {
      n: name.trim(),
      b: bio.trim(),
      t: theme,
      l: validLinks.map(l => {
        const n = l.n?.trim();
        return n ? { p: l.p, u: l.u.trim(), n } : { p: l.p, u: l.u.trim() };
      }),
    };

    // If completely empty, clear QR
    if (!profile.n && validLinks.length === 0) {
      setQrDataUrl("");
      setQrPngUrl("");
      setBioUrl("");
      setQrInfo(null);
      return;
    }

    // Always point QR codes at the public site. Vercel preview and
    // deployment URLs are login-protected, so a code made there would open a
    // Vercel sign-in page on visitors' phones. Local development keeps its
    // own address so the generator can be tested.
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
    const baseUrl = isLocal ? window.location.origin : SITE_URL;
    const fullUrl = `${baseUrl}/bio?d=${encodeProfile(profile)}`;

    try {
      const QRCode = (await import("qrcode")).default;
      // Use the strongest error correction that keeps the code simple
      // (version 10 or lower); very full profiles fall back to level L so the
      // squares stay large enough to scan.
      let level: "Q" | "M" | "L" = "L";
      for (const candidate of ["Q", "M"] as const) {
        if (QRCode.create(fullUrl, { errorCorrectionLevel: candidate }).version <= 10) {
          level = candidate;
          break;
        }
      }
      const options = {
        errorCorrectionLevel: level,
        margin: 4, // the standard quiet zone; scanners need the white border
        color: { dark: "#000000", light: "#ffffff" },
      };
      const [svg, png] = await Promise.all([
        QRCode.toString(fullUrl, { ...options, type: "svg" }),
        QRCode.toDataURL(fullUrl, { ...options, width: 1024 }),
      ]);
      if (isCancelled()) return;
      setBioUrl(fullUrl);
      setQrDataUrl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
      setQrPngUrl(png);
      setQrInfo({ version: QRCode.create(fullUrl, { errorCorrectionLevel: level }).version, level });
    } catch (err) {
      console.error("Error generating QR:", err);
    }
  };

  const fileBase = `link-in-bio-${name ? name.replace(/\s+/g, "-").toLowerCase() : "profile"}`;

  const download = (href: string, filename: string) => {
    if (!href) return;
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <ToolLayout 
      tool={tool}
      content={content}
      seoTips={[
        "Keep your bio concise (under 150 characters) to ensure the QR code remains easy to scan.",
        "Only add your most important links. Too many links can overwhelm visitors and make the QR code denser.",
        "Print your QR code with high contrast (black on white) for the best scanning reliability.",
      ]} 
      faqs={[
        { question: "Is this really free?", answer: "Yes! There are no premium features or subscriptions. It runs entirely in your browser." },
        { question: "Do you store my data?", answer: "No. Your profile data is compressed and stored entirely inside the QR code URL. We have no database and cannot see your links." },
        { question: "Can I update my links later?", answer: "Because we don't store your data, you cannot edit an existing QR code. If you need to change a link, you will need to generate a new QR code." }
      ]}
    >
      <div className="bg-muted/50 border border-border rounded-lg p-4 mb-8 flex gap-3 text-sm text-muted-foreground">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        <p>
          <strong>Note:</strong> While most tools on this site are strictly for Search Engine Optimization (SEO), this Link in Bio generator is provided as a general-purpose social media utility for your convenience.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        {/* Editor Side */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Display Name</Label>
                <Input 
                  id="name" 
                  placeholder="Your Name or Brand" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Short Bio</Label>
                <Textarea 
                  id="bio" 
                  placeholder="A quick intro about who you are and what you do..." 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={150}
                  className="resize-none h-20"
                />
                <p className="text-xs text-muted-foreground text-right">{bio.length}/150</p>
              </div>
              <div className="space-y-2">
                <Label>Theme</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Button 
                    variant={theme === "dark" ? "default" : "outline"} 
                    onClick={() => setTheme("dark")}
                    className="w-full"
                  >Dark</Button>
                  <Button 
                    variant={theme === "light" ? "default" : "outline"} 
                    onClick={() => setTheme("light")}
                    className="w-full"
                  >Light</Button>
                  <Button 
                    variant={theme === "colorful" ? "default" : "outline"} 
                    onClick={() => setTheme("colorful")}
                    className="w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white border-0 hover:from-violet-600 hover:to-fuchsia-600"
                  >Colorful</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Social Links</CardTitle>
              <Button variant="outline" size="sm" onClick={addLink} disabled={links.length >= 7}>
                <Plus className="h-4 w-4 mr-1" /> Add Link
              </Button>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              {links.map((link, index) => {
                const platform = PLATFORMS.find(p => p.id === link.p)!;
                return (
                  <div key={link.id} className="flex gap-2 items-start bg-muted/30 p-3 rounded-lg border border-border/50">
                    <div className="flex-1 space-y-2">
                      <Select value={link.p} onValueChange={(val: Platform) => updateLink(link.id, "p", val)}>
                        <SelectTrigger className="w-full bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PLATFORMS.map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="flex relative items-center">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground text-sm font-medium z-10">
                          {platform.prefix}
                        </div>
                        <Input 
                          value={link.u}
                          onChange={(e) => updateLink(link.id, "u", e.target.value)}
                          placeholder={platform.placeholder}
                          className="bg-background relative"
                          style={{ paddingLeft: `calc(1rem + ${platform.prefix.length * 7.5}px)` }}
                        />
                      </div>
                      {link.p === "web" && (
                        <div className="pt-1">
                          <Input
                            value={link.n || ""}
                            onChange={(e) => updateLink(link.id, "n", e.target.value)}
                            placeholder="Custom Link Name (e.g., Menu, Portfolio)"
                            className="bg-background text-sm h-8"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 shrink-0 mt-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        title="Test Link"
                        className="text-muted-foreground hover:text-primary"
                        onClick={() => {
                          if (!link.u) return;
                          const url = link.p === "web" 
                            ? (link.u.startsWith("http") ? link.u : `https://${link.u}`) 
                            : `https://${platform.prefix}${link.u}`;
                          window.open(url, "_blank", "noopener,noreferrer");
                        }}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        title="Remove Link"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => removeLink(link.id)}
                        disabled={links.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Preview / QR Side */}
        <div className="space-y-6">
          <Card className="sticky top-24 overflow-hidden border-2 border-primary/20 shadow-xl shadow-primary/5">
            <div className="bg-primary/5 p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-primary">Your QR Code</h3>
              </div>
              {bioUrl && (
                <Link href={bioUrl} target="_blank" className="text-xs flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors">
                  Preview <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
            <CardContent className="p-6 flex flex-col items-center">
              {qrDataUrl ? (
                <>
                  <div className="bg-white rounded-xl shadow-sm mb-4 w-full max-w-[300px] aspect-square flex items-center justify-center border">
                    {/* SVG stays sharp at any size, so phones can scan it from the screen */}
                    <img src={qrDataUrl} alt="QR Code" className="w-full h-full" />
                  </div>
                  {qrInfo && qrInfo.version > 10 && (
                    <p className="mb-4 text-xs text-amber-700 dark:text-amber-400 text-center">
                      This QR code holds a lot of information, so it&apos;s quite detailed. Print it at least 3 cm wide, or shorten your bio or remove a link to make it easier to scan.
                    </p>
                  )}
                  <div className="grid w-full grid-cols-2 gap-2">
                    <Button onClick={() => download(qrPngUrl, `${fileBase}.png`)} className="gap-2 font-semibold" size="lg">
                      <Download className="h-5 w-5" /> PNG
                    </Button>
                    <Button onClick={() => download(qrDataUrl, `${fileBase}.svg`)} variant="outline" className="gap-2 font-semibold" size="lg">
                      <Download className="h-5 w-5" /> SVG
                    </Button>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground text-center">
                    PNG is 1024&times;1024 for sharing online. Use SVG for print; it stays sharp at any size.
                  </p>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                  <Smartphone className="h-12 w-12 mb-4 opacity-20" />
                  <p>Start typing your name or adding links to generate your QR Code.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ToolLayout>
  );
}
